#!/usr/bin/env bash
# Runs the whole thing on this machine: a throwaway Worktrail server, the
# Flurry database, API and client, and six simulated agents.
#
#   ./demo/run.sh            start everything, then open http://localhost:8080
#   ./demo/run.sh stop       stop everything
#
# Needs Docker, Go 1.26+, pnpm, Google Chrome and a Worktrail checkout that has
# the progress `headline` field (WORKTRAIL_REPO, default ../worktrail).
# The API must run on Node 24 or older: PostGraphile 4 depends on a package
# that fails to load on newer versions. Set API_NODE to such a node binary if
# your default is newer.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DATA="$ROOT/demo/.data"
WORKTRAIL_REPO="${WORKTRAIL_REPO:-$ROOT/../worktrail}"
API_NODE="${API_NODE:-node}"
DB_CONTAINER=flurry-demo-db
DATABASE_URL='postgres://flurryuser:flurrypassword@localhost:5433/flurrydb?sslmode=disable'
WORKTRAIL_URL=http://localhost:8472

stop() {
  if [[ -d "$DATA" ]]; then
    for pidfile in "$DATA"/*.pid; do
      [[ -e "$pidfile" ]] || continue
      kill "$(cat "$pidfile")" 2>/dev/null || true
      rm -f "$pidfile"
    done
  fi
  docker rm -f "$DB_CONTAINER" >/dev/null 2>&1 || true
}

start() { # name, working directory, command...
  local name="$1" dir="$2"
  shift 2
  # A session of its own, so the service outlives this script and its terminal.
  (cd "$dir" && exec setsid "$@" >"$DATA/$name.log" 2>&1 </dev/null) &
  echo $! >"$DATA/$name.pid"
}

wait_for() { # url
  for _ in $(seq 1 60); do
    curl -fsS -o /dev/null "$1" 2>/dev/null && return 0
    sleep 1
  done
  echo "Timed out waiting for $1" >&2
  exit 1
}

if [[ "${1:-}" == "stop" ]]; then
  stop
  exit 0
fi

stop
# A fresh Worktrail server each run: its owner passkey cannot be reused.
rm -rf "$DATA"
mkdir -p "$DATA"

echo "Building Worktrail from $WORKTRAIL_REPO"
(cd "$WORKTRAIL_REPO" && go build -mod=readonly -trimpath -o bin/worktrail ./cmd/worktrail)

echo "Starting the Flurry database"
docker run -d --name "$DB_CONTAINER" -p 127.0.0.1:5433:5432 \
  -e POSTGRES_USER=flurryuser -e POSTGRES_PASSWORD=flurrypassword -e POSTGRES_DB=flurrydb \
  postgis/postgis:latest >/dev/null
# Over TCP: the image's setup phase answers on its socket before the real
# server is up.
until docker exec "$DB_CONTAINER" psql -h 127.0.0.1 -U flurryuser -d flurrydb -c 'select 1' >/dev/null 2>&1; do sleep 1; done
(cd "$ROOT/db" && DATABASE_URL="$DATABASE_URL" DBMATE_MIGRATIONS_DIR=./migrations \
  DBMATE_NO_DUMP_SCHEMA=true pnpm exec dbmate up >/dev/null)

echo "Starting Worktrail and creating demo tokens"
start worktrail "$DATA" "$WORKTRAIL_REPO/bin/worktrail" serve --data "$DATA/worktrail"
wait_for "$WORKTRAIL_URL/healthz"
SETUP_URL="$(grep -o "$WORKTRAIL_URL/setup#[A-Za-z0-9_-]*" "$DATA/worktrail.log")"
(cd "$ROOT/demo" && npm install --no-audit --no-fund >/dev/null && node bootstrap.mjs "$SETUP_URL" "$DATA/tokens.json")

echo "Starting the Flurry API"
(cd "$ROOT/api" && pnpm exec tsc && cp src/graphiql.html dist/)
export DATABASE_URL WORKTRAIL_URL WORKTRAIL_WORKSPACE=personal PORT=3000
WORKTRAIL_TOKEN="$(node -e 'console.log(JSON.parse(require("fs").readFileSync(process.argv[1])).bridge)' "$DATA/tokens.json")"
WORKTRAIL_AGENT_NAMES="$(cd "$ROOT/demo" && node agents.mjs --names)"
export WORKTRAIL_TOKEN WORKTRAIL_AGENT_NAMES
start api "$ROOT/api" "$API_NODE" dist/index.js
wait_for http://localhost:3000/healthz

echo "Starting the Flurry client and the simulated agents"
VITE_HTTP_LINK=http://localhost:3000/graphql VITE_WS_LINK=ws://localhost:3000/graphql \
  VITE_WORKTRAIL_URL="$WORKTRAIL_URL" \
  start client "$ROOT/client" pnpm exec vite --config vite/config.dev.mjs --strictPort
start agents "$ROOT/demo" node agents.mjs
wait_for http://localhost:8080/

echo
echo "The office is at http://localhost:8080"
echo "Logs are in $DATA. Stop with: ./demo/run.sh stop"
