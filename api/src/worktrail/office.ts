// The office is a pure projection of a Worktrail workspace's events. Replaying
// the same events always yields the same office, so nothing here is stored
// apart from what the events themselves say.

export interface WorktrailEvent {
  seq: number
  id: string
  agent: string
  kind: string
  subject_id: string
  body_md: string
  data: Record<string, unknown>
  created_at: string
  redacted_at?: string
}

export interface Status {
  headline: string
  body: string
  since: number
  eventId: string
}

export interface Blocked {
  taskId: string
  title: string
  since: number
}

export interface Agent {
  id: string
  // Order of first appearance. It decides which desk the agent gets.
  seat: number
  status: Status | null
  blocked: Blocked | null
  inbox: number
  shipped: number
  // Tasks this agent owns that are in flight right now.
  inFlight: number
  // Progress notes reported, ever.
  notes: number
  // Decisions this agent has had accepted, ever.
  decisions: number
  lastEventAt: number
}

export interface Decision {
  id: string
  title: string
  agent: string
  at: number
  eventId: string
}

interface Task {
  title: string
  titleEventId: string
  state: string
  owner: string
  blockedSince: number
}

interface Handoff {
  title: string
  titleEventId: string
  from: string
  to: string
  status: string
}

export interface Office {
  seq: number
  agents: Map<string, Agent>
  tasks: Map<string, Task>
  handoffs: Map<string, Handoff>
  decisions: Decision[]
}

// Something worth animating when it happens live. Replays ignore these.
export type Moment = { kind: "handoff"; from: string; to: string }

export const HEADLINE_LIMIT = 40
const BODY_LIMIT = 600
export const DECISION_LIMIT = 12

export const emptyOffice = (): Office => ({
  seq: 0,
  agents: new Map(),
  tasks: new Map(),
  handoffs: new Map(),
  decisions: [],
})

const text = (value: unknown): string =>
  typeof value === "string" ? value : ""

const clip = (value: string, limit: number): string => {
  const characters = Array.from(value)
  return characters.length <= limit
    ? value
    : characters.slice(0, limit - 1).join("").trimEnd() + "…"
}

