---
name: dev-setup
description: >-
  Sets up the Medusa DTC Vietnam POC locally (Node 20, external Postgres, migrate,
  admin, seed-demo, storefront). Use when the user asks to set up the project,
  first-time run, env config, migrate, or troubleshoot local/dev environment.
---

# Dev Setup (Vietnam POC)

## Prerequisites

```
- [ ] Node.js 20.x (prefer .tools/node-v20.20.2-win-x64 on Windows)
- [ ] pnpm 10.11.1
- [ ] PostgreSQL reachable (VPN if company LAN)
- [ ] Docker Desktop only if using Docker path
```

Prefer runnable scripts under `.code/` — see `.code/README.md`.

## Checklist

```
- [ ] 01-install-deps
- [ ] 02-setup-backend-env (DATABASE_URL, CORS, secrets)
- [ ] Confirm medusa-config.ts has ssl: false for remote PG
- [ ] 04-db-probe then 05-db-migrate
- [ ] 06-create-admin (TEMP_ADMIN_PASSWORD)
- [ ] 07-seed-demo (VN/VND + publishable key)
- [ ] 03-setup-storefront-env (region vn + pk)
- [ ] 08-run-backend-dev + 09-run-storefront-dev
- [ ] Verify health / Admin /vn/store
```

## Critical SSL fix

Remote Postgres without SSL → in `apps/backend/medusa-config.ts`:

```ts
databaseDriverOptions: {
  connection: { ssl: false },
}
```

Without this, `db:migrate` hangs after `Running migrations...`.

## Verify

| Check | URL | Expected |
|-------|-----|----------|
| Health | http://localhost:9000/health | 200 OK |
| Admin | http://localhost:9000/app | Login |
| Store | http://localhost:8000/vn/store | Products |
| Probe | `.code/04-db-probe.ps1` | appliedMigrations > 0 |

Accounts: `logs/accounts.local.txt` (gitignored).

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Migrate hang | Node 20 + `ssl: false`; no parallel migrate |
| DB timeout offsite | Enable VPN |
| CORS | `STORE_CORS=http://localhost:8000` |
| Missing PK | Re-run seed-demo; copy key to `.env.local` |
| Wrong region | `NEXT_PUBLIC_DEFAULT_REGION=vn` |

## Reference

- [README-LOCAL-SETUP.md](../../../README-LOCAL-SETUP.md)
- [.code/README.md](../../../.code/README.md)
- [env-vars](../../reference/env-vars.md)
- [commands](../../reference/commands.md)
