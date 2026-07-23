# Setup Report — Medusa DTC Starter (Vietnam POC)

**Date:** 2026-07-23  
**Final Result:** **PASS** (Local + Docker)

---

## Phase gate status

| Phase | Result | Notes |
|-------|--------|-------|
| 1 — Inspect | PASS | Repo/scripts/env validated |
| 2 — DB + `.env` | PASS | External PG `192.168.125.6:5424` / `MEDUSA-JS-DTC-STARTER` |
| 3 — Migration | PASS | Fixed SSL hang (`databaseDriverOptions.connection.ssl=false`); 172 migrations; links synced |
| 4 — Admin + Backend | PASS | Health 200; Admin `/app` 200; `admin2@medusa-demo.local` created (password in gitignored `logs/admin-password.local.txt`) |
| 5 — Seed demo | PASS | VN/VND, 5 products, shipping option, publishable key |
| 6 — Storefront | PASS | `/vn/store` + PDP Laptop Demo 200 |
| 7 — E2E Order | PASS | Order `order_01KY4JTRBQ1M6B31QKKWAP5M31` (vnd, customer.demo@example.com) |
| 8 — Docker | PASS | `docker compose --env-file .env.docker up -d`; backend healthy; storefront listing/PDP 200; API smoke PASS |

---

## Environment

| Item | Value |
|------|-------|
| OS | Windows 10 |
| Node (runtime) | Portable **v20.20.2** (`.tools/`) |
| Host Node | v24.18.0 (not used for Medusa after hang) |
| pnpm | 10.11.1 |
| Medusa | 2.17.2 |
| PostgreSQL | `192.168.125.6:5424` / `MEDUSA-JS-DTC-STARTER` / SSL disabled |
| Mode | Local + Docker verified |

---

## Services

| Service | URL | Status |
|---------|-----|--------|
| Backend | http://localhost:9000 | Docker healthy (also Local PASS) |
| Admin | http://localhost:9000/app | 200 |
| Storefront | http://localhost:8000 | Docker 200 (`/vn/store`, PDP) |
| PostgreSQL | 192.168.125.6:5424/MEDUSA-JS-DTC-STARTER | Connected (VPN required offsite) |

---

## Database

| Item | Status |
|------|--------|
| Migration | PASS (~172 applied, ~142 public tables) |
| Module links | PASS (sync safe links) |
| Seed Vietnam | PASS |
| Region / Currency | Vietnam / VND |
| Publishable API Key | Configured (in `.env.local` / `.env.docker`, not committed) |

---

## Commerce Flow

| Step | Result |
|------|--------|
| Product listing | PASS (5 products) |
| Product detail | PASS |
| Add to Cart | PASS (smoke + checkout script) |
| Shipping | PASS (`Standard Shipping Vietnam`) |
| Payment | PASS (`pp_system_default`) |
| Complete Cart | PASS |
| Order created | PASS `order_01KY4JTRBQ1M6B31QKKWAP5M31` |
| Order email / currency / total | customer.demo@example.com / vnd / 25050000 |

---

## Critical fix (Phase 3)

**Root cause:** Medusa forces SSL for non-`localhost` DB hosts → silent hang after `Running migrations...` ([medusajs/medusa#15658](https://github.com/medusajs/medusa/issues/15658)).

**Fix in** `apps/backend/medusa-config.ts`:

```ts
databaseDriverOptions: {
  connection: { ssl: false },
}
```

---

## Docker notes (Phase 8)

- Backend image: production start from `.medusa/server` + `npm install --omit=dev` (isolated `/out`).
- Storefront build needs reachable Medusa API: `--build-arg NEXT_PUBLIC_MEDUSA_BACKEND_URL=http://host.docker.internal:9000`.
- Storefront runner copies `check-env-variables.js` (required by `next.config.js`).
- Omit `REDIS_URL` in `.env.docker` for POC (Medusa in-memory Redis).
- Offsite requires VPN to reach company PostgreSQL.

Verified 2026-07-23:

```text
backend /health → 200 OK
admin /app → 200
storefront /vn/store → 200 (Laptop Demo present)
storefront /vn/products/laptop-demo → 200
scripts/smoke-test.ps1 → All smoke tests passed
```

---

## Modified / created files (high level)

- `apps/backend/medusa-config.ts` — SSL false
- `apps/backend/src/scripts/seed-demo.ts` — shipping profile/option idempotent + TS fixes for Docker build
- `apps/backend/Dockerfile` — `.medusa/server` production pattern
- `apps/storefront/Dockerfile` — include `check-env-variables.js`
- `apps/backend/.env.example`, storefront `.env.example`
- `scripts/*` — probe, smoke, checkout-e2e, setup env
- Docker: `docker-compose.yml`, Dockerfiles, `.dockerignore`, `.env.docker.example`
- Docs: `README-LOCAL-SETUP.md`, `README-DOCKER.md`, `docs/*`
- `.gitignore` — `.tools/`, `logs/`, `.env.docker`

**Not committed (secrets):** `apps/backend/.env`, `apps/storefront/.env.local`, `.env.docker`, `logs/admin-password.local.txt`

---

## Final Result

**PASS** — Local Product → Cart → Checkout → Order **PASS**. Docker compose backend + storefront smoke **PASS**.

## Suggested commit message

```
feat(poc): enable VN demo stack — SSL migrate fix, seed, Docker compose

- Disable forced SSL for external Postgres in medusa-config
- Add idempotent seed-demo + smoke/checkout scripts
- Docker: production .medusa/server backend + storefront runner fix
```
