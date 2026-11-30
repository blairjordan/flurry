// Simulated coding agents for the local demo. Each one works through a short
// script against a real Worktrail server using its own token, the same way a
// connected Claude Code, Codex or Cursor session would: it claims a task,
// reports progress with a headline, gets blocked, hands work over and records
// decisions. Flurry only ever sees the Worktrail events.
import { readFileSync } from "node:fs"

const { origin, workspace, agents } = JSON.parse(
  readFileSync(new URL("./.data/tokens.json", import.meta.url), "utf8"),
)
const PACE = Number(process.env.DEMO_PACE_MS ?? 5000)

const pause = (factor = 1) =>
  new Promise((resolve) =>
    setTimeout(resolve, PACE * factor * (0.6 + Math.random() * 0.8)),
  )

const call = async (agent, tool, args = {}) => {
  const response = await fetch(`${origin}/v1/tools/${tool}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${agent.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ workspace, arguments: args }),
  })
  const body = await response.json()
  if (!response.ok) {
    throw new Error(`${agent.name}: ${tool} failed with ${response.status} ${JSON.stringify(body)}`)
  }
  return body
}

const identify = async (agent) => {
  const response = await fetch(`${origin}/v1/agents?workspace=${workspace}`, {
    headers: { Authorization: `Bearer ${agent.token}` },
  })
  const [self] = await response.json()
  agent.id = self.id
}

const progress = (agent, headline, body) =>
  call(agent, "report_progress", { headline, body_md: body })

// Creates, claims and starts a task, returning a handle that tracks its version.
const startTask = async (agent, title) => {
  const created = await call(agent, "task_update", { title })
  const task = { id: created.subject_id, version: 1 }
  const move = async (tool, args) => {
    await call(agent, tool, { task_id: task.id, version: task.version, ...args })
    task.version += 1
  }
  await move("task_claim", { lease_seconds: 3600 })
  await move("task_update", { state: "in_flight" })
  return { ...task, set: (state) => move("task_update", { state }) }
}

const handOver = async (from, to, title, context) => {
  const handoff = await call(from, "handoff", {
    to_agent: to.id,
    title,
    context_md: context,
  })
  return handoff.subject_id
}

const [laptop, buildBox, cursor, ci, desktop, grok] = agents

// A decision is recorded once. Later rounds of the same story skip it.
const decided = new Set()
const decide = async (agent, title, rationale) => {
  if (!decided.has(title)) {
    decided.add(title)
    await call(agent, "decide", { title, rationale })
  }
}

const stories = [
  async () => {
    const task = await startTask(laptop, "Fix auth token expiry")
    await pause()
    await progress(laptop, "Reproducing the expiry bug", "Sessions end one request early. Reproduced with a token that expires on the exact second of the request.")
    await pause(2)
    await progress(laptop, "Fixing the expiry comparison", "The middleware compares with `<` where it needs `<=`. Patch written, adding a regression test at the boundary.")
    await pause(2)
    await decide(laptop, "Tokens stay valid through their expiry second", "Matches the identity provider and removes the off-by-one logout.")
    const review = await handOver(laptop, cursor, "Review the token expiry fix", "Goal: confirm the boundary test covers refresh tokens too. Tried: unit test at the exact second. Done when: both token kinds pass.")
    await task.set("blocked")
    await pause(3)
    await call(cursor, "handoff_respond", { handoff_id: review, status: "accepted" })
    await pause(2)
    await progress(cursor, "Checking refresh tokens too", "Access tokens pass at the boundary. Running the same case for refresh tokens.")
    await pause(2)
    await call(cursor, "handoff_respond", { handoff_id: review, status: "done", result_md: "Both token kinds pass at the boundary." })
    await pause()
    await task.set("in_flight")
    await progress(laptop, "Merging the expiry fix", "Review came back clean for access and refresh tokens. Merging.")
    await pause()
    await task.set("done")
  },
  async () => {
    await pause(0.5)
    const task = await startTask(buildBox, "Migrate billing tables")
    await pause()
    await progress(buildBox, "Dry-running the migration", "Running the billing migration against last night's snapshot before touching staging.")
    await pause(3)
    await progress(buildBox, "Waiting on schema sign-off", "The dry run renames `invoice_total`. That column feeds the finance export, so the rename needs an owner's sign-off.")
    await task.set("blocked")
    await pause(9)
    await task.set("in_flight")
    await progress(buildBox, "Applying the migration", "Sign-off received. Keeping `invoice_total` as a view for one release, then applying to staging.")
    await decide(buildBox, "Keep invoice_total as a view for one release", "The finance export reads it. A view lets both names work while the export is updated.")
    await pause(3)
    await task.set("done")
  },
  async () => {
    await pause(1.5)
    const task = await startTask(ci, "Speed up the test suite")
    await pause()
    await progress(ci, "Profiling slow tests", "Forty percent of the run is three integration suites that each rebuild the same fixture database.")
    await pause(3)
    await progress(ci, "Sharing the fixture database", "Building the fixture once per run and cloning it per suite. Local run dropped from 11 minutes to 6.")
    await pause(2)
    const flaky = await handOver(ci, desktop, "Look at the flaky upload test", "Goal: find why the upload test fails about one run in twenty. Tried: retrying, which hides it. Done when: the cause is known.")
    await pause(2)
    await call(desktop, "handoff_respond", { handoff_id: flaky, status: "accepted" })
    await progress(desktop, "Chasing the flaky upload test", "It fails only when two uploads share a temp directory. Looks like a name collision.")
    await pause(3)
    await task.set("done")
    await pause(2)
    await progress(desktop, "Fixing the temp directory clash", "Each upload now gets its own directory. Two hundred runs without a failure.")
    await call(desktop, "handoff_respond", { handoff_id: flaky, status: "done", result_md: "Name collision in a shared temp directory. Fixed and verified over 200 runs." })
  },
  async () => {
    await pause(2.5)
    const task = await startTask(grok, "Draft the release notes")
    await pause()
    await progress(grok, "Collecting merged changes", "Reading the merged work since the last release and grouping it by what a customer would notice.")
    await pause(4)
    await progress(grok, "Writing the release notes", "Three customer-facing changes and two fixes. Drafting each in a sentence.")
    await pause(4)
    await task.set("done")
  },
]

await Promise.all(agents.map(identify))
// Printed for the Flurry bridge, whose read-only token cannot list other
// agents' names.
if (process.argv.includes("--names")) {
  console.log(JSON.stringify(Object.fromEntries(agents.map(({ id, name }) => [id, name]))))
  process.exit(0)
}

console.log(`Simulating ${agents.length} agents in "${workspace}" at ${origin}. Ctrl+C to stop.`)
for (;;) {
  await Promise.all(stories.map((story) => story()))
  await pause(3)
}
