import { Direction, GridEngine, NoPathFoundStrategy } from "grid-engine"
import * as Phaser from "phaser"
import { Position, Tile, Urgency } from "../../lib/office"
import { EventBus } from "../EventBus"

// What the scene needs to draw one agent. React decides who is on the floor
// and what their labels say; the scene only draws and animates.
export interface SceneAgent {
  id: string
  name: string
  characterIndex: number
  position: Position
  statusLine: string
  idle: boolean
  blocked: { label: string; urgency: Urgency } | null
}

export interface SceneDesk {
  id: string
  topLeft: Tile
  bottomRight: Tile
  // Shown when the owner is not sitting there.
  plate: string | null
  items: number[]
}

const CHARACTER_SCALE = 0.8
const LABEL_DEPTH = 1000
// grid-engine orders sprites by the screen row of their feet, in steps of
// this much depth per pixel.
const DEPTH_PER_PIXEL = 1e-7
const PAN_SPEED = 12
// Screen pixels a press must move before it counts as a drag.
const DRAG_THRESHOLD = 5
const MIN_ZOOM = 0.4
const MAX_ZOOM = 2
// How far down its tile a chair's base sits. The selection ring centres here.
const CHAIR_BASE = 25
// Pixels a seated agent is lifted so its head shows above the chair back.
const SEAT_RAISE = 8

const ASSETS = {
  tilesets: [
    { key: "room_builder", path: "assets/room_builder.png" },
    { key: "room_builder_office", path: "assets/room_builder_office.png" },
    { key: "modern_office", path: "assets/modern_office.png" },
    { key: "special", path: "assets/special.png" },
  ],
  tilemap: { key: "office-map", path: "assets/office.json" },
  character: {
    key: "character",
    path: "assets/characters.png",
    frameWidth: 52,
    frameHeight: 72,
  },
}

const LAYERS = [
  "ground",
  "shadows",
  "walls",
  "edges",
  "desks",
  "objects",
  "chairs",
  "benches",
  "chairs_behind",
]
const SOLID_LAYERS = LAYERS.filter(
  (name) => name !== "ground" && name !== "shadows",
)

const BADGE_COLOURS: Record<Urgency, string> = {
  new: "#f59e0b",
  waiting: "#ea580c",
  overdue: "#dc2626",
}

// Labels are HTML laid over the canvas. The game renders pixel art without
// smoothing, which mangles small text drawn into it at any zoom.
const TAG_CSS: Partial<CSSStyleDeclaration> = {
  font: "12px/1.35 system-ui, -apple-system, 'Segoe UI', sans-serif",
  color: "#ffffff",
  background: "rgba(17, 24, 39, 0.94)",
  padding: "3px 7px",
  borderRadius: "4px",
  textAlign: "center",
  whiteSpace: "nowrap",
  pointerEvents: "none",
  userSelect: "none",
}

type Tag = Phaser.GameObjects.DOMElement

const line = (text: string, css: Partial<CSSStyleDeclaration> = {}) => {
  const element = document.createElement("div")
  element.textContent = text
  Object.assign(element.style, css)
  return element
}

interface Character {
  agent: SceneAgent
  sprite: Phaser.GameObjects.Sprite
  label: Tag
  badge: Tag
  // The chair tile redrawn in front of the agent while it is seated.
  seat?: Tile
  // Bumped on every new destination so a finished walk can tell it is stale.
  journey: number
}

export class GameScene extends Phaser.Scene {
  private gridEngine!: GridEngine
  private tilemap!: Phaser.Tilemaps.Tilemap
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys
  private keys!: Record<"W" | "A" | "S" | "D", Phaser.Input.Keyboard.Key>
  private characters = new Map<string, Character>()
  private desks: SceneDesk[] = []
  private plates: Tag[] = []
  private tilesets: Phaser.Tilemaps.Tileset[] = []
  // One layer per occupied chair, so each can sit at its own depth.
  private chairBacks = new Map<string, Phaser.Tilemaps.TilemapLayer>()
  private selection!: Phaser.GameObjects.Ellipse
  private selectedId: string | null = null
  private userMovedCamera = false
  // True once the current press has moved far enough to be a drag, so
  // letting go over an agent does not select it.
  private dragging = false

