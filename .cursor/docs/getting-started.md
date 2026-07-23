# Getting Started

## Prerequisites

- **Node.js** >= 20
- **pnpm** 10.x (`npm install -g pnpm`)
- **PostgreSQL** running locally (or remote)
- **Redis** (optional for development)

## Setup

### 1. Install dependencies

```bash
cd medusa-poc
pnpm install
```

### 2. Configure backend environment

```bash
cp apps/backend/.env.template apps/backend/.env
```

Edit `apps/backend/.env`:

```env
DATABASE_URL=postgres://postgres:postgres@localhost:5432/MEDUSA-JS-DTC-STARTER
STORE_CORS=http://localhost:8000
ADMIN_CORS=http://localhost:9000,http://localhost:5173
AUTH_CORS=http://localhost:9000,http://localhost:5173
JWT_SECRET=supersecret
COOKIE_SECRET=supersecret
```

### 3. Configure storefront environment

```bash
cp apps/storefront/.env.template apps/storefront/.env
```

Edit `apps/storefront/.env` — you'll need a publishable key (step 5):

```env
NEXT_PUBLIC_MEDUSA_BACKEND_URL=http://localhost:9000
NEXT_PUBLIC_DEFAULT_REGION=dk
NEXT_PUBLIC_BASE_URL=http://localhost:8000
NODE_ENV=development
```

### 4. Run database migrations

```bash
cd apps/backend
npx medusa db:migrate
cd ../..
```

### 5. Start backend and create admin user

```bash
pnpm backend:dev
```

In another terminal:

```bash
cd apps/backend
npx medusa user -e admin@example.com -p supersecret
```

Open admin dashboard: http://localhost:9000/app

### 6. Create publishable API key

1. In admin dashboard → Settings → Publishable API Keys
2. Create a new key
3. Copy the key to `apps/storefront/.env`:

```env
NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=pk_xxxxxxxx
```

### 7. Seed initial data (optional)

```bash
pnpm backend:seed
```

### 8. Start everything

```bash
pnpm dev
```

| Service | URL |
|---------|-----|
| Storefront | http://localhost:8000 |
| Backend API | http://localhost:9000 |
| Admin dashboard | http://localhost:9000/app |

## Development workflow

### Run apps individually

```bash
pnpm backend:dev       # backend only
pnpm storefront:dev    # storefront only
```

### Add a custom module

See skill: `.cursor/skills/medusa-custom-module/SKILL.md`

### Add a storefront page

See skill: `.cursor/skills/medusa-storefront-feature/SKILL.md`

## Troubleshooting

### "Publishable API key is required"

Set `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` in `apps/storefront/.env`. Create one in the admin dashboard.

### CORS errors

Ensure `STORE_CORS` in backend `.env` includes `http://localhost:8000`.

### Database connection failed

- Verify PostgreSQL is running
- Check `DATABASE_URL` format: `postgres://user:password@host:port/dbname`
- Run `npx medusa db:migrate` from `apps/backend/`

### Storefront shows wrong region

Set `NEXT_PUBLIC_DEFAULT_REGION` to your target country code (e.g. `us`, `dk`, `vn`).

## Related docs

- [Environment variables](../reference/env-vars.md)
- [Commands](../reference/commands.md)
- [Architecture](architecture.md)
