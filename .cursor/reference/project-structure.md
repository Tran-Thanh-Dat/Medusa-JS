# Project Structure

## Monorepo root (`medusa-poc/`)

```
medusa-poc/
├── package.json              # workspace scripts (pnpm + turbo)
├── pnpm-workspace.yaml       # apps/**
├── turbo.json
├── AGENTS.md                 # agent entry point
├── .cursor/                  # rules, docs, reference, skills
└── apps/
    ├── backend/              # @dtc/backend
    └── storefront/           # @dtc/storefront
```

## Backend (`apps/backend/`)

```
apps/backend/
├── medusa-config.ts          # project config, module registration
├── .env.template
├── src/
│   ├── admin/                # admin dashboard extensions (widgets, i18n)
│   ├── api/
│   │   ├── store/            # store API routes (public)
│   │   └── admin/            # admin API routes (authenticated)
│   ├── modules/              # custom modules (model + service + index)
│   ├── workflows/            # custom workflows (createStep/createWorkflow)
│   ├── subscribers/          # event handlers
│   ├── jobs/                 # scheduled cron jobs
│   ├── links/                # module link definitions
│   └── migration-scripts/    # data seed / migration scripts
└── integration-tests/        # jest integration tests (when added)
```

### Extension point file conventions

| Type | Path pattern | Exports |
|------|-------------|---------|
| Module | `src/modules/<name>/index.ts` | `Module("<name>", { service })` |
| Workflow | `src/workflows/<name>.ts` | default workflow |
| API route | `src/api/{store\|admin}/<path>/route.ts` | `GET`, `POST`, etc. |
| Subscriber | `src/subscribers/<name>.ts` | default handler + `config` |
| Job | `src/jobs/<name>.ts` | default handler + `config` |
| Link | `src/links/<name>.ts` | `defineLink(...)` |

## Storefront (`apps/storefront/`)

```
apps/storefront/
├── .env.template
├── next.config.js
├── src/
│   ├── app/                  # Next.js App Router
│   │   ├── layout.tsx
│   │   └── [countryCode]/
│   │       ├── (main)/       # shop layout (nav + footer)
│   │       │   ├── page.tsx
│   │       │   ├── store/
│   │       │   ├── products/[handle]/
│   │       │   ├── cart/
│   │       │   └── account/  # parallel @dashboard / @login
│   │       └── (checkout)/   # minimal checkout layout
│   │           └── checkout/
│   ├── lib/
│   │   ├── config.ts         # Medusa SDK singleton
│   │   ├── data/             # server actions ("use server")
│   │   ├── util/             # pure helpers
│   │   └── hooks/
│   ├── modules/              # UI by domain
│   │   ├── products/
│   │   ├── cart/
│   │   ├── checkout/
│   │   ├── account/
│   │   └── ...
│   ├── middleware.ts         # region redirect (Edge — no SDK)
│   └── styles/globals.css
```

### Storefront route map

| URL | Page |
|-----|------|
| `/{countryCode}/` | Home |
| `/{countryCode}/store` | Product listing |
| `/{countryCode}/products/[handle]` | Product detail |
| `/{countryCode}/categories/[...category]` | Category |
| `/{countryCode}/collections/[handle]` | Collection |
| `/{countryCode}/cart` | Cart |
| `/{countryCode}/checkout` | Checkout |
| `/{countryCode}/account/*` | Account |
| `/{countryCode}/order/[id]/confirmed` | Order confirmation |

### Data layer files (`src/lib/data/`)

| File | Domain |
|------|--------|
| `cart.ts` | Cart CRUD |
| `customer.ts` | Auth, profile |
| `products.ts` | Product listing/detail |
| `orders.ts` | Order retrieval |
| `payment.ts` | Payment sessions |
| `regions.ts` | Regions/countries |
| `cookies.ts` | Auth headers, cache tags |
