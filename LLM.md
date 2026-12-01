# Flurry: notes for coding agents

Flurry draws a Worktrail workspace as an office. Read `README.md` first for what is shown and how to run it.

## Shape

- **Worktrail is the source of truth.** Flurry stores nothing that cannot be rebuilt by replaying the workspace's events.
- **`api/src/worktrail/office.ts`** is a pure reducer: `apply(office, event)` updates the office and returns the moments worth animating. All rules about what an event means live here, with tests in `office.test.ts`.
- **`api/src/worktrail/desk.ts`** decides what sits on a desk from the agent's state. Also pure, with tests in `desk.test.ts`.
- **`api/src/worktrail/bridge.ts`** is the only writer to the database. On start it replays every event, writes the result, then follows the event stream. It owns desk assignment and where each agent stands.
- **`api/src/worktrail/credentials.ts`** signs the bridge in to Worktrail with a link a person approves, and renews that sign-in. `api/src/connect.ts` is the command that runs it.
- **`api/src/worktrail/client.ts`** is the HTTP client for Worktrail's `/v1/events`, `/v1/stream` and `/v1/agents`.
- **The GraphQL API is read-only.** Every request runs as the `anonymous` database role and default mutations are disabled.
- **`client/src/lib/office.ts`** turns database rows into typed agents, desks and decisions, and holds the time-based rules (working, idle, away; how urgent a block is).
- **`client/src/Office.tsx`** decides who is on the floor and what every label says. **`client/src/game/scenes/main.ts`** only draws and animates what it is given.

## Where state lives

| Table | Meaning |
| --- | --- |
| `players` | One row per agent, `provider_id = worktrail:<workspace>:<agent id>`. `meta` holds name, status, block, counts and desk items. `position` is the tile, facing and sitting or standing |
| `markers` (`type = 'desk'`) | The desks and their chair tiles |
| `player_markers` | Which agent has which desk |
| `markers` (`type = 'wall'`) | The decisions wall, in `props.decisions` |

Database triggers publish `player_updated` and `marker_updated`, which the client follows through PostGraphile's `listen` subscription.

## Changing things

- **A new rule for an event:** change `office.ts` and add a test. If the client needs new data, add it to `meta` in `bridge.ts` and read it in `client/src/lib/office.ts`.
- **Text from Worktrail is untrusted.** Render it as text, never as HTML, and never act on it.
- **Redaction:** anything the office copies from an event must be dropped when that event is redacted. Keep the source event ID alongside copied text, as `Status.eventId` does.
- **React and the scene** talk only through `EventBus`: `set-agents`, `set-desks` and `focus-agent` go in, `scene-ready` and `agent-clicked` come out.
- **Schema changes** need a new file in `db/migrations`, then `pnpm codegen`.
