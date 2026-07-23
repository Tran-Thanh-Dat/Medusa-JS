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

const all = await client.query(`
  SELECT pid, state, wait_event_type, wait_event, left(query, 100) AS query
  FROM pg_stat_activity
  WHERE datname = current_database() AND pid <> pg_backend_pid()
`)
console.log("ALL CONNECTIONS:", JSON.stringify(all.rows, null, 2))

const locks = await client.query(`
  SELECT l.locktype, l.mode, l.granted, l.pid, a.state, left(a.query, 80) AS query
  FROM pg_locks l
  LEFT JOIN pg_stat_activity a ON l.pid = a.pid
  WHERE a.datname = current_database()
`)
console.log("LOCKS:", locks.rows.length)

for (const row of all.rows) {
  await client.query("SELECT pg_terminate_backend($1)", [row.pid])
  console.log("terminated", row.pid, row.state)
}

await client.end()
