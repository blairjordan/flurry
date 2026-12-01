// Signs the bridge in to a Worktrail workspace. Prints a link for a person to
// approve, then saves the read-only credentials the API starts with.
import dotenv from "dotenv"
import { credentialsFile } from "./lib/credentialsFile"
import { validateEnv } from "./lib/validate"
import { beginLogin, finishLogin, writeCredentials } from "./worktrail/credentials"

dotenv.config()

const main = async () => {
  const env = validateEnv({
    required: { WORKTRAIL_URL: "string", WORKTRAIL_WORKSPACE: "string" },
  })
  const name = process.env.WORKTRAIL_AGENT_NAME || "Flurry office"
  const login = await beginLogin(env.WORKTRAIL_URL, env.WORKTRAIL_WORKSPACE, name)
  console.info(
    `\nOpen this link, sign in and approve "${name}" for workspace "${env.WORKTRAIL_WORKSPACE}":\n\n  ${login.approvalUrl}\n\nThe code is ${login.userCode}. Waiting for approval...`,
  )
  const credentials = await finishLogin(env.WORKTRAIL_URL, env.WORKTRAIL_WORKSPACE, login)
  const file = credentialsFile()
  await writeCredentials(file, credentials)
  console.info(`Signed in. Credentials saved to ${file}.`)
}

main().catch((error) => {
  console.error("Could not sign in to Worktrail:", error instanceof Error ? error.message : error)
  process.exit(1)
})
