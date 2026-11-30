// The office as the browser sees it. Rows are written by the API's Worktrail
// bridge; everything here only reads them and works out what to show.

export interface Tile {
  x: number
  y: number
}

export interface Position extends Tile {
  direction: "up" | "down" | "left" | "right"
  state: "sitting" | "standing"
}

export interface Agent {
  id: string
  name: string
  characterIndex: number
  position: Position
  status: { headline: string; body: string; since: number } | null
  blocked: { title: string; since: number } | null
  inbox: number
  shipped: number
  lastEventAt: number
  deskItems: number[]
}

export interface Desk {
  id: string
  topLeft: Tile
  bottomRight: Tile
  chair: Tile
  ownerId: string | null
}

export interface Decision {
  title: string
  by: string
  at: number
}

export type Presence = "working" | "idle" | "away"
export type Urgency = "new" | "waiting" | "overdue"

const MINUTE = 60_000
const HOUR = 60 * MINUTE
// Quiet for longer than this and the agent is no longer shown as working.
const WORKING_FOR = 20 * MINUTE
// Quiet for longer than this and the agent has left the floor.
const PRESENT_FOR = 12 * HOUR
const WAITING_AFTER = 10 * MINUTE
const OVERDUE_AFTER = 30 * MINUTE

// A blocked agent never leaves: someone still has to unblock it.
export const presenceOf = (agent: Agent, now: number): Presence => {
  const quiet = now - agent.lastEventAt
  if (quiet < WORKING_FOR) {
    return "working"
  }
  return quiet < PRESENT_FOR || agent.blocked ? "idle" : "away"
}

export const urgencyOf = (since: number, now: number): Urgency => {
  const waited = now - since
  if (waited >= OVERDUE_AFTER) {
    return "overdue"
  }
  return waited >= WAITING_AFTER ? "waiting" : "new"
}

export const ago = (since: number, now: number): string => {
  const elapsed = Math.max(0, now - since)
  if (elapsed < MINUTE) {
    return "now"
  }
  if (elapsed < HOUR) {
    return `${Math.floor(elapsed / MINUTE)}m`
  }
  if (elapsed < 24 * HOUR) {
    return `${Math.floor(elapsed / HOUR)}h`
  }
  return `${Math.floor(elapsed / (24 * HOUR))}d`
}

// The line under an agent's name.
export const statusLine = (agent: Agent, now: number): string => {
  if (presenceOf(agent, now) !== "working") {
    return `idle ${ago(agent.lastEventAt, now)}`
  }
  return agent.status
    ? `${agent.status.headline} · ${ago(agent.status.since, now)}`
    : ""
}

const number = (value: unknown, fallback = 0): number =>
  typeof value === "number" && Number.isFinite(value) ? value : fallback

const timed = <T extends object>(value: any, text: keyof T & string) =>
  value && typeof value[text] === "string"
    ? ({ ...value, since: number(value.since) } as T & { since: number })
    : null

export const toAgent = (row: {
  id: string
  username: string
  meta?: any
  position?: any
}): Agent | null => {
  const { meta, position } = row
  if (!meta || !position || typeof position.x !== "number") {
    return null
  }
  return {
    id: String(row.id),
    name: typeof meta.fullName === "string" ? meta.fullName : row.username,
    characterIndex: number(meta.characterIndex),
    position: {
      x: position.x,
      y: position.y,
      direction: position.direction ?? "down",
      state: position.state === "sitting" ? "sitting" : "standing",
    },
    status: timed<{ headline: string; body: string }>(meta.status, "headline"),
    blocked: timed<{ title: string }>(meta.blocked, "title"),
    inbox: number(meta.inbox),
    shipped: number(meta.shipped),
    lastEventAt: number(meta.lastEventAt),
    deskItems: Array.isArray(meta.deskSpriteIndexes)
      ? meta.deskSpriteIndexes.filter(
          (item: unknown) => typeof item === "number",
        )
      : [],
  }
}

export interface MarkerRow {
  id: string
  type?: string | null
  props?: any
  playerMarkers: { nodes: { playerId: string }[] }
}

export const toDesk = (row: MarkerRow): Desk | null => {
  const place = row.props?.position
  if (
    row.type !== "desk" ||
    !place?.topLeft ||
    !place.bottomRight ||
    !place.chair
  ) {
    return null
  }
  const owner = row.playerMarkers.nodes[0]
  return {
    id: String(row.id),
    topLeft: place.topLeft,
    bottomRight: place.bottomRight,
    chair: place.chair,
    ownerId: owner ? String(owner.playerId) : null,
  }
}

export const toDecisions = (row: MarkerRow): Decision[] | null => {
  if (row.type !== "wall" || !Array.isArray(row.props?.decisions)) {
    return null
  }
  return row.props.decisions
    .filter((decision: any) => typeof decision?.title === "string")
    .map((decision: any) => ({
      title: decision.title,
      by: typeof decision.by === "string" ? decision.by : "",
      at: number(decision.at),
    }))
}
