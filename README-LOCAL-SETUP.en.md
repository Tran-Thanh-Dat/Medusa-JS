# Local Setup — Medusa DTC Starter (Vietnam POC)

Guide for running Medusa Backend, Admin, and Next.js Storefront locally with an **external PostgreSQL server**.

## 1. Prerequisites

| Tool | Version | Check |
|------|---------|-------|
| Node.js | >= 20 | `node --version` |
| pnpm | 10.x | `npx pnpm@10.11.1 --version` |
| Git | any | `git --version` |
| PostgreSQL | 15+ (external server) | Network access to host:port |

## 2. Clone source

```bash
git clone https://github.com/medusajs/dtc-starter.git
cd dtc-starter
git checkout feature/medusa-demo   # or your dev branch
```

## 3. Install dependencies

```bash
npx pnpm@10.11.1 install
```

Do **not** use `npm install`.

## 4. Backend environment

### Option A: PowerShell script (recommended)

Set PostgreSQL variables (do not commit these):

```powershell
$env:POSTGRES_HOST = "your-db-host"
$env:POSTGRES_PORT = "5432"
$env:POSTGRES_DATABASE = "MEDUSA-JS-DTC-STARTER"
$env:POSTGRES_USERNAME = "your-user"
$env:POSTGRES_PASSWORD = "your-password"

.\scripts\setup-backend-env.ps1
```

### Option B: Manual

```bash
cp apps/backend/.env.example apps/backend/.env
# Edit apps/backend/.env — see apps/backend/.env.example
```

**URL-encode** passwords with special characters (`@`, `:`, `/`, `#`, `?`, `%`) in `DATABASE_URL`.

### PostgreSQL server requirements

- Database must **already exist** (this setup does not create databases)
- User needs: `CONNECT`, `CREATE`, `ALTER`, `SELECT`, `INSERT`, `UPDATE`, `DELETE`
- Database name: `MEDUSA-JS-DTC-STARTER` (create with quotes: `CREATE DATABASE "MEDUSA-JS-DTC-STARTER";`)
- Firewall must allow connections from your dev machine IP
- If SSL required, configure `databaseDriverOptions` in `medusa-config.ts` per Medusa docs

## 5. Database migration

> **⏸ Phase 3 PAUSED** — `medusa db:migrate` hangs at `Running migrations...` with 0 migrations applied.  
> Resume when ready (Node 20 LTS recommended, single terminal only).  
> Check status: `cd apps/storefront && node ../../scripts/probe-db.mjs`

Confirm you are targeting a **demo database**, not production:

```bash
pnpm db:migrate
```

Or from backend directory:

```bash
cd apps/backend
pnpm medusa db:migrate
```

## 6. Create Admin user

```bash
cd apps/backend
pnpm medusa user -e admin@medusa-demo.local -p <YOUR_TEMP_PASSWORD>
```

Login email: `admin@medusa-demo.local`

## 7. Seed demo data (Vietnam)

```bash
pnpm seed:demo
```

This creates:
- Vietnam region (VND)
- Sales channel, stock location, shipping
- Publishable API key
- 5 demo products
- Inventory levels

Copy the publishable API key token from seed output or Admin → Settings → Publishable API Keys.

## 8. Start Backend + Admin

```bash
pnpm dev:backend
```

| Service | URL |
|---------|-----|
| Backend API | http://localhost:9000 |
| Admin Dashboard | http://localhost:9000/app |
| Health check | http://localhost:9000/health |

## 9. Storefront environment

```powershell
$env:MEDUSA_PUBLISHABLE_KEY = "pk_xxxxxxxx"
.\scripts\setup-storefront-env.ps1
```

Or manually:

```bash
cp apps/storefront/.env.example apps/storefront/.env.local
```

Required in `.env.local`:

```env
NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=pk_xxxxxxxx
NEXT_PUBLIC_MEDUSA_BACKEND_URL=http://localhost:9000
NEXT_PUBLIC_DEFAULT_REGION=vn
NEXT_PUBLIC_BASE_URL=http://localhost:8000
```

## 10. Start Storefront

```bash
pnpm dev:storefront
```

Storefront: http://localhost:8000

Or start both:

```bash
pnpm dev
```

## 11. Verify commerce flow

See [docs/commerce-flow-test.md](docs/commerce-flow-test.md) for the full checklist.

Quick check:
1. Open http://localhost:8000/vn/store — see 5 products
2. Add to cart → checkout → complete order
3. Verify order in Admin → Orders

## 12. API smoke test

```powershell
$env:MEDUSA_PUBLISHABLE_KEY = "pk_xxxxxxxx"
.\scripts\smoke-test.ps1
```

See [docs/api-smoke-test.md](docs/api-smoke-test.md).

## 13. Demo credentials

Full account list (with passwords) is kept **local only** in:

`logs/accounts.local.txt` (gitignored — do not commit)

| Role | Email | Notes |
|------|-------|-------|
| Admin (primary) | `admin2@medusa-demo.local` | See `logs/accounts.local.txt` |
| Admin (legacy) | `admin@medusa-demo.local` | May exist; password not recorded in POC |
| Customer (guest checkout) | `customer.demo@example.com` | Email on cart/order only; no storefront password |

## 14. Troubleshooting

| Issue | Fix |
|-------|-----|
| `pnpm` not found | Use `npx pnpm@10.11.1` prefix |
| DB connection refused | Check firewall, `DATABASE_URL`, PostgreSQL running |
| SSL error | Configure SSL in `medusa-config.ts` |
| CORS error | Add `http://localhost:8000` to `STORE_CORS` |
| Publishable key error | Run `pnpm seed:demo`, copy key to `.env.local` |
| Region error | Set `NEXT_PUBLIC_DEFAULT_REGION=vn` |
| No products | Run `pnpm seed:demo` |

## 15. Reset / reseed policy

- **Do NOT** drop schema or reset external database without confirmation
- Re-run `pnpm seed:demo` safely — it is idempotent (skips existing records)
- To fully reset: requires explicit approval and database admin action

## Root scripts reference

| Script | Description |
|--------|-------------|
| `pnpm dev` | Backend + Storefront |
| `pnpm dev:backend` | Backend only |
| `pnpm dev:storefront` | Storefront only |
| `pnpm db:migrate` | Run migrations |
| `pnpm seed:demo` | Vietnam demo seed |
| `pnpm backend:seed` | Original EU seed (initial-data-seed) |
| `pnpm lint` | Lint all apps |
| `pnpm build` | Build all apps |

## Docker setup

After local mode works, see [README-DOCKER.md](README-DOCKER.md).
