import { ApolloClient, HttpLink, InMemoryCache, split } from "@apollo/client"
import { WebSocketLink } from "@apollo/client/link/ws"
import { getMainDefinition } from "@apollo/client/utilities"

// The API is served on the page's own origin, by nginx in production and by
// Vite's proxy in development, so the office works on whatever address it is
// opened from.
const httpLink = new HttpLink({
  uri: "/graphql",
})

const wsLink = new WebSocketLink({
  uri: `${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/graphql`,
  options: {
    reconnect: true,
    lazy: true,
  },
})

const client = new ApolloClient({
  link: split(
    ({ query }) => {
      const definition = getMainDefinition(query)
      return (
        definition.kind === "OperationDefinition" &&
        definition.operation === "subscription"
      )
    },
    wsLink,
    httpLink,
  ),
  cache: new InMemoryCache(),
})

export default client
