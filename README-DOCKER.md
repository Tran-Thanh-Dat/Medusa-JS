# Docker Setup — Medusa DTC Starter

Run Backend and Storefront in Docker Desktop. **PostgreSQL remains on external server.**

## Prerequisites

- Docker Desktop installed and running
- Local mode verified working (see [README-LOCAL-SETUP.md](README-LOCAL-SETUP.md))
- External PostgreSQL accessible from Docker host network

## Setup

### 1. Create Docker env file

```bash
cp .env.docker.example .env.docker
# Edit .env.docker with real values (never commit)
```

Important:
- `DATABASE_URL` host must be the **real PostgreSQL server IP/hostname**, not `localhost`
- `NEXT_PUBLIC_MEDUSA_BACKEND_URL` must be **browser-accessible** (`http://localhost:9000`), not Docker service name
- Ensure PostgreSQL firewall whitelists Docker host outbound IP

### 2. Run migrations (one-off, before starting)

```bash
docker compose run --rm backend pnpm db:migrate
```

### 3. Create admin user (one-off)

```bash
docker compose run --rm backend pnpm medusa user -e admin@medusa-demo.local -p <PASSWORD>
```

### 4. Seed demo data (one-off)

```bash
docker compose run --rm backend pnpm seed:demo
```

Copy publishable key to `.env.docker` → `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`.

### 5. Build and start

```bash
docker compose build
docker compose up -d
docker compose ps
```

### 6. Verify

| Service | URL |
|---------|-----|
| Health | http://localhost:9000/health |
| Admin | http://localhost:9000/app |
| Storefront | http://localhost:8000 |

### 7. Logs

```bash
docker compose logs backend
docker compose logs storefront
```

## Port mapping

| Container | Host port |
|-----------|-----------|
| backend | 9000 |
| storefront | 8000 |

## Notes

- Migrations and seed run **manually** via one-off containers — not on every start
- Do not run multiple backend replicas with concurrent migrations
- Secrets are loaded from `.env.docker` via `env_file`, not baked into images
- Redis URL may use `host.docker.internal` if Redis runs on host machine

## Stop

```bash
docker compose down
```

## Troubleshooting

| Issue | Fix |
|-------|-----|
| `db:migrate` hangs after `Running migrations...` | Set `databaseDriverOptions.connection.ssl: false` in `medusa-config.ts` when PostgreSQL has no SSL (non-localhost hosts) |
| Storefront Docker build `ECONNREFUSED` | Start backend first; build storefront with `NEXT_PUBLIC_MEDUSA_BACKEND_URL=http://host.docker.internal:9000` |
| BuildKit `read-only file system` | Restart Docker Desktop, prune build cache, retry |
| Backend can't reach PostgreSQL | Use external server IP in `DATABASE_URL`, check firewall |
| CORS errors | Match `STORE_CORS` with `http://localhost:8000` |

## Build order (recommended)

```bash
docker compose --env-file .env.docker build backend
docker compose --env-file .env.docker up -d backend
# wait until http://localhost:9000/health is OK
docker compose --env-file .env.docker build --build-arg NEXT_PUBLIC_MEDUSA_BACKEND_URL=http://host.docker.internal:9000 storefront
docker compose --env-file .env.docker up -d
```
