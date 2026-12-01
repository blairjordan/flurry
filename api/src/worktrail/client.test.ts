import assert from "node:assert/strict"
import { createServer, IncomingMessage, ServerResponse } from "node:http"
import { AddressInfo } from "node:net"
import { test } from "node:test"
import {
  fetchEvents,
  fixedToken,
  streamEvents,
  WorktrailConfig,
  WorktrailError,
} from "./client"

// Runs a local server standing in for Worktrail and hands back its config.
const withServer = async (
  handler: (request: IncomingMessage, response: ServerResponse) => void,
  run: (config: WorktrailConfig) => Promise<void>,
) => {
  const server = createServer(handler)
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve))
  const { port } = server.address() as AddressInfo
  try {
    await run({ url: `http://127.0.0.1:${port}`, workspace: "team", auth: fixedToken("secret") })
  } finally {
    server.closeAllConnections()
    await new Promise((resolve) => server.close(resolve))
  }
}

const note = (seq: number) => ({
  seq,
  id: `event-${seq}`,
  agent: "ag_a",
  kind: "note",
  subject_id: `event-${seq}`,
  body_md: `Update ${seq}`,
  data: {},
  created_at: new Date(seq).toISOString(),
})

test("the stream yields each event, however the bytes are split", async () => {
  const seen: Record<string, string | undefined> = {}
  await withServer(
    (request, response) => {
      const url = new URL(request.url ?? "", "http://worktrail")
      seen.path = url.pathname
      seen.workspace = url.searchParams.get("workspace") ?? undefined
      seen.authorization = request.headers.authorization
      seen.cursor = request.headers["last-event-id"] as string
      response.writeHead(200, { "Content-Type": "text/event-stream" })
      const first = `id: 4\nevent: workspace\ndata: ${JSON.stringify(note(4))}\n\n`
      const second = `id: 5\nevent: workspace\ndata: ${JSON.stringify(note(5))}\n\n`
      response.write(": connected\n\n" + first.slice(0, 30))
      setTimeout(() => {
        response.write(first.slice(30) + ": heartbeat\n\n" + second)
        response.end()
      }, 20)
    },
    async (config) => {
      const events = []
      for await (const event of streamEvents(config, 3, new AbortController().signal)) {
        events.push(event.seq)
      }
      assert.deepEqual(events, [4, 5])
    },
  )
  assert.deepEqual(seen, {
    path: "/v1/stream",
    workspace: "team",
    authorization: "Bearer secret",
    cursor: "3",
  })
})

test("a page of events is read after the given sequence", async () => {
  await withServer(
    (request, response) => {
      const url = new URL(request.url ?? "", "http://worktrail")
      assert.equal(url.searchParams.get("after"), "7")
      response.writeHead(200, { "Content-Type": "application/json" })
      response.end(JSON.stringify({ events: [note(8)], watermark: 8, has_more: false }))
    },
    async (config) => {
      const page = await fetchEvents(config, 7)
      assert.equal(page.events[0].seq, 8)
      assert.equal(page.has_more, false)
    },
  )
})

test("a refusal carries its status so the bridge can tell it from an outage", async () => {
  await withServer(
    (_request, response) => {
      response.writeHead(403, { "Content-Type": "application/json" })
      response.end(JSON.stringify({ error: "forbidden" }))
    },
    async (config) => {
      await assert.rejects(
        fetchEvents(config, 0),
        (error: unknown) => error instanceof WorktrailError && error.status === 403,
      )
    },
  )
})
