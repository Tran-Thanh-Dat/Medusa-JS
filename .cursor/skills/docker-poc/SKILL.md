---
name: docker-poc
description: >-
  Build and run Medusa DTC Vietnam POC with Docker Compose against external
  PostgreSQL. Use when the user asks for Docker build, compose up/down, Docker
  health, storefront image build, or Phase 8 Docker verification.
---

# Docker POC

## Prerequisites

```
- [ ] Docker Desktop running
- [ ] .env.docker present (from .env.docker.example)
- [ ] DATABASE_URL uses host IP (not localhost)
- [ ] VPN if DB is on company network
- [ ] REDIS_URL omitted for in-memory Redis (POC)
```

## Scripts

```powershell
.\.code\11-docker-build.ps1   # backend then storefront
.\.code\12-docker-up.ps1
.\.code\14-smoke-test.ps1
.\.code\13-docker-down.ps1
```

## Build order

1. `docker compose --env-file .env.docker build backend`
2. `up -d backend` → wait `/health` 200
3. Build storefront with  
   `--build-arg NEXT_PUBLIC_MEDUSA_BACKEND_URL=http://host.docker.internal:9000`  
   (Next.js fetches Medusa during `next build`)
4. `docker compose --env-file .env.docker up -d`

## Known image requirements

- **Backend Dockerfile:** production start from `.medusa/server` + `npm install --omit=dev` in isolated `/out`
- **Storefront Dockerfile:** copy `check-env-variables.js` beside `next.config.js`
- Backend `medusa-config` must keep `ssl: false` for remote PG

## Verify

| Check | Expected |
|-------|----------|
| `docker compose ps` | backend healthy, storefront up |
| http://localhost:9000/health | 200 |
| http://localhost:9000/app | 200 |
| http://localhost:8000/vn/store | 200 + products |
| `.code/14-smoke-test.ps1` | All smoke tests passed |

## Do not

- Auto-seed on container start
- Put secrets in README / committed files
- Claim PASS without health + storefront smoke

## Reference

- [README-DOCKER.md](../../../README-DOCKER.md)
- [docs/setup-report.md](../../../docs/setup-report.md)
