# Commands Reference

All commands from `medusa-poc/` unless noted. On Windows prefer **`.code/*.ps1`**.

## `.code` scripts (recommended)

| Script | Action |
|--------|--------|
| `01-install-deps.ps1` | pnpm install |
| `02-setup-backend-env.ps1` | backend `.env` |
| `03-setup-storefront-env.ps1` | storefront `.env.local` |
| `04-db-probe.ps1` | DB probe |
| `05-db-migrate.ps1` | migrations |
| `06-create-admin.ps1` | admin user |
| `07-seed-demo.ps1` | Vietnam seed |
| `08-run-backend-dev.ps1` | Medusa develop :9000 |
| `09-run-storefront-dev.ps1` | Next.js :8000 |
| `10-run-all-dev.ps1` | both via pnpm |
| `11-docker-build.ps1` | compose build |
| `12-docker-up.ps1` | compose up -d |
| `13-docker-down.ps1` | compose down |
| `14-smoke-test.ps1` | API smoke |
| `15-checkout-e2e.ps1` | checkout → order |

## Workspace (pnpm)

```bash
pnpm install
pnpm dev
pnpm build
pnpm db:migrate
pnpm seed:demo
pnpm backend:dev
pnpm storefront:dev
```

## Medusa CLI (apps/backend, Node 20)

```bash
# Prefer portable Node:
#   $node = "..\..\.tools\node-v20.20.2-win-x64\node.exe"
#   & $node node_modules\@medusajs\cli\cli.js <cmd>

medusa develop
medusa build
medusa start
medusa db:migrate
medusa user -e admin@example.com -p <password>
medusa exec ./src/scripts/seed-demo.ts
```

**Do not** use `db:setup` (drops schema) unless explicitly requested.

## Docker

```bash
docker compose --env-file .env.docker build backend
docker compose --env-file .env.docker up -d backend
# storefront build needs reachable API:
docker compose --env-file .env.docker build \
  --build-arg NEXT_PUBLIC_MEDUSA_BACKEND_URL=http://host.docker.internal:9000 \
  storefront
docker compose --env-file .env.docker up -d
docker compose --env-file .env.docker down
```

## Helpers

```bash
node scripts/probe-db.mjs
powershell -File scripts/smoke-test.ps1
node scripts/checkout-e2e.mjs
```
