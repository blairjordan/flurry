import { useEffect, useLayoutEffect, useState } from "react"
import { EventBus } from "./EventBus"
import StartGame from "./main"
import { SceneAgent, SceneDesk } from "./scenes/main"

interface Props {
  agents: SceneAgent[]
  desks: SceneDesk[]
  selectedId: string | null
  onSelect: (id: string) => void
  className?: string
}

const CONTAINER_ID = "game-container"

// Hosts the Phaser scene and keeps it in step with what React wants drawn.
export const PhaserGame = ({
  agents,
  desks,
  selectedId,
  onSelect,
  className,
}: Props) => {
  const [sceneReady, setSceneReady] = useState(false)

  useLayoutEffect(() => {
    const ready = () => setSceneReady(true)
    EventBus.on("scene-ready", ready)
    const game = StartGame(CONTAINER_ID)
    return () => {
      EventBus.off("scene-ready", ready)
      setSceneReady(false)
      game.destroy(true)
    }
  }, [])

  useEffect(() => {
    EventBus.on("agent-clicked", onSelect)
    return () => {
      EventBus.off("agent-clicked", onSelect)
    }
  }, [onSelect])

  useEffect(() => {
    if (sceneReady) {
      EventBus.emit("set-desks", desks)
    }
  }, [desks, sceneReady])

  useEffect(() => {
    if (sceneReady) {
      EventBus.emit("set-agents", agents)
    }
  }, [agents, sceneReady])

  useEffect(() => {
    if (sceneReady) {
      EventBus.emit("focus-agent", selectedId)
    }
  }, [selectedId, sceneReady])

  return <div id={CONTAINER_ID} className={className} />
}
