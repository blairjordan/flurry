import { postgraphile, makePluginHook } from "postgraphile"
import { default as PgPubsub } from "@graphile/pg-pubsub"
import ConnectionFilterPlugin from "postgraphile-plugin-connection-filter"
import { Pool } from "pg"

const pluginHook = makePluginHook([PgPubsub])

// Browsers only read the office. Every request runs as the anonymous role and
// the schema exposes no mutations; the Worktrail bridge is the only writer.
export const postgraphileService = ({
  graphqlRoute,
  connectionString,
}: {
  graphqlRoute: string
  connectionString: string
}) => {
  const pool = new Pool({ connectionString })

  return postgraphile(pool, "public", {
    pgSettings: { role: "anonymous" },
    ownerConnectionString: connectionString,
    graphqlRoute,
    pluginHook,
    subscriptions: true,
    simpleSubscriptions: true,
    watchPg: true,
    dynamicJson: true,
    setofFunctionsContainNulls: false,
    ignoreRBAC: false,
    disableDefaultMutations: true,
    showErrorStack: "json",
    extendedErrors: ["hint", "detail", "errcode"],
    appendPlugins: [
      require("@graphile-contrib/pg-simplify-inflector"),
      ConnectionFilterPlugin,
    ],
    exportGqlSchemaPath: "schema.graphql",
    enableQueryBatching: true,
    legacyRelations: "omit",
  })
}
