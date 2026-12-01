import type { WorktrailEvent } from "./office"

// Supplies the bearer token for each request.
export interface Auth {
  token(): Promise<string>
  // Called when Worktrail refuses `used`. Resolves true once a different
  // token is ready to try.
  renew(used: string): Promise<boolean>
}

// A token that cannot be renewed, such as an API token.
export const fixedToken = (token: string): Auth => ({
  token: async () => token,
  renew: async () => false,
})

export interface WorktrailConfig {
  url: string
  workspace: string
  auth: Auth
}

interface EventPage {
  events: WorktrailEvent[]
  watermark: number
  has_more: boolean
}

export class WorktrailError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message)
  }
}

const request = async (
  config: WorktrailConfig,
  path: string,
  params: Record<string, string>,
  headers: Record<string, string> = {},
  signal?: AbortSignal,
): Promise<Response> => {
  const url = new URL(path, config.url)
  url.search = new URLSearchParams({
    workspace: config.workspace,
    ...params,
  }).toString()
  const send = (token: string) =>
    fetch(url, {
      headers: { Authorization: `Bearer ${token}`, ...headers },
      redirect: "error",
      signal,
    })
  const token = await config.auth.token()
  let response = await send(token)
  if (response.status === 401 && (await config.auth.renew(token))) {
    await response.body?.cancel()
    response = await send(await config.auth.token())
  }
  if (!response.ok) {
    await response.body?.cancel()
    throw new WorktrailError(
      `Worktrail answered ${response.status} for ${path}`,
      response.status,
    )
  }
  return response
}

export const fetchEvents = async (
  config: WorktrailConfig,
  after: number,
): Promise<EventPage> => {
  const response = await request(config, "/v1/events", {
    after: String(after),
    limit: "100",
  })
  return (await response.json()) as EventPage
}

// Names of the agents this token may see. A token without the admin scope
// sees only itself, so callers need a fallback for everyone else.
export const fetchAgentNames = async (
  config: WorktrailConfig,
): Promise<Map<string, string>> => {
  const response = await request(config, "/v1/agents", {})
  const agents = (await response.json()) as { id: string; name: string }[]
  return new Map(agents.map((agent) => [agent.id, agent.name]))
}

// Yields events after the given sequence until the server ends the stream.
export async function* streamEvents(
  config: WorktrailConfig,
  after: number,
  signal: AbortSignal,
): AsyncGenerator<WorktrailEvent> {
  const response = await request(
    config,
    "/v1/stream",
    {},
    { Accept: "text/event-stream", "Last-Event-ID": String(after) },
    signal,
  )
  if (!response.body) {
    return
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ""
  for (;;) {
    const { done, value } = await reader.read()
    if (done) {
      return
    }
    buffer += decoder.decode(value, { stream: true })
    let end = buffer.indexOf("\n\n")
    while (end !== -1) {
      const message = buffer.slice(0, end)
      buffer = buffer.slice(end + 2)
      const data = message
        .split("\n")
        .filter((line) => line.startsWith("data:"))
        .map((line) => line.slice(5).trimStart())
        .join("\n")
      if (data !== "") {
        yield JSON.parse(data) as WorktrailEvent
      }
      end = buffer.indexOf("\n\n")
    }
  }
}
