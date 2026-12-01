import assert from "node:assert/strict"
import { mkdtemp, rm, stat } from "node:fs/promises"
import { createServer } from "node:http"
import { AddressInfo } from "node:net"
import { tmpdir } from "node:os"
import path from "node:path"
import { test } from "node:test"
import { fetchEvents } from "./client"
import {
  beginLogin,
  Credentials,
  finishLogin,
  OAuthError,
  readCredentials,
  savedAuth,
  writeCredentials,
} from "./credentials"

interface Call {
  path: string
  body: string
  authorization?: string
}

// Runs a local server standing in for Worktrail. `answer` gets each request
// and returns the status and JSON to send.
const withWorktrail = async (
  answer: (call: Call, url: string) => [number, unknown],
  run: (url: string, calls: Call[]) => Promise<void>,
) => {
  const calls: Call[] = []
  const server = createServer((request, response) => {
    let body = ""
    request.on("data", (chunk) => (body += chunk))
    request.on("end", () => {
      const call = {
        path: new URL(request.url ?? "", "http://worktrail").pathname,
        body,
        authorization: request.headers.authorization,
      }
      calls.push(call)
      const { port } = server.address() as AddressInfo
      const [status, json] = answer(call, `http://127.0.0.1:${port}`)
      response.writeHead(status, { "Content-Type": "application/json" })
      response.end(JSON.stringify(json))
    })
  })
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve))
  const { port } = server.address() as AddressInfo
  try {
    await run(`http://127.0.0.1:${port}`, calls)
  } finally {
    server.closeAllConnections()
    await new Promise((resolve) => server.close(resolve))
  }
}

const withFile = async (run: (file: string) => Promise<void>) => {
  const directory = await mkdtemp(path.join(tmpdir(), "flurry-"))
  try {
    await run(path.join(directory, "nested", "worktrail.json"))
  } finally {
    await rm(directory, { recursive: true })
  }
}

const saved = (url: string): Credentials => ({
  url,
  workspace: "team",
  clientId: "client_1",
  accessToken: "access-1",
  refreshToken: "refresh-1",
})

test("signing in asks for read access and waits for the approval", async () => {
  let polls = 0
  await withWorktrail(
    (call, url) => {
      if (call.path === "/register") {
        return [201, { client_id: "client_1" }]
      }
      if (call.path === "/device_authorization") {
        return [
          200,
          {
            device_code: "device-1",
            user_code: "ABCD-EFGH",
            verification_uri_complete: `${url}/device?user_code=ABCD-EFGH`,
            interval: 5,
            expires_in: 600,
          },
        ]
      }
      polls += 1
      return polls === 1
        ? [400, { error: "authorization_pending" }]
        : [200, { access_token: "access-1", refresh_token: "refresh-1" }]
    },
    async (url, calls) => {
      const login = await beginLogin(url, "team", "Flurry office")
      assert.equal(login.userCode, "ABCD-EFGH")
      const credentials = await finishLogin(url, "team", login, async () => {})
      assert.deepEqual(credentials, saved(url))

      const asked = new URLSearchParams(calls[1].body)
      assert.equal(asked.get("scope"), "state:read")
      assert.equal(asked.get("workspace"), "team")
      assert.equal(asked.get("resource"), `${url}/mcp`)
      assert.equal(polls, 2)
    },
  )
})

test("an approval link on another site is refused", async () => {
  await withWorktrail(
    (call) =>
      call.path === "/register"
        ? [201, { client_id: "client_1" }]
        : [
            200,
            {
              device_code: "device-1",
              user_code: "ABCD-EFGH",
              verification_uri_complete: "https://elsewhere.example/device",
            },
          ],
    async (url) => {
      await assert.rejects(beginLogin(url, "team", "Flurry office"), OAuthError)
    },
  )
})

test("a refused sign-in stops the wait", async () => {
  await withWorktrail(
    () => [400, { error: "access_denied" }],
    async (url) => {
      const login = {
        clientId: "client_1",
        deviceCode: "device-1",
        userCode: "ABCD-EFGH",
        approvalUrl: `${url}/device`,
        intervalMs: 5000,
        expiresAt: Date.now() + 60_000,
      }
      await assert.rejects(
        finishLogin(url, "team", login, async () => {}),
        (error: OAuthError) => error.code === "access_denied",
      )
    },
  )
})

test("an expired access token is renewed once and the request retried", async () => {
  await withFile(async (file) => {
    await withWorktrail(
      (call) => {
        if (call.path === "/token") {
          return [200, { access_token: "access-2", refresh_token: "refresh-2" }]
        }
        return call.authorization === "Bearer access-2"
          ? [200, { events: [], watermark: 7, has_more: false }]
          : [401, {}]
      },
      async (url, calls) => {
        const auth = savedAuth(file, saved(url))
        const config = { url, workspace: "team", auth }
        const pages = await Promise.all([fetchEvents(config, 0), fetchEvents(config, 0)])
        assert.deepEqual(
          pages.map((page) => page.watermark),
          [7, 7],
        )

        const renewals = calls.filter((call) => call.path === "/token")
        assert.equal(renewals.length, 1)
        assert.equal(
          new URLSearchParams(renewals[0].body).get("refresh_token"),
          "refresh-1",
        )
        // The replacement refresh token is the only one that still works.
        assert.equal((await readCredentials(file))?.refreshToken, "refresh-2")
      },
    )
  })
})

test("an ended sign-in is reported as refused, not retried", async () => {
  await withFile(async (file) => {
    await withWorktrail(
      () => [400, { error: "invalid_grant" }],
      async (url) => {
        assert.equal(await savedAuth(file, saved(url)).renew("access-1"), false)
      },
    )
  })
})

test("credentials are kept private and survive a round trip", async () => {
  await withFile(async (file) => {
    assert.equal(await readCredentials(file), null)
    const credentials = saved("https://trail.example.org")
    await writeCredentials(file, credentials)
    assert.deepEqual(await readCredentials(file), credentials)
    assert.equal((await stat(file)).mode & 0o777, 0o600)
  })
})