// One short plain line from text an agent wrote for a longer read.
export const headlineFrom = (value: string): string => {
  const firstLine =
    value
      .split("\n")
      .map((line) => line.replace(/^[\s#>*\-\d.)]+/, "").trim())
      .find((line) => line !== "") ?? ""
  const plain = firstLine.replace(/[*_`]/g, "").replace(/\s+/g, " ")
  const sentence = plain.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? plain
  const candidate = Array.from(sentence).length <= HEADLINE_LIMIT ? sentence : plain
  return clip(candidate.replace(/[.!?]$/, ""), HEADLINE_LIMIT)
}

const agentFor = (office: Office, id: string): Agent => {
  let agent = office.agents.get(id)
  if (!agent) {
    agent = {
      id,
      seat: office.agents.size,
      status: null,
      blocked: null,
      inbox: 0,
      shipped: 0,
      inFlight: 0,
      notes: 0,
      decisions: 0,
      lastEventAt: 0,
    }
    office.agents.set(id, agent)
  }
  return agent
}

const setStatus = (
  agent: Agent,
  event: WorktrailEvent,
  headline: string,
  body: string,
) => {
  if (headline === "") {
    return
  }
  agent.status = {
    headline: clip(headline, HEADLINE_LIMIT),
    body: clip(body, BODY_LIMIT),
    since: Date.parse(event.created_at),
    eventId: event.id,
  }
}

// Recomputes what an agent's own tasks say about it.
const refreshTasks = (office: Office, agent: Agent) => {
  let oldest: Blocked | null = null
  agent.inFlight = 0
  for (const [taskId, task] of office.tasks) {
    if (task.owner !== agent.id) {
      continue
    }
    if (task.state === "in_flight") {
      agent.inFlight += 1
    }
    if (task.state !== "blocked") {
      continue
    }
    if (!oldest || task.blockedSince < oldest.since) {
      oldest = { taskId, title: task.title, since: task.blockedSince }
    }
  }
  agent.blocked = oldest
}

const refreshInbox = (office: Office) => {
  for (const agent of office.agents.values()) {
    agent.inbox = 0
  }
  for (const handoff of office.handoffs.values()) {
    if (handoff.status === "waiting") {
      const recipient = office.agents.get(handoff.to)
      if (recipient) {
        recipient.inbox += 1
      }
    }
  }
}

const applyTask = (office: Office, event: WorktrailEvent, agent: Agent) => {
  const at = Date.parse(event.created_at)
  const task = office.tasks.get(event.subject_id) ?? {
    title: "",
    titleEventId: "",
    state: "open",
    owner: "",
    blockedSince: 0,
  }
  office.tasks.set(event.subject_id, task)

  const title = text(event.data.title)
  if (title !== "") {
    task.title = title
    task.titleEventId = event.id
  }
  if (event.kind === "task.claimed") {
    task.owner = agent.id
  }
  const next = text(event.data.state)
  if (next !== "" && next !== task.state) {
    if (next === "blocked") {
      task.blockedSince = at
    }
    if (next === "done") {
      agent.shipped += 1
    }
    task.state = next
    if (task.owner === "") {
      task.owner = agent.id
    }
  }

  const label = task.title || "Untitled task"
  if (event.kind === "task.claimed" || next === "in_flight") {
    setStatus(agent, event, label, "")
  } else if (next === "done") {
    setStatus(agent, event, `Done: ${label}`, "")
  }
  const owner = office.agents.get(task.owner)
  if (owner) {
    refreshTasks(office, owner)
  }
}

const applyHandoff = (
  office: Office,
  event: WorktrailEvent,
  agent: Agent,
): Moment[] => {
  if (event.kind === "handoff.created") {
    const to = text(event.data.to_agent) || "any"
    office.handoffs.set(event.subject_id, {
      title: text(event.data.title),
      titleEventId: event.id,
      from: agent.id,
      to,
      status: "waiting",
    })
    refreshInbox(office)
    return to === "any" || to === agent.id
      ? []
      : [{ kind: "handoff", from: agent.id, to }]
  }

  const handoff = office.handoffs.get(event.subject_id)
  if (!handoff) {
    return []
  }
  const label = handoff.title || "Untitled handoff"
  if (event.kind === "handoff.accepted") {
    handoff.status = "accepted"
    handoff.to = agent.id
    setStatus(agent, event, label, "")
  } else if (event.kind === "handoff.declined") {
    handoff.status = "declined"
  } else if (event.kind === "handoff.done") {
    handoff.status = "done"
    agent.shipped += 1
    setStatus(agent, event, `Done: ${label}`, "")
  }
  refreshInbox(office)
  return []
}

// A redaction removes shared text. Anything the office copied from the
// redacted event is dropped; counts and states stay.
const applyRedaction = (office: Office, eventId: string) => {
  for (const agent of office.agents.values()) {
    if (agent.status?.eventId === eventId) {
      agent.status = null
    }
  }
  office.decisions = office.decisions.filter(
    (decision) => decision.eventId !== eventId,
  )
  for (const task of office.tasks.values()) {
    if (task.titleEventId === eventId) {
      task.title = ""
    }
  }
  for (const handoff of office.handoffs.values()) {
    if (handoff.titleEventId === eventId) {
      handoff.title = ""
    }
  }
  for (const agent of office.agents.values()) {
    refreshTasks(office, agent)
  }
}

export const apply = (office: Office, event: WorktrailEvent): Moment[] => {
  office.seq = event.seq
  if (event.kind === "event.redacted") {
    applyRedaction(office, event.subject_id)
    return []
  }

  const agent = agentFor(office, event.agent)
  agent.lastEventAt = Date.parse(event.created_at)
  const [family] = event.kind.split(".")

  switch (family) {
    case "note": {
      const body = event.body_md
      agent.notes += 1
      setStatus(
        agent,
        event,
        text(event.data.headline) || headlineFrom(body),
        body,
      )
      return []
    }
    case "task":
      applyTask(office, event, agent)
      return []
    case "handoff":
      return event.kind === "handoff.allow"
        ? []
        : applyHandoff(office, event, agent)
    case "decision": {
      const title = text(event.data.title)
      if (event.kind === "decision.accepted") {
        agent.decisions += 1
      }
      if (event.kind === "decision.accepted" && title !== "") {
        office.decisions = [
          {
            id: event.subject_id,
            title,
            agent: agent.id,
            at: Date.parse(event.created_at),
            eventId: event.id,
          },
          ...office.decisions.filter(
            (decision) => decision.id !== text(event.data.supersedes),
          ),
        ].slice(0, DECISION_LIMIT)
      }
      return []
    }
    default:
      return []
  }
}
