# Medusa DTC Starter — Vietnam POC

Monorepo Direct-to-Consumer: **Medusa v2.17.2** backend + **Next.js 15** storefront, configured for a **Vietnam / VND** demo against an external PostgreSQL database.

| | |
|--|--|
| Repo folder | `medusa-poc/` |
| Branch (POC) | `feature/medusa-demo` |
| Backend | `@dtc/backend` → http://localhost:9000 |
| Admin | http://localhost:9000/app |
| Storefront | `@dtc/storefront` → http://localhost:8000 |
| Region | `vn` / currency `vnd` |

## Hướng dẫn tiếng Việt / English guides

| File | Ngôn ngữ | Nội dung |
|------|----------|----------|
| [README-BASE-SETUP.md](README-BASE-SETUP.md) | VI | Setup từ đầu đến cuối (đầy đủ) |
| [README-LOCAL-SETUP.md](README-LOCAL-SETUP.md) | VI | Case DB đã có — clone + env là chạy |
| [README-LOCAL-SETUP.en.md](README-LOCAL-SETUP.en.md) | EN | Local setup (English) |
| [README-DOCKER.md](README-DOCKER.md) | EN | Docker setup |

Upstream starter: [medusajs/dtc-starter](https://github.com/medusajs/dtc-starter).

---

## Stack

- **Node** ≥ 20 (portable Node **20.20.2** under `.tools/` recommended on Windows; Node 24 can hang migrations)
- **pnpm** 10.11.1
- **PostgreSQL** external (POC: `192.168.125.6:5424` / `MEDUSA-JS-DTC-STARTER`, SSL off)
- **Docker Compose** optional (no Postgres container — uses external DB)

---

## Environments (TEST / STAGING — not production)

| Context | `APP_ENV` | Meaning |
|---------|-----------|---------|
| Local (`pnpm` / `.code`) | `staging` / `development` | Dev máy bạn = TEST/STAGING |
| Docker Compose trên máy bạn | `staging` | Cùng tier TEST/STAGING |
| Server UAT sau này | `staging` hoặc `test` | Deploy source + env server |

**Không** coi stack hiện tại là production. HTTPS + `COOKIE_SECURE=true` chỉ khi có TLS thật.

Admin login trên `http://localhost` cần `COOKIE_SECURE=false` và backend runtime **không** ép cookie Secure (tránh vòng login → `/admin/users/me` 401).

---

## Quick start (local)

Runnable scripts live in [`.code/`](.code/README.md) (one file per command).

```powershell
cd medusa-poc
.\.code\01-install-deps.ps1
.\.code\02-setup-backend-env.ps1      # needs POSTGRES_PASSWORD
.\.code\05-db-migrate.ps1
.\.code\06-create-admin.ps1           # set TEMP_ADMIN_PASSWORD first
.\.code\07-seed-demo.ps1
.\.code\03-setup-storefront-env.ps1   # after seed (publishable key)
# Terminal A:
.\.code\08-run-backend-dev.ps1
# Terminal B:
.\.code\09-run-storefront-dev.ps1
```

Detailed guide: [README-LOCAL-SETUP.md](README-LOCAL-SETUP.md).

### Critical: DB SSL

For non-`localhost` Postgres without SSL, `apps/backend/medusa-config.ts` must include:

```ts
databaseDriverOptions: {
  connection: { ssl: false },
}
```

Otherwise `db:migrate` can hang after `Running migrations...` ([medusajs/medusa#15658](https://github.com/medusajs/medusa/issues/15658)).

---

## Docker

```powershell
# VPN required if DB is on company LAN
.\.code\11-docker-build.ps1
.\.code\12-docker-up.ps1
.\.code\14-smoke-test.ps1
```

Guide: [README-DOCKER.md](README-DOCKER.md). Env template: `.env.docker.example` → `.env.docker` (gitignored).

---

## Features

- Medusa commerce modules (products, cart, checkout, orders, inventory)
- Vietnam demo seed: 5 products, shipping, publishable key (`pnpm seed:demo`)
- Multi-region storefront with `[countryCode]` routes (POC default `vn`)
- Cart, checkout, customer accounts, order history

---

## Project layout

```
medusa-poc/
├── apps/backend/          Medusa API + Admin
├── apps/storefront/       Next.js App Router storefront
├── .code/                 Run scripts (install, migrate, docker, smoke…)
├── scripts/               Helpers (probe-db, smoke-test, checkout-e2e, env setup)
├── docs/                  setup-report, commerce-flow, API smoke notes
├── .cursor/               AI rules, docs, skills, reference
├── docker-compose.yml
├── README-LOCAL-SETUP.md
└── README-DOCKER.md
```

---

## Accounts & secrets

- **Do not commit** `.env`, `.env.local`, `.env.docker`, `logs/*.local.txt`, `.tools/`
- Local account notebook: `logs/accounts.local.txt` (gitignored)
- **Commit vs ignore checklist:** [docs/git-commit-checklist.md](docs/git-commit-checklist.md)
- Setup status: [docs/setup-report.md](docs/setup-report.md)

---

## API docs

Medusa does **not** ship Swagger UI on `:9000`. Use:

- Store API: https://docs.medusajs.com/api/store
- Admin API: https://docs.medusajs.com/api/admin
- Base URL local: `http://localhost:9000` (`/store/*`, `/admin/*`)

---

## pnpm scripts (root)

| Script | Description |
|--------|-------------|
| `pnpm install` | Install workspace |
| `pnpm dev` | Backend + storefront |
| `pnpm dev:backend` / `backend:dev` | Medusa only |
| `pnpm storefront:dev` | Storefront only |
| `pnpm db:migrate` | Migrations |
| `pnpm seed:demo` | Vietnam demo seed |

---

## Configuration (storefront)

| Variable | Description | POC default |
|----------|-------------|-------------|
| `NEXT_PUBLIC_MEDUSA_BACKEND_URL` | Backend URL | `http://localhost:9000` |
| `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` | Publishable API key | from seed |
| `NEXT_PUBLIC_DEFAULT_REGION` | Country code | `vn` |
| `NEXT_PUBLIC_BASE_URL` | Storefront URL | `http://localhost:8000` |

---

## Resources

- [Medusa Documentation (v2)](https://docs.medusajs.com)
- [AGENTS.md](AGENTS.md) — AI/agent conventions
- [.cursor/docs/](.cursor/docs/) — architecture & POC phase prompts
