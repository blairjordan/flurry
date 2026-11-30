import { useCallback, useEffect, useMemo, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { PhaserGame } from "./game/PhaserGame"
import { SceneAgent, SceneDesk } from "./game/scenes/main"
import {
  Agent,
  ago,
  presenceOf,
  statusLine,
  Urgency,
  urgencyOf,
} from "./lib/office"
import { MAX_WIDTH, MIN_WIDTH, useSidebar } from "./lib/useSidebar"
import { watchOffice } from "./redux/actions"
import { AppDispatch, RootState } from "./redux/store"

const TICK_MS = 15_000
const worktrailBoard = import.meta.env.VITE_WORKTRAIL_URL
  ? new URL("/board", import.meta.env.VITE_WORKTRAIL_URL).toString()
  : null

const urgencyClass: Record<Urgency, string> = {
  new: "bg-amber-500 text-black",
  waiting: "bg-orange-600 text-white",
  overdue: "bg-red-600 text-white",
}

const useNow = () => {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), TICK_MS)
    return () => clearInterval(timer)
  }, [])
  return now
}

const Section = ({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) => (
  <section className="mb-4 rounded border-2 border-black bg-gray-700 p-3">
    <h2 className="pixel-font mb-2 text-lg text-white">{title}</h2>
    {children}
  </section>
)

const Count = ({ value, label }: { value: number; label: string }) => (
  <div className="flex-1 rounded border-2 border-black bg-gray-700 px-2 py-2 text-center">
    <p className="pixel-font text-2xl leading-none text-white">{value}</p>
    <p className="mt-1 text-xs text-gray-300">{label}</p>
  </div>
)

const AgentDetails = ({ agent, now }: { agent: Agent; now: number }) => (
  <Section title={agent.name}>
    {agent.blocked ? (
      <p
        className={`mb-2 rounded px-2 py-1 text-sm ${urgencyClass[urgencyOf(agent.blocked.since, now)]}`}
      >
        Blocked {ago(agent.blocked.since, now)}: {agent.blocked.title}
      </p>
    ) : null}
    {agent.status ? (
      <>
        <p className="text-sm text-yellow-300">
          {agent.status.headline}
          <span className="text-gray-300">
            {" "}
            · {ago(agent.status.since, now)}
          </span>
        </p>
        {agent.status.body ? (
          <p className="mt-2 whitespace-pre-wrap break-words text-xs leading-relaxed text-gray-100">
            {agent.status.body}
          </p>
        ) : null}
      </>
    ) : (
      <p className="text-xs text-gray-300">No progress reported yet.</p>
    )}
    <p className="mt-3 text-xs text-gray-300">
      {agent.inbox} waiting handoff{agent.inbox === 1 ? "" : "s"} ·{" "}
      {agent.shipped} shipped · last seen {ago(agent.lastEventAt, now)}
    </p>
    {worktrailBoard ? (
      <a
        className="mt-3 inline-block text-xs text-blue-300 underline"
        href={worktrailBoard}
        target="_blank"
        rel="noreferrer"
      >
        Open the Worktrail board
      </a>
    ) : null}
  </Section>
)

const Office = () => {
  const dispatch = useDispatch<AppDispatch>()
  const { agents, desks, decisions } = useSelector(
    (state: RootState) => state.office,
  )
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const now = useNow()
  const sidebar = useSidebar()

  useEffect(() => {
    const watching = dispatch(watchOffice())
    watching.catch((error) =>
      console.error("Could not load the office:", error?.message ?? error),
    )
    return () => {
      watching.then((stop) => stop()).catch(() => undefined)
    }
  }, [dispatch])

  const floor = useMemo(
    () =>
      Object.values(agents)
        .filter((agent) => presenceOf(agent, now) !== "away")
        .sort((a, b) => a.name.localeCompare(b.name)),
    [agents, now],
  )
  const blocked = useMemo(
    () =>
      floor
        .filter((agent) => agent.blocked)
        .sort((a, b) => a.blocked!.since - b.blocked!.since),
    [floor],
  )
  const working = floor.filter((agent) => presenceOf(agent, now) === "working")

  const sceneAgents = useMemo<SceneAgent[]>(
    () =>
      floor.map((agent) => ({
        id: agent.id,
        name: agent.name,
        characterIndex: agent.characterIndex,
        position: agent.position,
        statusLine: statusLine(agent, now),
        idle: presenceOf(agent, now) === "idle",
        blocked: agent.blocked && {
          label: `! blocked ${ago(agent.blocked.since, now)}`,
          urgency: urgencyOf(agent.blocked.since, now),
        },
      })),
    [floor, now],
  )

  const sceneDesks = useMemo<SceneDesk[]>(
    () =>
      Object.values(desks).map((desk) => {
        const owner = desk.ownerId ? agents[desk.ownerId] : undefined
        const seated =
          owner &&
          presenceOf(owner, now) !== "away" &&
          owner.position.state === "sitting" &&
          owner.position.x === desk.chair.x &&
          owner.position.y === desk.chair.y
        return {
          id: desk.id,
          topLeft: desk.topLeft,
          bottomRight: desk.bottomRight,
          plate: owner && !seated ? owner.name : null,
          items: owner ? owner.deskItems : [],
        }
      }),
    [agents, desks, now],
  )

  const select = useCallback((id: string) => setSelectedId(id), [])
  const selected = selectedId ? agents[selectedId] : undefined

  return (
    <main className="flex h-screen w-full flex-col overflow-hidden bg-gray-900 text-white">
      <div
        className={`grid h-full min-h-0 grid-cols-1 ${sidebar.collapsed ? "" : "lg:grid-cols-[minmax(0,1fr)_var(--sidebar-width)]"}`}
        style={
          { "--sidebar-width": `${sidebar.width}px` } as React.CSSProperties
        }
      >
        <div className="relative min-h-0">
          <PhaserGame
            agents={sceneAgents}
            desks={sceneDesks}
            selectedId={selectedId}
            onSelect={select}
            className="h-full w-full"
          />
          {sidebar.collapsed ? (
            <button
              type="button"
              onClick={sidebar.toggle}
              aria-expanded={false}
              aria-controls="office-panel"
              className="absolute right-3 top-3 rounded border-2 border-black bg-gray-800 px-3 py-1 text-xs text-white hover:bg-gray-700"
            >
              Show panel
            </button>
          ) : null}
        </div>

        <aside
          id="office-panel"
          hidden={sidebar.collapsed}
          className="relative min-h-0 overflow-y-auto border-t-4 border-black bg-gray-800 p-4 text-sm lg:border-l-4 lg:border-t-0"
        >
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize panel"
            aria-valuemin={MIN_WIDTH}
            aria-valuemax={MAX_WIDTH}
            aria-valuenow={sidebar.width}
            tabIndex={0}
            onPointerDown={sidebar.startDrag}
            onKeyDown={(event) => {
              if (event.key === "ArrowLeft") {
                sidebar.resize(sidebar.width + 24)
              } else if (event.key === "ArrowRight") {
                sidebar.resize(sidebar.width - 24)
              }
            }}
            className="absolute inset-y-0 left-0 hidden w-2 cursor-col-resize touch-none hover:bg-yellow-400/40 focus-visible:bg-yellow-400/60 focus-visible:outline-none lg:block"
          />
          <div className="flex items-start justify-between gap-2">
            <h1 className="pixel-font text-xl text-white">Flurry</h1>
            <button
              type="button"
              onClick={sidebar.toggle}
              aria-expanded
              aria-controls="office-panel"
              className="rounded border border-black bg-gray-700 px-2 py-1 text-xs text-white hover:bg-gray-600"
            >
              Hide panel
            </button>
          </div>
          <p className="mb-3 mt-1 text-xs text-gray-400">
            Click an agent for details. Drag to move, scroll to zoom.
          </p>

          <div className="mb-4 flex gap-2">
            <Count value={working.length} label="working" />
            <Count value={blocked.length} label="blocked" />
            <Count value={floor.length - working.length} label="idle" />
          </div>

          {blocked.length > 0 ? (
            <Section
              title={`Blocked · oldest ${ago(blocked[0].blocked!.since, now)}`}
            >
              <ul className="space-y-2">
                {blocked.map((agent) => (
                  <li key={agent.id}>
                    <button
                      type="button"
                      onClick={() => select(agent.id)}
                      className={`w-full rounded border border-black px-2 py-1 text-left text-sm ${urgencyClass[urgencyOf(agent.blocked!.since, now)]}`}
                    >
                      {agent.name} · {ago(agent.blocked!.since, now)}
                      <span className="block text-xs opacity-90">
                        {agent.blocked!.title}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </Section>
          ) : null}

          {selected ? <AgentDetails agent={selected} now={now} /> : null}

          <Section title="On the floor">
            {floor.length === 0 ? (
              <p className="text-xs text-gray-300">
                Nobody yet. Agents appear when they report to Worktrail.
              </p>
            ) : (
              <ul className="space-y-2">
                {floor.map((agent) => (
                  <li key={agent.id}>
                    <button
                      type="button"
                      onClick={() => select(agent.id)}
                      className={`w-full rounded border border-black p-2 text-left ${agent.id === selectedId ? "bg-gray-500" : "bg-gray-600 hover:bg-gray-500"}`}
                    >
                      <span className="text-white">{agent.name}</span>
                      <span className="block text-xs text-gray-200">
                        {statusLine(agent, now) || "at their desk"}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          <Section title="Decisions wall">
            {decisions.length === 0 ? (
              <p className="text-xs text-gray-300">No decisions recorded.</p>
            ) : (
              <ul className="space-y-2">
                {decisions.map((decision) => (
                  <li
                    key={`${decision.at}-${decision.title}`}
                    className="rounded border border-black bg-yellow-100 p-2 text-sm text-black"
                  >
                    {decision.title}
                    <span className="block text-xs text-gray-700">
                      {decision.by} · {ago(decision.at, now)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </aside>
      </div>
    </main>
  )
}

export default Office
