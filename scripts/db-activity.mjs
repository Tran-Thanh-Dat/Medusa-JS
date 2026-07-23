import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"
import { createRequire } from "module"

const require = createRequire(
  path.join(path.dirname(fileURLToPath(import.meta.url)), "../apps/storefront/package.json")
)
const pg = require("pg")
const env = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "../apps/backend/.env"), "utf8").replace(/^\uFEFF/, "")
const client = new pg.Client({ connectionString: env.match(/^DATABASE_URL=(.+)$/m)[1] })
await client.connect()

const activity = await client.query(`
  SELECT pid, state, wait_event_type, wait_event,
         now() - query_start AS query_duration,
         left(query, 200) AS query
  FROM pg_stat_activity
  WHERE datname = current_database()
  ORDER BY query_start NULLS LAST
`)

console.log(JSON.stringify(activity.rows, null, 2))
await client.end()
