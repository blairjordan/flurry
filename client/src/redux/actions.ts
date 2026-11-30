import { createAction } from "@reduxjs/toolkit"
import { queries, subscriptions } from "../graphql"
import client from "../lib/apollo-client"
import {
  Agent,
  Decision,
  Desk,
  MarkerRow,
  toAgent,
  toDecisions,
  toDesk,
} from "../lib/office"
import {
  GetOfficeQuery,
  MarkerUpdatesSubscription,
  PlayerUpdatesSubscription,
} from "../types/generated"
import { AppDispatch } from "./store"

export const upsertAgent = createAction<Agent>("office/upsertAgent")
export const upsertDesk = createAction<Desk>("office/upsertDesk")
export const setDecisions = createAction<Decision[]>("office/setDecisions")

const BRIDGE_ROWS = "worktrail:"

const receiveMarker = (dispatch: AppDispatch, row: MarkerRow) => {
  const desk = toDesk(row)
  if (desk) {
    dispatch(upsertDesk(desk))
  }
  const decisions = toDecisions(row)
  if (decisions) {
    dispatch(setDecisions(decisions))
  }
}

const receiveAgent = (
  dispatch: AppDispatch,
  row: Parameters<typeof toAgent>[0],
) => {
  const agent = toAgent(row)
  if (agent) {
    dispatch(upsertAgent(agent))
  }
}

// Subscribes first, then loads, so nothing written in between is missed.
// Resolves to a function that stops watching.
export const watchOffice =
  () =>
  async (dispatch: AppDispatch): Promise<() => void> => {
    const players = client
      .subscribe<PlayerUpdatesSubscription>({
        query: subscriptions.playerUpdates,
      })
      .subscribe({
        next({ data }) {
          const row = data?.listen.relatedNode
          if (
            row?.__typename === "Player" &&
            row.providerId?.startsWith(BRIDGE_ROWS)
          ) {
            receiveAgent(dispatch, row)
          }
        },
        error: (error) => console.error("Agent updates stopped", error),
      })

    const markers = client
      .subscribe<MarkerUpdatesSubscription>({
        query: subscriptions.markerUpdates,
      })
      .subscribe({
        next({ data }) {
          const row = data?.listen.relatedNode
          if (row?.__typename === "Marker") {
            receiveMarker(dispatch, row)
          }
        },
        error: (error) => console.error("Desk updates stopped", error),
      })

    const { data } = await client.query<GetOfficeQuery>({
      query: queries.getOffice,
      fetchPolicy: "network-only",
    })
    data.players?.nodes.forEach((row) => receiveAgent(dispatch, row))
    data.markers?.nodes.forEach((row) => receiveMarker(dispatch, row))

    return () => {
      players.unsubscribe()
      markers.unsubscribe()
    }
  }
