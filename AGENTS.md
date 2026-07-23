# AGENTS.md — Medusa DTC Starter (Vietnam POC)

Monorepo: **Medusa v2.17.2** backend + **Next.js 15** storefront. POC default region **`vn` / VND**.

## Project layout

```
medusa-poc/
├── apps/backend/       @dtc/backend  — Medusa (port 9000)
├── apps/storefront/    @dtc/storefront — Next.js (port 8000)
├── .code/              Run scripts (migrate, docker, smoke…)
├── scripts/            probe-db, smoke-test, env setup, checkout-e2e
├── docs/               setup-report, commerce / API notes
└── .cursor/            AI rules, docs, reference, skills
```

## Working principles

- **Minimal diff** — change only what the task requires
- **Follow existing patterns** — read surrounding code first
- **Backend logic** → `apps/backend/src/`
- **Storefront data** → `apps/storefront/src/lib/data/` (`"use server"`)
- **Storefront UI** → `apps/storefront/src/modules/`
- **Never commit** `.env*`, secrets, `.tools/`, `logs/*.local.txt`
- Prefer **Node 20** for Medusa CLI; keep `ssl: false` for remote Postgres without SSL
- Prefer `.code/*.ps1` for run commands

## Common scripts

```powershell
.\.code\01-install-deps.ps1
.\.code\05-db-migrate.ps1
.\.code\08-run-backend-dev.ps1
.\.code\09-run-storefront-dev.ps1
.\.code\11-docker-build.ps1
.\.code\12-docker-up.ps1
```

Or pnpm from root: `pnpm dev`, `pnpm db:migrate`, `pnpm seed:demo`.

## Cursor resources

| Path | Purpose |
|------|---------|
| [.cursor/rules/](.cursor/rules/) | Auto-applied coding rules |
| [.cursor/docs/](.cursor/docs/) | Architecture & POC phase prompts |
| [.cursor/reference/](.cursor/reference/) | Env vars, commands, concepts |
| [.cursor/skills/](.cursor/skills/) | Workflows (dev-setup, docker-poc, modules…) |
| [.code/](.code/) | Executable run scripts |

## Key docs

- [README.md](README.md)
- [README-LOCAL-SETUP.md](README-LOCAL-SETUP.md)
- [README-DOCKER.md](README-DOCKER.md)
- [docs/setup-report.md](docs/setup-report.md)
- Official: https://docs.medusajs.com (v2)
