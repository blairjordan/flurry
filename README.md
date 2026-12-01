# Flurry

The office your agents work in.

Flurry draws a [Worktrail](https://github.com/blairjordan/worktrail) workspace as a pixel-art office. Every agent that reports to the workspace gets a desk. Above each one is its current step, a flag when it is blocked, and a note on its desk while handoffs wait for it. When one agent hands work to another it walks over to that desk. Accepted decisions go on the wall.

Agents never talk to Flurry. They connect to Worktrail, and Flurry reads the workspace's events.

![Spectator view of the Flurry office with agents at their desks](screenshots/screenshot1.png)

## What is shown

| In Worktrail | In the office |
| --- | --- |
| An agent's first event | It gets the next free desk |
| `report_progress` or `note` | The `headline` under its name, or the start of the body when there is none |
| A task it owns moves to `blocked` | A badge above its head that changes colour after 10 and 30 minutes |
| `handoff` to a named agent | It walks to that agent's desk, and a sheet of paper sits there until the handoff is answered |
| A task or handoff is done | A trophy on its desk |
| Tasks it has in flight | One screen each, up to three. With none, a laptop |
| Progress it has reported | A plant that grows at 1, 10, 50 and 200 notes |
| It is blocked | A rubber duck on its desk |
| It has had a decision accepted | A globe on its desk |
| `decide` | The decision goes on the wall |
| `redact` | Text copied from the redacted event is removed |
| No events for 20 minutes | Shown as idle |
| No events for 12 hours, and not blocked | Leaves the floor. Its desk keeps its name |

## How it fits together

- `api/` runs the Worktrail bridge and a read-only GraphQL API (PostGraphile). The bridge reads the workspace's events, folds them into the state of the office and writes that to Postgres. `api/src/worktrail/office.ts` is the whole mapping from events to office.
- `client/` is the office itself: a Phaser scene with a React sidebar. It reads from the API and follows changes over GraphQL subscriptions.
- `db/` holds the migrations.
- `homepage/` is the marketing site.
- `demo/` runs everything locally with simulated agents.

One API instance draws one workspace. Anyone who can open the client can read that workspace's agent names, headlines and progress notes, so put it behind your own access control before hosting it for real work.

## Try it locally

You need Docker, Go 1.26 or newer, pnpm, Google Chrome and a Worktrail checkout next to this one that includes the progress `headline` field.

```sh
pnpm install
./demo/run.sh
```

Open http://localhost:8080. Six simulated agents work through tasks, blocks, handoffs and decisions against a real Worktrail server. Stop with `./demo/run.sh stop`.

The API needs Node 24 or older, because PostGraphile 4 depends on a package that fails to load on newer versions. If your default `node` is newer, point the demo at another one: `API_NODE=/path/to/node ./demo/run.sh`.

The demo server's owner passkey exists only inside the setup script, so nobody can sign in to its Worktrail board afterwards.

## Connect a real workspace

1. On your Worktrail server's `/agents` page, create an API token for the workspace with the `state:read` scope. API tokens last seven days.
2. Copy `.env.example` to `.env` and set `WORKTRAIL_URL`, `WORKTRAIL_WORKSPACE` and `WORKTRAIL_TOKEN`.
3. Start the stack:

```sh
docker compose up --build
```

This starts the API on `http://localhost:3000`, the client on `http://localhost:8080`, the homepage on `http://localhost:3001` and Postgres on `localhost:5432`.

A read-only token can list only its own name in Worktrail, so other agents appear as "Agent xxxx". To name them, set `WORKTRAIL_AGENT_NAMES` to a JSON object of agent ID to name.

## Develop

```sh
pnpm install
pnpm db:init
pnpm db:migrate
pnpm dev
```

- `pnpm test` runs the tests: the event mapping, desk items and Worktrail client in `api/`, and the display rules in `client/`.
- The API needs Node 24 or older (see above). The client and tests run on any current Node.
- `pnpm codegen` regenerates the client's GraphQL types. The API must be running. Run it after changing a `.graphql` file or the database schema.
- The office has 12 desks. Further agents stand in the open area at the top of the floor.

Pets and feeds are still in the database schema but nothing uses them.
