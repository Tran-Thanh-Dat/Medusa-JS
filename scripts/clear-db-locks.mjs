import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"
import { createRequire } from "module"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const require = createRequire(
  path.join(__dirname, "../apps/storefront/package.json")
)
const pg = require("pg")

const envPath = path.join(__dirname, "../apps/backend/.env")
const env = fs.readFileSync(envPath, "utf8").replace(/^\uFEFF/, "")
const match = env.match(/^DATABASE_URL=(.+)$/m)

const client = new pg.Client({ connectionString: match[1] })

await client.connect()

const { rows } = await client.query(`
  SELECT pid, state, left(query, 80) AS query, now() - query_start AS duration
  FROM pg_stat_activity
  WHERE datname = current_database()
    AND pid <> pg_backend_pid()
    AND (state != 'idle' OR query ILIKE '%migration%' OR query ILIKE '%mikro_orm%')
  ORDER BY query_start NULLS LAST
`)

console.log(`Found ${rows.length} active backend(s):`)
for (const row of rows) {
  console.log(`  pid=${row.pid} state=${row.state} duration=${row.duration} query=${row.query}`)
  await client.query("SELECT pg_terminate_backend($1)", [row.pid])
  console.log(`  -> terminated pid=${row.pid}`)
}

await client.end()
console.log("Done.")
