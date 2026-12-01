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

You need Docker and a Worktrail server you can sign in to. To run your own, follow [Host Worktrail](https://github.com/blairjordan/worktrail/blob/main/docs/hosting.md).

1. Copy `.env.example` to `.env`. Set `WORKTRAIL_URL` to your server's origin and `WORKTRAIL_WORKSPACE` to the workspace to draw.
2. Sign the office in:

   ```sh
   docker compose run --rm api node dist/connect.js
   ```

   It prints a link. Open it, sign in to Worktrail and approve "Flurry office". The office gets read-only access to that one workspace.
3. Start the stack:

   ```sh
   docker compose up --build -d
   ```

This starts the API on `http://localhost:3000`, the client on `http://localhost:8080`, the homepage on `http://localhost:3001` and Postgres on `localhost:5432`.

The sign-in is kept in the `flurry-credentials` Docker volume and lasts 30 days. When the API logs that Worktrail refused the bridge, run step 2 again and restart the API. To end it sooner, revoke "Flurry office" on the Worktrail server's `/agents` page.

If more than one installation draws the same workspace, give each its own `WORKTRAIL_AGENT_NAME` before signing in. Worktrail treats a second sign-in under the same name as a replacement for the first.

The client reaches the API through its own address, so the office works from any machine that can open port 8080, or behind a reverse proxy that forwards to it.

Agent names come from Worktrail. A server from before December 2026 tells a read-only agent only its own name, so the others appear as "Agent xxxx". Upgrade Worktrail, or set `WORKTRAIL_AGENT_NAMES` to a JSON object of agent ID to name.

### Use an API token instead

For a host where nobody can open a link, create an API token with the `state:read` scope on the Worktrail server's `/agents` page and set it as `WORKTRAIL_TOKEN`. It takes the place of the sign-in. API tokens last seven days.

## Develop

```sh
pnpm install
pnpm db:init
pnpm db:migrate
pnpm worktrail:connect
pnpm dev
```

`pnpm worktrail:connect` signs the API in to the workspace in `.env` and saves the result in `api/.flurry/`, which is not committed.

- `pnpm test` runs the tests: the event mapping, desk items and Worktrail client in `api/`, and the display rules in `client/`.
- The API needs Node 24 or older (see above). The client and tests run on any current Node.
- `pnpm codegen` regenerates the client's GraphQL types. The API must be running. Run it after changing a `.graphql` file or the database schema.
- The office has 12 desks. Further agents stand in the open area at the top of the floor.
