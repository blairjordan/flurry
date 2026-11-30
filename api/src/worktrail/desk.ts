import type { Agent } from "./office"

// A desk surface is seven tiles across and two deep. Items are indexes into
// the item sheet; tall items are a top tile over a bottom tile.
const DESK_WIDTH = 7
type Item = [top: number, bottom: number]
const ITEM = {
  monitorLeft: [6, 0],
  monitorCentre: [7, 0],
  monitorRight: [8, 0],
  keyboard: [0, 46],
  laptop: [12, 32],
  paper: [64, 84],
  sprout: [0, 85],
  bush: [67, 87],
  tree: [66, 86],
  bonsai: [68, 88],
  duck: [0, 122],
  globe: [126, 146],
  trophy: [123, 143],
} satisfies Record<string, Item>

// Everything on a desk says something true about its owner, so two desks
// only look alike when the agents behind them are in the same position.
export const deskItems = (agent: Agent): number[] => {
  const columns = new Array<Item | undefined>(DESK_WIDTH)

  // Column 0: a sheet of paper while handoffs wait unread.
  if (agent.inbox > 0) {
    columns[0] = ITEM.paper
  }
  // Column 1: a plant that grows with the progress the agent has reported.
  columns[1] =
    agent.notes >= 200
      ? ITEM.bonsai
      : agent.notes >= 50
        ? ITEM.tree
        : agent.notes >= 10
          ? ITEM.bush
          : agent.notes >= 1
            ? ITEM.sprout
            : undefined
  // Columns 2 to 4: one screen per task in flight, up to three. With none,
  // just a laptop.
  if (agent.inFlight === 0) {
    columns[3] = ITEM.laptop
  } else {
    columns[3] = [ITEM.monitorCentre[0], ITEM.keyboard[1]]
    if (agent.inFlight >= 2) {
      columns[2] = ITEM.monitorLeft
    }
    if (agent.inFlight >= 3) {
      columns[4] = ITEM.monitorRight
    }
  }
  // Column 5: a rubber duck while blocked, otherwise a globe once the agent
  // has had a decision accepted.
  if (agent.blocked) {
    columns[5] = ITEM.duck
  } else if (agent.decisions > 0) {
    columns[5] = ITEM.globe
  }
  // Column 6: a trophy once work has shipped.
  if (agent.shipped > 0) {
    columns[6] = ITEM.trophy
  }

  return [0, 1].flatMap((row) =>
    Array.from({ length: DESK_WIDTH }, (_, column) => columns[column]?.[row] ?? 0),
  )
}
