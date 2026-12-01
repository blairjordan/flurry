import { mkdir, readFile, rename, writeFile } from "node:fs/promises"
import path from "node:path"
import type { Auth } from "./client"

// What the bridge keeps after someone approves it on the Worktrail server.
// Worktrail replaces the refresh token every time it is used, so the file is
// rewritten on each renewal.
export interface Credentials {
  url: string
  workspace: string
  clientId: string
  accessToken: string
  refreshToken: string
}

export interface DeviceLogin {
  clientId: string
  deviceCode: string
  userCode: string
  // Where a person approves the bridge, with the code filled in.
  approvalUrl: string
  intervalMs: number
  expiresAt: number
}

export class OAuthError extends Error {
  constructor(readonly code: string) {
    super(`Worktrail answered ${code}`)
  }
}

const DEVICE_GRANT = "urn:ietf:params:oauth:grant-type:device_code"
const SCOPE = "state:read"

const origin = (url: string) => new URL(url).origin

const post = async (
  url: string,
  endpoint: string,
  body: URLSearchParams | Record<string, unknown>,
): Promise<Record<string, unknown>> => {
  const form = body instanceof URLSearchParams
  const response = await fetch(new URL(endpoint, url), {
    method: "POST",
    headers: {
      "Content-Type": form ? "application/x-www-form-urlencoded" : "application/json",
    },
    body: form ? body : JSON.stringify(body),
    redirect: "error",
  })
  const answer: unknown = await response.json().catch(() => null)
  if (typeof answer !== "object" || answer === null) {
    throw new OAuthError(`HTTP ${response.status}`)
  }
  const fields = answer as Record<string, unknown>
  if (!response.ok) {
    throw new OAuthError(
      typeof fields.error === "string" ? fields.error : `HTTP ${response.status}`,
    )
  }
  return fields
}

const text = (fields: Record<string, unknown>, key: string): string => {
  const value = fields[key]
  if (typeof value !== "string" || value === "") {
    throw new OAuthError(`a reply without ${key}`)
  }
  return value
}

const grant = (url: string, clientId: string, fields: Record<string, string>) =>
  post(
    url,
    "/token",
    new URLSearchParams({
      client_id: clientId,
      resource: `${origin(url)}/mcp`,
      ...fields,
    }),
  )

// Registers this bridge with the Worktrail server and asks for a code a
// person can approve in their browser.
export const beginLogin = async (
  url: string,
  workspace: string,
  agentName: string,
): Promise<DeviceLogin> => {
  const client = await post(url, "/register", {
    client_name: agentName,
    grant_types: [DEVICE_GRANT, "refresh_token"],
  })
  const clientId = text(client, "client_id")
  const device = await post(
    url,
    "/device_authorization",
    new URLSearchParams({
      client_id: clientId,
      resource: `${origin(url)}/mcp`,
      scope: SCOPE,
      workspace,
      agent_name: agentName,
    }),
  )
  const approvalUrl = text(device, "verification_uri_complete")
  // The link is shown to a person who will sign in there, so it must lead
  // back to the server they configured.
  if (origin(approvalUrl) !== origin(url)) {
    throw new OAuthError("an approval link on another site")
  }
  const seconds = (key: string, fallback: number) => {
    const value = device[key]
    return typeof value === "number" && value > 0 && value <= 3600 ? value : fallback
  }
  return {
    clientId,
    deviceCode: text(device, "device_code"),
    userCode: text(device, "user_code"),
    approvalUrl,
    intervalMs: seconds("interval", 5) * 1000,
    expiresAt: Date.now() + seconds("expires_in", 600) * 1000,
  }
}

// Waits for the approval and returns the credentials it grants.
export const finishLogin = async (
  url: string,
  workspace: string,
  login: DeviceLogin,
  wait: (ms: number) => Promise<void> = (ms) =>
    new Promise((resolve) => setTimeout(resolve, ms)),
): Promise<Credentials> => {
  let interval = login.intervalMs
  while (Date.now() < login.expiresAt) {
    await wait(interval)
    try {
      const tokens = await grant(url, login.clientId, {
        grant_type: DEVICE_GRANT,
        device_code: login.deviceCode,
      })
      return {
        url: origin(url),
        workspace,
        clientId: login.clientId,
        accessToken: text(tokens, "access_token"),
        refreshToken: text(tokens, "refresh_token"),
      }
    } catch (error) {
      if (!(error instanceof OAuthError)) {
        throw error
      }
      if (error.code === "slow_down") {
        interval += 5000
      } else if (error.code !== "authorization_pending") {
        throw error
      }
    }
  }
  throw new OAuthError("expired_token")
}

export const readCredentials = async (file: string): Promise<Credentials | null> => {
  let raw: string
  try {
    raw = await readFile(file, "utf8")
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return null
    }
    throw error
  }
  const saved = JSON.parse(raw) as Partial<Credentials>
  const keys = ["url", "workspace", "clientId", "accessToken", "refreshToken"] as const
  if (keys.some((key) => typeof saved[key] !== "string" || saved[key] === "")) {
    throw new Error(`${file} is not a Flurry credentials file`)
  }
  return saved as Credentials
}

export const writeCredentials = async (file: string, credentials: Credentials) => {
  await mkdir(path.dirname(file), { recursive: true })
  // Written beside the target and renamed, so a crash cannot leave half a
  // file and lose the only copy of the refresh token.
  const draft = `${file}.${process.pid}.tmp`
  await writeFile(draft, JSON.stringify(credentials, null, 2) + "\n", { mode: 0o600 })
  await rename(draft, file)
}

// Authenticates with saved credentials and renews them when Worktrail stops
// accepting the access token.
export const savedAuth = (file: string, initial: Credentials): Auth => {
  let current = initial
  let renewing: Promise<boolean> | null = null

  const renew = async (): Promise<boolean> => {
    let tokens: Record<string, unknown>
    try {
      tokens = await grant(current.url, current.clientId, {
        grant_type: "refresh_token",
        refresh_token: current.refreshToken,
      })
    } catch (error) {
      // The sign-in has ended or was revoked. Anything else is a fault worth
      // retrying, so it is left to the caller.
      if (error instanceof OAuthError && error.code === "invalid_grant") {
        return false
      }
      throw error
    }
    current = {
      ...current,
      accessToken: text(tokens, "access_token"),
      refreshToken: text(tokens, "refresh_token"),
    }
    await writeCredentials(file, current)
    return true
  }

  return {
    token: async () => current.accessToken,
    renew: (used) => {
      if (used !== current.accessToken) {
        return Promise.resolve(true)
      }
      // A refresh token works once, so concurrent requests share one renewal.
      renewing ??= renew().finally(() => {
        renewing = null
      })
      return renewing
    },
  }
}
