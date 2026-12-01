import express from "express"
import path from "path"
import cors from "cors"
import dotenv from "dotenv"
import { validateEnv } from "./lib/validate"
import { postgraphileService } from "./services"
import { worktrailBridge } from "./worktrail/bridge"
import { Auth, fixedToken } from "./worktrail/client"
import { readCredentials, savedAuth } from "./worktrail/credentials"
import { credentialsFile } from "./lib/credentialsFile"

dotenv.config()

const graphqlRoute = "/graphql"
const port = process.env.PORT || 3000

const env = validateEnv({
  required: {
    DATABASE_URL: "string",
    WORKTRAIL_URL: "string",
    WORKTRAIL_WORKSPACE: "string",
  },
})

// An API token from the environment, or the sign-in saved by `connect`.
const worktrailAuth = async (): Promise<Auth> => {
  if (process.env.WORKTRAIL_TOKEN) {
    return fixedToken(process.env.WORKTRAIL_TOKEN)
  }
  const file = credentialsFile()
  const saved = await readCredentials(file)
  if (
    !saved ||
    saved.url !== new URL(env.WORKTRAIL_URL).origin ||
    saved.workspace !== env.WORKTRAIL_WORKSPACE
  ) {
    throw new Error(
      `Flurry is not signed in to workspace "${env.WORKTRAIL_WORKSPACE}" on ${env.WORKTRAIL_URL}. Run the connect step in README.md, or set WORKTRAIL_TOKEN.`,
    )
  }
  return savedAuth(file, saved)
}

// Optional {"<agent id>": "<name>"}. These take the place of the names
// Worktrail gives, and name agents an older server does not list.
const agentNames = (): Record<string, string> => {
  const raw = process.env.WORKTRAIL_AGENT_NAMES
  if (!raw) {
    return {}
  }
  const parsed: unknown = JSON.parse(raw)
  if (
    typeof parsed !== "object" ||
    parsed === null ||
    Object.values(parsed).some((name) => typeof name !== "string")
  ) {
    throw new Error("WORKTRAIL_AGENT_NAMES must be a JSON object of strings")
  }
  return parsed as Record<string, string>
}

const app = express()

app.use(cors())

// 🩺 Health check
app.get("/healthz", (req, res) => {
  res.json({ status: "ok" })
})

app.use(
  postgraphileService({
    connectionString: env.DATABASE_URL,
    graphqlRoute,
  }),
)

app.get("/graphiql", (req, res) => {
  res.sendFile(path.join(__dirname, "graphiql.html"))
})

const shutdown = new AbortController()
process.once("SIGTERM", () => shutdown.abort())
process.once("SIGINT", () => shutdown.abort())

const server = app.listen(port, () => {
  console.info(`🕹️ GraphQL API running @ http://localhost:${port}${graphqlRoute}`)
})

worktrailAuth()
  .then((auth) =>
    worktrailBridge({
      connectionString: env.DATABASE_URL,
      worktrail: {
        url: env.WORKTRAIL_URL,
        workspace: env.WORKTRAIL_WORKSPACE,
        auth,
      },
      agentNames: agentNames(),
    })(shutdown.signal),
  )
  .catch((error) => {
    console.error("The Worktrail bridge stopped:", error)
    process.exitCode = 1
  })
  // Browsers hold subscriptions open, so waiting for the server to drain
  // would never finish.
  .finally(() => {
    server.close()
    process.exit()
  })
