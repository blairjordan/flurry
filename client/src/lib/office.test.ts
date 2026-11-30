import assert from "node:assert/strict"
import { test } from "node:test"
import {
  Agent,
  ago,
  presenceOf,
  statusLine,
  toAgent,
  toDecisions,
  toDesk,
  urgencyOf,
} from "./office"

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const NOW = 1_800_000_000_000

const agent = (fields: Partial<Agent> = {}): Agent => ({
  id: "1",
  name: "Codex",
  characterIndex: 0,
  position: { x: 6, y: 12, direction: "up", state: "sitting" },
  status: { headline: "Fixing auth", body: "", since: NOW - 3 * MINUTE },
  blocked: null,
  inbox: 0,
  shipped: 0,
  lastEventAt: NOW - MINUTE,
  deskItems: [],
  ...fields,
})

test("an agent is working, then idle, then away as it stays quiet", () => {
  assert.equal(presenceOf(agent({ lastEventAt: NOW - 19 * MINUTE }), NOW), "working")
  assert.equal(presenceOf(agent({ lastEventAt: NOW - 20 * MINUTE }), NOW), "idle")
  assert.equal(presenceOf(agent({ lastEventAt: NOW - 11 * HOUR }), NOW), "idle")
  assert.equal(presenceOf(agent({ lastEventAt: NOW - 12 * HOUR }), NOW), "away")
})

test("a blocked agent stays on the floor however long it is quiet", () => {
  const stuck = agent({
    lastEventAt: NOW - 72 * HOUR,
    blocked: { title: "Migrate billing", since: NOW - 72 * HOUR },
  })
  assert.equal(presenceOf(stuck, NOW), "idle")
})

test("a block grows more urgent at 10 and 30 minutes", () => {
  assert.equal(urgencyOf(NOW - 9 * MINUTE, NOW), "new")
  assert.equal(urgencyOf(NOW - 10 * MINUTE, NOW), "waiting")
  assert.equal(urgencyOf(NOW - 30 * MINUTE, NOW), "overdue")
})

test("elapsed time reads in the largest whole unit", () => {
  assert.equal(ago(NOW - 59_000, NOW), "now")
  assert.equal(ago(NOW - 5 * MINUTE, NOW), "5m")
  assert.equal(ago(NOW - 3 * HOUR, NOW), "3h")
  assert.equal(ago(NOW - 50 * HOUR, NOW), "2d")
  assert.equal(ago(NOW + MINUTE, NOW), "now")
})

test("the status line shows the headline while working and idle time after", () => {
  assert.equal(statusLine(agent(), NOW), "Fixing auth · 3m")
  assert.equal(statusLine(agent({ status: null }), NOW), "")
  assert.equal(statusLine(agent({ lastEventAt: NOW - 2 * HOUR }), NOW), "idle 2h")
})

test("a bridge row becomes an agent, and a row without one is skipped", () => {
  const row = {
    id: "7",
    username: "codex",
    meta: {
      fullName: "Codex · build box",
      characterIndex: 3,
      status: { headline: "Applying the migration", body: "Sign-off received.", since: NOW },
      blocked: null,
      inbox: 2,
      shipped: 1,
      lastEventAt: NOW,
      deskSpriteIndexes: [0, 7, "x", 46],
    },
    position: { x: 15, y: 12, direction: "up", state: "sitting" },
  }
  const parsed = toAgent(row)
  assert.equal(parsed?.name, "Codex · build box")
  assert.equal(parsed?.status?.headline, "Applying the migration")
  assert.equal(parsed?.inbox, 2)
  assert.deepEqual(parsed?.deskItems, [0, 7, 46])
  assert.deepEqual(parsed?.position, { x: 15, y: 12, direction: "up", state: "sitting" })

  assert.equal(toAgent({ id: "8", username: "old", meta: null, position: null }), null)
  assert.equal(toAgent({ ...row, meta: { status: { headline: 5 } } })?.status, null)
})

test("markers become desks or the decisions wall by their type", () => {
  const desk = {
    id: "3",
    type: "desk",
    props: {
      position: {
        topLeft: { x: 21, y: 10 },
        bottomRight: { x: 27, y: 11 },
        chair: { x: 24, y: 12 },
      },
    },
    playerMarkers: { nodes: [{ playerId: "7" }] },
  }
  assert.equal(toDesk(desk)?.ownerId, "7")
  assert.equal(toDesk({ ...desk, playerMarkers: { nodes: [] } })?.ownerId, null)
  assert.equal(toDecisions(desk), null)

  const wall = {
    id: "13",
    type: "wall",
    props: { decisions: [{ title: "Use Postgres", by: "Codex", at: NOW }, { by: "nobody" }] },
    playerMarkers: { nodes: [] },
  }
  assert.equal(toDesk(wall), null)
  assert.deepEqual(toDecisions(wall), [{ title: "Use Postgres", by: "Codex", at: NOW }])
})