  constructor() {
    super({ key: "Office" })
  }

  preload() {
    ASSETS.tilesets.forEach(({ key, path }) => this.load.image(key, path))
    this.load.tilemapTiledJSON(ASSETS.tilemap.key, ASSETS.tilemap.path)
    this.load.spritesheet(ASSETS.character.key, ASSETS.character.path, {
      frameWidth: ASSETS.character.frameWidth,
      frameHeight: ASSETS.character.frameHeight,
    })
  }

  create() {
    this.tilemap = this.make.tilemap({ key: ASSETS.tilemap.key })
    const tilesets = ASSETS.tilesets
      .map(({ key }) => this.tilemap.addTilesetImage(key, key))
      .filter((tileset): tileset is Phaser.Tilemaps.Tileset => tileset !== null)
    LAYERS.forEach((name) => this.tilemap.createLayer(name, tilesets, 0, 0))
    SOLID_LAYERS.forEach((name) => {
      this.tilemap.getLayer(name)?.tilemapLayer?.forEachTile((tile) => {
        tile.properties.ge_collide = true
      })
    })
    this.gridEngine.create(this.tilemap, { characters: [] })
    this.tilesets = tilesets

    this.selection = this.add
      .ellipse(0, 0, 44, 18)
      .setStrokeStyle(2, 0xfacc15)
      .setVisible(false)

    this.fitCamera()
    this.scale.on("resize", this.handleResize, this)
    this.input.on("wheel", this.handleWheel, this)
    this.input.on("pointerdown", () => (this.dragging = false))
    this.input.on("pointermove", this.handleDrag, this)

    const keyboard = this.input.keyboard!
    this.cursors = keyboard.createCursorKeys()
    this.keys = keyboard.addKeys("W,A,S,D") as typeof this.keys

    EventBus.on("set-agents", this.setAgents, this)
    EventBus.on("set-desks", this.setDesks, this)
    EventBus.on("focus-agent", this.focusAgent, this)
    // Destroying the game skips SHUTDOWN, so listen for both. A scene left
    // on the bus would keep answering for a game that no longer exists.
    const leave = () => {
      EventBus.off("set-agents", this.setAgents, this)
      EventBus.off("set-desks", this.setDesks, this)
      EventBus.off("focus-agent", this.focusAgent, this)
      this.scale.off("resize", this.handleResize, this)
    }
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, leave)
    this.events.once(Phaser.Scenes.Events.DESTROY, leave)

