import express from "express"
import path from "path"
import cors from "cors"
import dotenv from "dotenv"
import { validateEnv } from "./lib/validate"
import { postgraphileService } from "./services"
import { worktrailBridge } from "./worktrail/bridge"

dotenv.config()

const graphqlRoute = "/graphql"
const port = process.env.PORT || 3000

const env = validateEnv({
  required: {
    DATABASE_URL: "string",
    WORKTRAIL_URL: "string",
    WORKTRAIL_WORKSPACE: "string",
    WORKTRAIL_TOKEN: "string",
  },
})

// Optional {"<agent id>": "<name>"} for agents whose names the bridge token
// is not allowed to read from Worktrail.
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

const runBridge = worktrailBridge({
  connectionString: env.DATABASE_URL,
  worktrail: {
    url: env.WORKTRAIL_URL,
    workspace: env.WORKTRAIL_WORKSPACE,
    token: env.WORKTRAIL_TOKEN,
  },
  agentNames: agentNames(),
})

const server = app.listen(port, () => {
  console.info(`🕹️ GraphQL API running @ http://localhost:${port}${graphqlRoute}`)
})

runBridge(shutdown.signal)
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
