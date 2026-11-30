import assert from "node:assert/strict"
import { test } from "node:test"
import { apply, emptyOffice, headlineFrom, Office, WorktrailEvent } from "./office"

let seq = 0
const event = (
  agent: string,
  kind: string,
  fields: Partial<WorktrailEvent> = {},
): WorktrailEvent => {
  seq += 1
  return {
    seq,
    id: `event-${seq}`,
    agent,
    kind,
    subject_id: `event-${seq}`,
    body_md: "",
    data: {},
    created_at: new Date(1_800_000_000_000 + seq * 60_000).toISOString(),
    ...fields,
  }
}

const play = (office: Office, ...events: WorktrailEvent[]) =>
  events.flatMap((next) => apply(office, next))

test("a progress note becomes the agent's status, preferring its headline", () => {
  const office = emptyOffice()
  play(
    office,
    event("a", "note", {
      body_md: "Token expiry compared with < instead of <=. Fix is in review.",
      data: { headline: "Fixing auth token expiry" },
    }),
  )
  assert.equal(office.agents.get("a")?.status?.headline, "Fixing auth token expiry")

  play(
    office,
    event("a", "note", {
      body_md: "## Restore\n\n- **Verified** the restore against the fixture database and its indexes.",
    }),
  )
  const status = office.agents.get("a")?.status
  assert.equal(status?.headline, "Restore")
  assert.ok(status?.body.includes("fixture database"))
})

test("a long body is cut to a headline that fits the label", () => {
  const headline = headlineFrom(
    "Verified the restore against the fixture database and all of its indexes",
  )
  assert.equal(Array.from(headline).length, 40)
  assert.ok(headline.endsWith("…"))
})

test("agents are seated in order of first appearance", () => {
  const office = emptyOffice()
  play(office, event("b", "note", { body_md: "x" }), event("a", "note", { body_md: "y" }), event("b", "note", { body_md: "z" }))
  assert.equal(office.agents.get("b")?.seat, 0)
  assert.equal(office.agents.get("a")?.seat, 1)
})

test("a blocked task flags its owner until the task moves on", () => {
  const office = emptyOffice()
  play(
    office,
    event("a", "task.created", { subject_id: "t1", data: { title: "Migrate billing", version: 1 } }),
    event("a", "task.claimed", { subject_id: "t1", data: { version: 2 } }),
    event("a", "task.updated", { subject_id: "t1", data: { state: "in_flight", version: 3 } }),
  )
  const agent = office.agents.get("a")
  assert.equal(agent?.status?.headline, "Migrate billing")
  assert.equal(agent?.blocked, null)
  assert.equal(agent?.inFlight, 1)

  play(office, event("a", "task.updated", { subject_id: "t1", data: { state: "blocked", version: 4 } }))
  assert.equal(agent?.blocked?.title, "Migrate billing")
  assert.equal(agent?.inFlight, 0)

  play(office, event("a", "note", { body_md: "Still waiting on the schema owner." }))
  assert.equal(agent?.blocked?.title, "Migrate billing")

  play(office, event("a", "task.updated", { subject_id: "t1", data: { state: "done", version: 5 } }))
  assert.equal(agent?.blocked, null)
  assert.equal(agent?.shipped, 1)
  assert.equal(agent?.status?.headline, "Done: Migrate billing")
})

test("a handoff walks to its recipient and waits in the inbox until accepted", () => {
  const office = emptyOffice()
  play(office, event("a", "note", { body_md: "x" }), event("b", "note", { body_md: "y" }))
  const moments = play(
    office,
    event("a", "handoff.created", { subject_id: "h1", data: { to_agent: "b", title: "Review the restore" } }),
  )
  assert.deepEqual(moments, [{ kind: "handoff", from: "a", to: "b" }])
  assert.equal(office.agents.get("b")?.inbox, 1)

  play(office, event("b", "handoff.accepted", { subject_id: "h1" }))
  assert.equal(office.agents.get("b")?.inbox, 0)
  assert.equal(office.agents.get("b")?.status?.headline, "Review the restore")

  play(office, event("b", "handoff.done", { subject_id: "h1" }))
  assert.equal(office.agents.get("b")?.shipped, 1)

  assert.deepEqual(
    play(office, event("a", "handoff.created", { subject_id: "h2", data: { to_agent: "any", title: "Anyone" } })),
    [],
  )
})

test("accepted decisions go on the wall, newest first, replacing what they supersede", () => {
  const office = emptyOffice()
  play(
    office,
    event("a", "decision.accepted", { subject_id: "d1", data: { title: "Use SQLite" } }),
    event("a", "decision.proposed", { subject_id: "d2", data: { title: "Maybe Redis" } }),
    event("b", "decision.accepted", { subject_id: "d3", data: { title: "Use Postgres", supersedes: "d1" } }),
  )
  assert.deepEqual(office.decisions.map((decision) => decision.title), ["Use Postgres"])
})

test("redacting an event removes the text the office copied from it", () => {
  const office = emptyOffice()
  const note = event("a", "note", { body_md: "Customer name is in this one.", data: { headline: "Checking the export" } })
  const decision = event("a", "decision.accepted", { subject_id: "d1", data: { title: "Ship Friday" } })
  play(office, note, decision)
  play(
    office,
    event("admin", "event.redacted", { subject_id: note.id }),
    event("admin", "event.redacted", { subject_id: decision.id }),
  )
  assert.equal(office.agents.get("a")?.status, null)
  assert.deepEqual(office.decisions, [])
  assert.equal(office.agents.has("admin"), false)
})
