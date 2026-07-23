# Environment Variables

## Backend (`apps/backend/.env`)

Copy from `apps/backend/.env.template`:

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `DATABASE_URL` | **Yes** | — | PostgreSQL connection string |
| `DB_NAME` | No | `MEDUSA-JS-DTC-STARTER` | Database name |
| `STORE_CORS` | **Yes** | `http://localhost:8000,...` | Allowed origins for store API |
| `ADMIN_CORS` | **Yes** | `http://localhost:5173,...` | Allowed origins for admin |
| `AUTH_CORS` | **Yes** | `http://localhost:5173,...` | Allowed origins for auth |
| `JWT_SECRET` | **Yes** | — | JWT signing secret |
| `COOKIE_SECRET` | **Yes** | — | Cookie encryption secret |
| `REDIS_URL` | No | `redis://localhost:6379` | Redis for caching/events |

### Example backend `.env`

```env
DATABASE_URL=postgres://postgres:postgres@localhost:5432/MEDUSA-JS-DTC-STARTER
DB_NAME=MEDUSA-JS-DTC-STARTER
STORE_CORS=http://localhost:8000
ADMIN_CORS=http://localhost:9000,http://localhost:5173
AUTH_CORS=http://localhost:9000,http://localhost:5173
JWT_SECRET=supersecret
COOKIE_SECRET=supersecret
REDIS_URL=redis://localhost:6379
```

## Storefront (`apps/storefront/.env`)

Copy from `apps/storefront/.env.template`:

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` | **Yes** | — | Publishable API key (enforced at build) |
| `NEXT_PUBLIC_MEDUSA_BACKEND_URL` | No | `http://localhost:9000` | Backend API URL |
| `NEXT_PUBLIC_DEFAULT_REGION` | No | `dk` | Fallback country code |
| `NEXT_PUBLIC_BASE_URL` | No | `https://localhost:8000` | Storefront base URL |
| `NEXT_PUBLIC_STRIPE_KEY` | No | — | Stripe publishable key |
| `MEDUSA_CLOUD_S3_HOSTNAME` | No | — | S3 hostname for images |
| `MEDUSA_CLOUD_S3_PATHNAME` | No | — | S3 path for images |
| `NODE_ENV` | No | `development` | Environment |

### Example storefront `.env`

```env
NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=pk_xxxxxxxx
NEXT_PUBLIC_MEDUSA_BACKEND_URL=http://localhost:9000
NEXT_PUBLIC_DEFAULT_REGION=dk
NEXT_PUBLIC_BASE_URL=http://localhost:8000
NODE_ENV=development
```

## Cookies (storefront runtime, not env vars)

| Cookie | Purpose |
|--------|---------|
| `_medusa_jwt` | Auth JWT (httpOnly) |
| `_medusa_cart_id` | Active cart ID |
| `_medusa_cache_id` | Per-user cache tag prefix |
| `_medusa_locale` | Selected locale |

## Getting a publishable API key

1. Start the backend: `pnpm backend:dev`
2. Open admin at `http://localhost:9000/app`
3. Settings → Publishable API Keys → Create
4. Copy key to `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`

Docs: https://docs.medusajs.com/resources/storefront-development/publishable-api-keys
