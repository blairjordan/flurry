import { createHash } from "crypto"
import { Pool, PoolClient } from "pg"
import {
  fetchAgentNames,
  fetchEvents,
  streamEvents,
  WorktrailConfig,
  WorktrailError,
} from "./client"
import { Agent, apply, emptyOffice, Moment, Office } from "./office"

interface Tile {
  x: number
  y: number
}

interface Desk {
  id: string
  chair: Tile
}

interface Position extends Tile {
  direction: "up" | "down" | "left" | "right"
  state: "sitting" | "standing"
}

const CHARACTER_COUNT = 6
// How long an agent stands at a colleague's desk when it hands work over.
const VISIT_MS = 8_000
const RETRY_MIN_MS = 1_000
const RETRY_MAX_MS = 30_000
// Where agents wait when every desk is taken.
const LOBBY: Tile = { x: 10, y: 4 }
const LOBBY_WIDTH = 9
// A desk surface is seven tiles across and two deep. Items are indexes into
// the item sheet; tall items are a top tile over a bottom tile.
const DESK_WIDTH = 7
type Item = [top: number, bottom: number]
const ITEM = {
  monitorLeft: [6, 0],
  monitorCentre: [7, 0],
  monitorRight: [8, 0],
  keyboard: [0, 46],
  laptop: [12, 32],
  paper: [64, 84],
  sprout: [0, 85],
  bush: [67, 87],
  tree: [66, 86],
  bonsai: [68, 88],
  duck: [0, 122],
  globe: [126, 146],
  trophy: [123, 143],
} satisfies Record<string, Item>

// Everything on a desk says something true about its owner, so two desks
// only look alike when the agents behind them are in the same position.
export const deskItems = (agent: Agent): number[] => {
  const columns = new Array<Item | undefined>(DESK_WIDTH)

  // Column 0: a sheet of paper while handoffs wait unread.
  if (agent.inbox > 0) {
    columns[0] = ITEM.paper
  }
  // Column 1: a plant that grows with the progress the agent has reported.
  columns[1] =
    agent.notes >= 200
      ? ITEM.bonsai
      : agent.notes >= 50
        ? ITEM.tree
        : agent.notes >= 10
          ? ITEM.bush
          : agent.notes >= 1
            ? ITEM.sprout
            : undefined
  // Columns 2 to 4: one screen per task in flight, up to three. With none,
  // just a laptop.
  if (agent.inFlight === 0) {
    columns[3] = ITEM.laptop
  } else {
    columns[3] = [ITEM.monitorCentre[0], ITEM.keyboard[1]]
    if (agent.inFlight >= 2) {
      columns[2] = ITEM.monitorLeft
    }
    if (agent.inFlight >= 3) {
      columns[4] = ITEM.monitorRight
    }
  }
  // Column 5: a rubber duck while blocked, otherwise a globe once the agent
  // has had a decision accepted.
  if (agent.blocked) {
    columns[5] = ITEM.duck
  } else if (agent.decisions > 0) {
    columns[5] = ITEM.globe
  }
  // Column 6: a trophy once work has shipped.
  if (agent.shipped > 0) {
    columns[6] = ITEM.trophy
  }

  return [0, 1].flatMap((row) =>
    Array.from({ length: DESK_WIDTH }, (_, column) => columns[column]?.[row] ?? 0),
  )
}

const characterFor = (agentId: string): number =>
  createHash("sha256").update(agentId).digest()[0] % CHARACTER_COUNT

