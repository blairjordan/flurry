import { GridEngine } from "grid-engine"
import { Game } from "phaser"
import { GameScene } from "./scenes/main"

const StartGame = (parent: string) =>
  new Game({
    title: "Flurry",
    type: Phaser.AUTO,
    parent,
    backgroundColor: "#111827",
    render: { antialias: false },
    dom: { createContainer: true },
    scene: new GameScene(),
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: 800,
      height: 600,
    },
    plugins: {
      scene: [{ key: "gridEngine", plugin: GridEngine, mapping: "gridEngine" }],
    },
    fps: { target: 60, forceSetTimeOut: true },
  })

export default StartGame
