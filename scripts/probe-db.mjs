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

if (!match) {
  console.log(JSON.stringify({ ok: false, error: "DATABASE_URL not found" }))
  process.exit(1)
}

const client = new pg.Client({
  connectionString: match[1],
  connectionTimeoutMillis: 15000,
})

const start = Date.now()

try {
  await client.connect()

  const db = await client.query(
    "SELECT current_database() AS db, current_user AS usr"
  )
  const tables = await client.query(
    "SELECT count(*)::int AS n FROM information_schema.tables WHERE table_schema = 'public'"
  )
  const migTable = await client.query(
    "SELECT count(*)::int AS n FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'mikro_orm_migrations'"
  )

  let applied = 0
  let latestMigration = null

  if (migTable.rows[0].n > 0) {
    const migRows = await client.query(
      "SELECT count(*)::int AS n FROM mikro_orm_migrations"
    )
    applied = migRows.rows[0].n

    const latest = await client.query(
      "SELECT name, executed_at FROM mikro_orm_migrations ORDER BY executed_at DESC NULLS LAST LIMIT 1"
    )
    latestMigration = latest.rows[0] ?? null
  }

  const locks = await client.query(`
    SELECT count(*)::int AS n
    FROM pg_locks l
    JOIN pg_stat_activity a ON l.pid = a.pid
    WHERE a.datname = current_database()
      AND a.state != 'idle'
      AND a.query ILIKE '%migration%'
  `)

  console.log(
    JSON.stringify(
      {
        ok: true,
        ms: Date.now() - start,
        db: db.rows[0].db,
        user: db.rows[0].usr,
        publicTables: tables.rows[0].n,
        migrationTableExists: migTable.rows[0].n > 0,
        appliedMigrations: applied,
        latestMigration,
        activeMigrationLocks: locks.rows[0].n,
      },
      null,
      2
    )
  )
} catch (e) {
  console.log(
    JSON.stringify({ ok: false, error: e.message, ms: Date.now() - start })
  )
  process.exit(1)
} finally {
  await client.end().catch(() => {})
}
