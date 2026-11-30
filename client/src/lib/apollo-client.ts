import { ApolloClient, HttpLink, InMemoryCache, split } from "@apollo/client"
import { WebSocketLink } from "@apollo/client/link/ws"
import { getMainDefinition } from "@apollo/client/utilities"

const httpLink = new HttpLink({
  uri: import.meta.env.VITE_HTTP_LINK,
})

const wsLink = new WebSocketLink({
  uri: import.meta.env.VITE_WS_LINK,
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
