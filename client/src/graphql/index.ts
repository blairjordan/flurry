import getOffice from "./queries/getOffice.graphql"
import markerUpdates from "./subscriptions/markerUpdates.graphql"
import playerUpdates from "./subscriptions/playerUpdates.graphql"

export const queries = { getOffice }

export const subscriptions = { playerUpdates, markerUpdates }
