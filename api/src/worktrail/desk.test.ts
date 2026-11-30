import assert from "node:assert/strict"
import { test } from "node:test"
import { deskItems } from "./bridge"
import type { Agent } from "./office"

const agent = (fields: Partial<Agent> = {}): Agent => ({
  id: "a",
  seat: 0,
  status: null,
  blocked: null,
  inbox: 0,
  shipped: 0,
  inFlight: 0,
  notes: 0,
  decisions: 0,
  lastEventAt: 0,
  ...fields,
})

const rows = (items: number[]) => [items.slice(0, 7), items.slice(7)]

test("an agent with nothing going on has only a laptop", () => {
  assert.deepEqual(rows(deskItems(agent())), [
    [0, 0, 0, 12, 0, 0, 0],
    [0, 0, 0, 32, 0, 0, 0],
  ])
})

test("each item on a desk reflects the agent's position", () => {
  const busy = agent({
    inbox: 2,
    notes: 12,
    inFlight: 3,
    decisions: 1,
    shipped: 4,
  })
  assert.deepEqual(rows(deskItems(busy)), [
    [64, 67, 6, 7, 8, 126, 123],
    [84, 87, 0, 46, 0, 146, 143],
  ])
})

test("a blocked agent gets a rubber duck in place of its globe", () => {
  const stuck = agent({
    decisions: 1,
    inFlight: 1,
    blocked: { taskId: "t", title: "x", since: 0 },
  })
  assert.deepEqual(rows(deskItems(stuck)), [
    [0, 0, 0, 7, 0, 0, 0],
    [0, 0, 0, 46, 0, 122, 0],
  ])
})
