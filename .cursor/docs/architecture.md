# Architecture

## Overview

The Medusa DTC Starter is a **pnpm monorepo** with two apps orchestrated by **Turbo**:

| App | Package | Tech | Port |
|-----|---------|------|------|
| Backend | `@dtc/backend` | Medusa v2.17.2 | 9000 |
| Storefront | `@dtc/storefront` | Next.js 15 + React 19 | 8000 |

## Request flow

```
Browser → Next.js Storefront (8000)
              │
              ├── middleware.ts (region redirect, Edge runtime)
              │
              ├── src/app/ (Server Components, routing)
              │       │
              │       └── calls src/lib/data/ ("use server")
              │               │
              │               └── sdk (@medusajs/js-sdk)
              │                       │
              └───────────────────────┘
                                      │
                                      ▼
                              Medusa Backend (9000)
                                      │
                              ├── Core modules (product, cart, order, ...)
                              ├── Custom modules (src/modules/)
                              ├── Workflows (src/workflows/)
                              ├── API routes (src/api/)
                              ├── Subscribers (src/subscribers/)
                              └── PostgreSQL + Redis
```

## Backend extension points

Medusa v2 organizes custom code into well-defined extension points:

```
apps/backend/src/
├── modules/       Custom data models + services
├── workflows/     Multi-step business logic with rollback
├── api/           HTTP endpoints (store + admin)
├── subscribers/   Event-driven handlers
├── jobs/          Cron scheduled tasks
├── links/         Cross-module relationships
└── admin/         Dashboard widgets and routes
```

All custom backend logic resolves dependencies through the **Medusa container** (dependency injection).

## Storefront layers

The storefront follows a strict separation of concerns:

```
apps/storefront/src/
├── app/           Routing only — thin pages that delegate to modules
├── lib/data/      Server-side data layer — ALL Medusa API calls
├── lib/config.ts  Single SDK instance
├── modules/       UI organized by e-commerce domain
│   ├── products/  templates/ + components/
│   ├── cart/
│   ├── checkout/
│   └── ...
└── middleware.ts  Edge middleware (region detection, no SDK)
```

**Key principle:** Pages never call Medusa directly. All API communication goes through `lib/data/` server actions.

## Caching strategy (storefront)

- **Reads:** `cache: "force-cache"` with per-user cache tags from `_medusa_cache_id` cookie
- **Mutations:** call SDK → `revalidateTag()` to invalidate cached reads
- **No client-side data fetching** — no React Query, no SWR

## Authentication flow

1. Customer registers/logs in via `sdk.auth.*` in `lib/data/customer.ts`
2. JWT stored in httpOnly `_medusa_jwt` cookie
3. Subsequent requests include `Authorization: Bearer <token>` via `getAuthHeaders()`
4. Cart ID stored in `_medusa_cart_id` cookie

## Multi-region routing

All storefront URLs are prefixed with a country code: `/{countryCode}/store`

- Middleware detects region from geo headers (Cloudflare/Vercel) or falls back to `NEXT_PUBLIC_DEFAULT_REGION`
- Redirects `/` → `/{countryCode}/`
- Region determines currency, pricing, and shipping options

## Database

- **PostgreSQL** — primary data store (required)
- **Redis** — caching and event bus (optional for dev, recommended for production)
- Migrations managed via Medusa CLI: `db:generate` + `db:migrate`

## Related docs

- [Project structure](../reference/project-structure.md)
- [Medusa v2 concepts](../reference/medusa-v2-concepts.md)
- [Environment variables](../reference/env-vars.md)
