import path from "node:path"

// Where the bridge keeps its Worktrail sign-in.
export const credentialsFile = () =>
  path.resolve(process.env.WORKTRAIL_CREDENTIALS || ".flurry/worktrail.json")