    EventBus.emit("scene-ready")
  }

  update() {
    this.panWithKeys()
    const labelScale = 1 / this.cameras.main.zoom
    for (const character of this.characters.values()) {
      this.placeLabels(character, labelScale)
      this.layerChairBack(character)
    }
    this.plates.forEach((plate) => plate.setScale(labelScale))

    const selected = this.selectedId && this.characters.get(this.selectedId)
    this.selection.setVisible(Boolean(selected))
    if (selected) {
      const { sprite, seat } = selected
      // Around the chair's base for a seated agent, around the feet otherwise.
      // The chair is placed from its tile, because a seated sprite is lifted.
      const x = seat
        ? (this.tilemap.tileToWorldX(seat.x) ?? 0) + this.tilemap.tileWidth / 2
        : sprite.x + sprite.displayWidth / 2
      const y = seat
        ? (this.tilemap.tileToWorldY(seat.y) ?? 0) + CHAIR_BASE
        : sprite.y + sprite.displayHeight - 6
      this.selection.setPosition(x, y).setDepth(sprite.depth - 1)
    }
  }

  // The whole floor fits the window until the viewer pans or zooms.
  private fitCamera() {
    const camera = this.cameras.main
    const { width, height } = this.scale.gameSize
    camera.setSize(width, height)
    if (this.userMovedCamera) {
      return
    }
    const zoom = Math.min(
      width / this.tilemap.widthInPixels,
      height / this.tilemap.heightInPixels,
    )
    camera.setZoom(Phaser.Math.Clamp(zoom, MIN_ZOOM, MAX_ZOOM))
    camera.centerOn(
      this.tilemap.widthInPixels / 2,
      this.tilemap.heightInPixels / 2,
    )
  }

  private handleResize() {
    this.fitCamera()
  }

  private handleWheel(
    _pointer: Phaser.Input.Pointer,
    _over: unknown,
    _deltaX: number,
    deltaY: number,
  ) {
    const camera = this.cameras.main
    this.userMovedCamera = true
    camera.setZoom(
      Phaser.Math.Clamp(
        camera.zoom * (deltaY > 0 ? 0.9 : 1.1),
        MIN_ZOOM,
        MAX_ZOOM,
      ),
    )
  }

  private handleDrag(pointer: Phaser.Input.Pointer) {
    if (!pointer.isDown) {
      return
    }
    if (!this.dragging && pointer.getDistance() < DRAG_THRESHOLD) {
      return
    }
    const camera = this.cameras.main
    this.dragging = true
    this.userMovedCamera = true
    camera.scrollX -= (pointer.x - pointer.prevPosition.x) / camera.zoom
    camera.scrollY -= (pointer.y - pointer.prevPosition.y) / camera.zoom
  }

  private panWithKeys() {
    const camera = this.cameras.main
    const step = PAN_SPEED / camera.zoom
    const dx =
      (this.cursors.right.isDown || this.keys.D.isDown ? step : 0) -
      (this.cursors.left.isDown || this.keys.A.isDown ? step : 0)
    const dy =
      (this.cursors.down.isDown || this.keys.S.isDown ? step : 0) -
      (this.cursors.up.isDown || this.keys.W.isDown ? step : 0)
    if (dx !== 0 || dy !== 0) {
      this.userMovedCamera = true
      camera.scrollX += dx
      camera.scrollY += dy
    }
  }

  // A tag is a zero-size anchor with its box hung off it by CSS, so the box
  // stays centred on the anchor whatever the camera zoom.
  private addTag(css: Partial<CSSStyleDeclaration> = {}): Tag {
    const anchor = document.createElement("div")
    Object.assign(anchor.style, { width: "0", height: "0" })
    const box = document.createElement("div")
    Object.assign(box.style, TAG_CSS, { position: "absolute" }, css)
    anchor.append(box)
    const tag = this.add.dom(0, 0, anchor).setOrigin(0, 0).setDepth(LABEL_DEPTH)
    this.hang(tag, "below")
    return tag
  }

  private boxOf(tag: Tag) {
    return tag.node.firstElementChild as HTMLElement
  }

  // Hangs the box below its anchor or stands it on top, centred either way.
  private hang(tag: Tag, side: "below" | "above") {
    this.boxOf(tag).style.transform =
      side === "below" ? "translate(-50%, 0)" : "translate(-50%, -100%)"
  }

  private write(tag: Tag, ...lines: HTMLElement[]) {
    this.boxOf(tag).replaceChildren(...lines)
  }

  private focusAgent = (id: string | null) => {
    this.selectedId = id
    const character = id && this.characters.get(id)
    // Only move the camera when the agent is out of view.
    if (
      character &&
      !this.cameras.main.worldView.contains(
        character.sprite.x,
        character.sprite.y,
      )
    ) {
      const { sprite } = character
      this.cameras.main.pan(
        sprite.x + sprite.displayWidth / 2,
        sprite.y + sprite.displayHeight / 2,
        400,
        "Sine.easeInOut",
      )
    }
  }

  private setAgents = (agents: SceneAgent[]) => {
    const present = new Set(agents.map((agent) => agent.id))
    for (const [id, character] of this.characters) {
      if (!present.has(id)) {
        this.removeCharacter(id, character)
      }
    }
    for (const agent of agents) {
      const character = this.characters.get(agent.id)
      if (character) {
        this.updateCharacter(character, agent)
      } else {
        this.addCharacter(agent)
      }
    }
  }

  private addCharacter(agent: SceneAgent) {
    const sprite = this.add
      .sprite(0, 0, ASSETS.character.key)
      .setScale(CHARACTER_SCALE)
      .setInteractive({ useHandCursor: true })
      .on("pointerup", () => {
        if (!this.dragging) {
          EventBus.emit("agent-clicked", agent.id)
        }
      })

    this.gridEngine.addCharacter({
      id: agent.id,
      sprite,
      walkingAnimationMapping: agent.characterIndex,
      startPosition: agent.position,
      facingDirection: agent.position.direction as Direction,
    })

    const character: Character = {
      agent,
      sprite,
      label: this.addTag(),
      badge: this.addTag({ fontWeight: "700", color: "#111827" }).setDepth(
        LABEL_DEPTH + 1,
      ),
      journey: 0,
    }
    this.characters.set(agent.id, character)
    this.drawCharacter(character)
    if (agent.position.state === "sitting") {
      this.sit(character)
    }
  }

  private updateCharacter(character: Character, agent: SceneAgent) {
    const previous = character.agent
    character.agent = agent

    if (previous.characterIndex !== agent.characterIndex) {
      const at = this.gridEngine.getPosition(agent.id)
      this.gridEngine.removeCharacter(agent.id)
      this.gridEngine.addCharacter({
        id: agent.id,
        sprite: character.sprite,
        walkingAnimationMapping: agent.characterIndex,
        startPosition: at,
      })
    }

    const moved =
      previous.position.x !== agent.position.x ||
      previous.position.y !== agent.position.y ||
      previous.position.state !== agent.position.state
    if (moved) {
      this.walk(character)
    }
    this.drawCharacter(character)
  }

  // Chairs are solid, so an agent walks to the tile beside its chair and
  // then takes the seat.
  private walk(character: Character) {
    const { id, position } = character.agent
    const journey = ++character.journey
    const sitting = position.state === "sitting"
    const target = sitting
      ? { x: position.x + 1, y: position.y }
      : { x: position.x, y: position.y }

    this.stand(character)
    this.gridEngine
      .moveTo(id, target, {
        noPathFoundStrategy: NoPathFoundStrategy.CLOSEST_REACHABLE,
      })
      .subscribe(() => {
        if (character.journey !== journey || !this.characters.has(id)) {
          return
        }
        if (sitting) {
          this.sit(character)
        } else {
          this.gridEngine.turnTowards(id, position.direction as Direction)
        }
      })
  }

  // Puts the sprite on a tile, lifted by `raise` pixels.
  private place(
    character: Character,
    tile: Tile,
    facing: Direction,
    raise = 0,
  ) {
    const { id, characterIndex } = character.agent
    this.gridEngine.removeCharacter(id)
    this.gridEngine.addCharacter({
      id,
      sprite: character.sprite,
      walkingAnimationMapping: characterIndex,
      startPosition: tile,
      facingDirection: facing,
      offsetY: -raise,
    })
  }

  // A seated agent faces its desk, so the viewer sees the back of the chair
  // with the agent's head above it. The chair is two tiles tall; both are
  // redrawn in front of the agent, which is lifted so its head clears the top.
  private sit(character: Character) {
    const seat = {
      x: character.agent.position.x,
      y: character.agent.position.y,
    }
    this.place(character, seat, Direction.UP, SEAT_RAISE)
    const back = this.chairBackAt(seat)
    for (const y of [seat.y - 1, seat.y]) {
      const chair = this.tilemap.getTileAt(seat.x, y, false, "chairs")
      if (chair) {
        back.putTileAt(chair.index, seat.x, y)
      }
    }
    character.seat = seat
  }

  private chairBackAt(seat: Tile) {
    const key = `${seat.x},${seat.y}`
    let back = this.chairBacks.get(key)
    if (!back) {
      back = this.tilemap.createBlankLayer(`chair_back_${key}`, this.tilesets)!
      this.chairBacks.set(key, back)
    }
    return back
  }

  // An occupied chair is drawn as if it stood on its own tile: in front of
  // its occupant, behind anyone walking past on the rows nearer the viewer.
  private layerChairBack(character: Character) {
    const { seat, sprite } = character
    if (!seat) {
      return
    }
    const spriteFeet = sprite.y + sprite.displayHeight
    const chairFeet = (this.tilemap.tileToWorldY(seat.y + 1) ?? 0) + 1
    this.chairBackAt(seat).setDepth(
      sprite.depth + (chairFeet - spriteFeet) * DEPTH_PER_PIXEL,
    )
  }

  private stand(character: Character) {
    const { seat } = character
    if (!seat) {
      return
    }
    const back = this.chairBackAt(seat)
    back.removeTileAt(seat.x, seat.y - 1)
    back.removeTileAt(seat.x, seat.y)
    character.seat = undefined
    this.place(character, seat, Direction.UP)
  }

  private drawCharacter(character: Character) {
    const { agent, sprite, label, badge } = character
    sprite.setAlpha(agent.idle ? 0.55 : 1)
    this.write(
      label,
      line(agent.name, { fontWeight: "600" }),
      ...(agent.statusLine
        ? [line(agent.statusLine, { color: "#d1d5db" })]
        : []),
    )
    label.setAlpha(agent.idle ? 0.75 : 1)
    badge.setVisible(Boolean(agent.blocked))
    if (agent.blocked) {
      this.boxOf(badge).style.background = BADGE_COLOURS[agent.blocked.urgency]
      this.write(badge, line(agent.blocked.label))
    }
  }

  private placeLabels(character: Character, scale: number) {
    const { sprite, label, badge } = character
    const x = sprite.x + sprite.displayWidth / 2
    // Seated agents are labelled under the chair, clear of their desk. An
    // agent on its feet is beside someone else's chair, so its label goes
    // above its head to stay clear of theirs.
    this.hang(badge, "above")
    if (character.agent.position.state === "sitting") {
      this.hang(label, "below")
      label.setScale(scale).setPosition(x, sprite.y + sprite.displayHeight + 14)
      badge.setScale(scale).setPosition(x, sprite.y - 2)
    } else {
      this.hang(label, "above")
      label.setScale(scale).setPosition(x, sprite.y - 2)
      const labelHeight = this.boxOf(label).offsetHeight * scale
      badge.setScale(scale).setPosition(x, label.y - labelHeight - 2)
    }
  }

  private removeCharacter(id: string, character: Character) {
    this.stand(character)
    this.gridEngine.removeCharacter(id)
    character.sprite.destroy()
    character.label.destroy()
    character.badge.destroy()
    this.characters.delete(id)
  }

  private setDesks = (desks: SceneDesk[]) => {
    const objects = this.tilemap.getLayer("objects")?.tilemapLayer
    const firstGid = this.tilemap.tilesets.find(
      (tileset) => tileset.name === "special",
    )?.firstgid
    if (!objects || firstGid === undefined) {
      return
    }

    // Clear what the previous set of desks held before drawing this one.
    for (const desk of [...this.desks, ...desks]) {
      for (let y = desk.topLeft.y; y <= desk.bottomRight.y; y++) {
        for (let x = desk.topLeft.x; x <= desk.bottomRight.x; x++) {
          objects.removeTileAt(x, y)
        }
      }
    }
    this.plates.forEach((plate) => plate.destroy())
    this.plates = []
    this.desks = desks

    for (const desk of desks) {
      const width = desk.bottomRight.x - desk.topLeft.x + 1
      desk.items.forEach((item, index) => {
        const x = desk.topLeft.x + (index % width)
        const y = desk.topLeft.y + Math.floor(index / width)
        if (item > 0 && y <= desk.bottomRight.y) {
          this.tilemap.putTileAt(item + firstGid, x, y, true, "objects")
        }
      })

      if (desk.plate) {
        const left = this.tilemap.tileToWorldX(desk.topLeft.x) ?? 0
        const right = this.tilemap.tileToWorldX(desk.bottomRight.x + 1) ?? 0
        const top = this.tilemap.tileToWorldY(desk.topLeft.y) ?? 0
        const plate = this.addTag()
          .setPosition((left + right) / 2, top - 4)
          .setAlpha(0.75)
        this.hang(plate, "above")
        this.write(plate, line(desk.plate))
        this.plates.push(plate)
      }
    }
  }
}