export const worktrailBridge = ({
  connectionString,
  worktrail,
  agentNames = {},
}: {
  connectionString: string
  worktrail: WorktrailConfig
  agentNames?: Record<string, string>
}) => {
  const pool = new Pool({ connectionString, max: 2 })
  const office: Office = emptyOffice()
  const names = new Map<string, string>(Object.entries(agentNames))
  const visiting = new Map<string, { position: Position; timer: NodeJS.Timeout }>()
  const providerPrefix = `worktrail:${worktrail.workspace}:`
  let desks: Desk[] = []

  const nameFor = (agentId: string): string =>
    names.get(agentId) ?? `Agent ${agentId.replace(/^ag_/, "").slice(0, 4)}`

  const deskFor = (agent: Agent): Desk | undefined => desks[agent.seat]

  const homeFor = (agent: Agent): Position => {
    const desk = deskFor(agent)
    if (desk) {
      return { ...desk.chair, direction: "up", state: "sitting" }
    }
    const spot = agent.seat - desks.length
    return {
      x: LOBBY.x + (spot % LOBBY_WIDTH) * 2,
      y: LOBBY.y + Math.floor(spot / LOBBY_WIDTH),
      direction: "down",
      state: "standing",
    }
  }

  const refreshNames = async () => {
    try {
      for (const [id, name] of await fetchAgentNames(worktrail)) {
        if (!(id in agentNames)) {
          names.set(id, name)
        }
      }
    } catch (error) {
      console.warn("Could not read agent names from Worktrail:", error)
    }
  }

  const writeAgent = async (client: PoolClient, agent: Agent) => {
    const meta = {
      agentId: agent.id,
      fullName: nameFor(agent.id),
      characterIndex: characterFor(agent.id),
      deskSpriteIndexes: deskItems(agent),
      status: agent.status && {
        headline: agent.status.headline,
        body: agent.status.body,
        since: agent.status.since,
      },
      blocked: agent.blocked && {
        title: agent.blocked.title,
        since: agent.blocked.since,
      },
      inbox: agent.inbox,
      shipped: agent.shipped,
      lastEventAt: agent.lastEventAt,
    }
    const position = visiting.get(agent.id)?.position ?? homeFor(agent)
    await client.query(
      `
        INSERT INTO players (provider_id, username, meta, position)
        VALUES ($1, $2, $3::jsonb, $4::jsonb)
        ON CONFLICT (provider_id) DO UPDATE
          SET username = EXCLUDED.username,
              meta = EXCLUDED.meta,
              position = EXCLUDED.position,
              updated_at = NOW()
          WHERE (players.username, players.meta, players.position)
            IS DISTINCT FROM (EXCLUDED.username, EXCLUDED.meta, EXCLUDED.position)
      `,
      [
        providerPrefix + agent.id,
        nameFor(agent.id),
        JSON.stringify(meta),
        JSON.stringify(position),
      ],
    )
    const desk = deskFor(agent)
    if (desk) {
      await client.query(
        `
          INSERT INTO player_markers (player_id, marker_id)
          SELECT id, $2::bigint FROM players WHERE provider_id = $1
          ON CONFLICT DO NOTHING
        `,
        [providerPrefix + agent.id, desk.id],
      )
    }
  }

  const writeWall = async (client: PoolClient) => {
    const decisions = office.decisions.map((decision) => ({
      title: decision.title,
      by: nameFor(decision.agent),
      at: decision.at,
    }))
    await client.query(
      `
        UPDATE markers SET props = $1::jsonb
        WHERE type = 'wall' AND props IS DISTINCT FROM $1::jsonb
      `,
      [JSON.stringify({ decisions })],
    )
  }

  const flush = async (agentIds?: Iterable<string>) => {
    const client = await pool.connect()
    try {
      await client.query("BEGIN")
      const agents = agentIds
        ? [...agentIds].flatMap((id) => office.agents.get(id) ?? [])
        : [...office.agents.values()]
      for (const agent of agents) {
        await writeAgent(client, agent)
      }
      await writeWall(client)
      await client.query("COMMIT")
    } catch (error) {
      await client.query("ROLLBACK")
      throw error
    } finally {
      client.release()
    }
  }

  // The floor belongs to this workspace. Desks are seated by order of first
  // appearance, so earlier assignments from any source are cleared first.
  const prepareFloor = async () => {
    const { rows } = await pool.query<{ id: string; props: any }>(
      `SELECT id, props FROM markers WHERE type = 'desk' ORDER BY id`,
    )
    desks = rows.map((row) => ({
      id: row.id,
      chair: row.props.position.chair as Tile,
    }))
    await pool.query(`DELETE FROM player_markers`)
  }

  const play = (moment: Moment) => {
    const visitor = office.agents.get(moment.from)
    const host = office.agents.get(moment.to)
    const desk = host && deskFor(host)
    if (!visitor || !desk) {
      return
    }
    clearTimeout(visiting.get(visitor.id)?.timer)
    const timer = setTimeout(() => {
      visiting.delete(visitor.id)
      flush([visitor.id]).catch((error) =>
        console.error("Could not send an agent back to its desk:", error),
      )
    }, VISIT_MS)
    visiting.set(visitor.id, {
      position: {
        x: desk.chair.x + 1,
        y: desk.chair.y,
        direction: "left",
        state: "standing",
      },
      timer,
    })
  }

  const catchUp = async () => {
    for (;;) {
      const page = await fetchEvents(worktrail, office.seq)
      for (const event of page.events) {
        apply(office, event)
      }
      office.seq = Math.max(office.seq, page.watermark)
      if (!page.has_more) {
        return
      }
    }
  }

  const follow = async (signal: AbortSignal) => {
    for await (const event of streamEvents(worktrail, office.seq, signal)) {
      if (event.seq <= office.seq) {
        continue
      }
      const known = office.agents.has(event.agent)
      const moments = apply(office, event)
      if (!known) {
        await refreshNames()
      }
      moments.forEach(play)
      // Counts on other desks can change with any event, so write everyone.
      // Unchanged rows are skipped by the database.
      await flush()
    }
  }

  return async (signal: AbortSignal) => {
    await prepareFloor()
    let delay = RETRY_MIN_MS
    while (!signal.aborted) {
      try {
        await catchUp()
        await refreshNames()
        await flush()
        console.info(
          `🏢 Office in step with Worktrail workspace "${worktrail.workspace}" at event ${office.seq} (${office.agents.size} agents)`,
        )
        delay = RETRY_MIN_MS
        await follow(signal)
      } catch (error) {
        if (signal.aborted) {
          break
        }
        const refused =
          error instanceof WorktrailError &&
          (error.status === 401 || error.status === 403)
        console.error(
          refused
            ? "Worktrail refused the bridge token. Check WORKTRAIL_TOKEN and its workspace."
            : "Worktrail connection lost:",
          refused ? "" : error,
        )
        if (refused) {
          delay = RETRY_MAX_MS
        }
      }
      await new Promise((resolve) => setTimeout(resolve, delay))
      delay = Math.min(delay * 2, RETRY_MAX_MS)
    }
    await pool.end()
  }
}
