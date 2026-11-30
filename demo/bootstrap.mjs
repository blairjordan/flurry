// Prepares a throwaway local Worktrail server for the demo: registers the owner
// with a virtual passkey, then creates one API token for the Flurry bridge and
// one per simulated agent. The passkey exists only inside this browser session,
// so nobody can sign in to this server afterwards. Never point it at a real one.
import { writeFileSync } from "node:fs"
import { chromium } from "playwright-core"

const [setupUrl, outputPath] = process.argv.slice(2)
if (!setupUrl || !outputPath) {
  console.error("usage: node bootstrap.mjs <owner-setup-url> <tokens.json>")
  process.exit(1)
}
const origin = new URL(setupUrl).origin
if (new URL(origin).hostname !== "localhost") {
  console.error("The demo bootstrap only runs against http://localhost.")
  process.exit(1)
}

const WORKSPACE = "personal"
const READ = ["state:read"]
const WORK = ["state:read", "state:write", "handoff:send", "handoff:receive"]
const AGENTS = [
  "Claude Code · laptop",
  "Codex · build box",
  "Cursor · Priya's Mac",
  "Claude Code · CI",
  "Codex · desktop",
  "Grok Bot",
]

const browser = await chromium.launch({ channel: "chrome", headless: true })
try {
  const page = await browser.newPage()
  const cdp = await page.context().newCDPSession(page)
  await cdp.send("WebAuthn.enable")
  await cdp.send("WebAuthn.addVirtualAuthenticator", {
    options: {
      protocol: "ctap2",
      transport: "internal",
      hasResidentKey: true,
      hasUserVerification: true,
      isUserVerified: true,
      automaticPresenceSimulation: true,
    },
  })

  await page.goto(setupUrl)
  await page.locator("#passkey button").click()
  await page.waitForURL(origin + "/")

  const createToken = async (name, scopes) => {
    await page.goto(origin + "/agents")
    await page.getByLabel("Agent name", { exact: true }).fill(name)
    await page.getByLabel("Workspace", { exact: true }).selectOption(WORKSPACE)
    for (const box of await page.locator('input[name="scope"]').all()) {
      await box.setChecked(scopes.includes(await box.getAttribute("value")))
    }
    await page.getByRole("button", { name: "Create token", exact: true }).click()
    return (await page.locator("#api-token").innerText()).trim()
  }

  const tokens = {
    origin,
    workspace: WORKSPACE,
    bridge: await createToken("Flurry office", READ),
    agents: [],
  }
  for (const name of AGENTS) {
    tokens.agents.push({ name, token: await createToken(name, WORK) })
  }
  writeFileSync(outputPath, JSON.stringify(tokens, null, 2), { mode: 0o600 })
  console.log(`Created ${tokens.agents.length + 1} tokens in ${outputPath}`)
} finally {
  await browser.close()
}
