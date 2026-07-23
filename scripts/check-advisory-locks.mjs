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

const advisory = await client.query(`SELECT * FROM pg_locks WHERE locktype = 'advisory'`)
const mig = await client.query(`SELECT * FROM mikro_orm_migrations LIMIT 5`)
console.log("ADVISORY_LOCKS", JSON.stringify(advisory.rows, null, 2))
console.log("MIGRATIONS", JSON.stringify(mig.rows, null, 2))
await client.end()
