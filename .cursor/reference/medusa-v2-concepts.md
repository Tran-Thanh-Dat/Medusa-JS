# Medusa v2 Concepts

Quick reference for Medusa v2.17.2 extension points. Full docs: https://docs.medusajs.com/learn

## Module

A reusable package of business functionality with its own data model.

**Lifecycle:**
1. Define model → `model.define("entity", { ... })`
2. Create service → `MedusaService({ Entity })`
3. Export module → `Module("name", { service })`
4. Register in `medusa-config.ts`
5. Generate migration → `npx medusa db:generate <name>`
6. Run migration → `npx medusa db:migrate`

**Resolve in code:** `container.resolve("blog")` or `req.scope.resolve("blog")`

## Workflow

A series of steps that complete a task, with rollback support.

```ts
const myStep = createStep("my-step", async (input, { container }) => {
  return new StepResponse(result, compensationData)
})

const myWorkflow = createWorkflow("my-workflow", (input) => {
  const result = myStep(input)
  return new WorkflowResponse(result)
})

// Execute
const { result } = await myWorkflow(container).run({ input: { ... } })
```

**Use core-flows when possible:** `@medusajs/medusa/core-flows` has pre-built workflows for products, orders, regions, etc.

## API Route

File-based HTTP endpoints under `src/api/`.

```
src/api/store/products/custom/route.ts  →  GET /store/products/custom
src/api/admin/reports/route.ts          →  GET /admin/reports
src/api/store/products/[id]/route.ts    →  GET /store/products/:id
```

Export named HTTP methods: `GET`, `POST`, `PUT`, `DELETE`.

**Middleware:** define in `src/api/middlewares.ts` using `defineMiddlewares()`.

## Subscriber

Reacts to domain events asynchronously.

```ts
export default async function handler({ event, container }: SubscriberArgs) {
  const id = event.data.id
  // handle event
}

export const config: SubscriberConfig = {
  event: "product.created",
}
```

Common events: `product.created`, `order.placed`, `customer.created`.

## Scheduled Job

Cron-based background task.

```ts
export default async function handler(container: MedusaContainer) {
  // job logic
}

export const config = {
  name: "my-job",
  schedule: "0 0 * * *",  // daily at midnight
}
```

## Module Link

Connects records between two modules (many-to-many or cross-module relations).

```ts
import ProductModule from "@medusajs/medusa/product"
import BlogModule from "../modules/blog"

export default defineLink(
  ProductModule.linkable.product,
  BlogModule.linkable.post
)
```

Run `npx medusa db:migrate` after adding links.

## Admin Extension

Extend the admin dashboard under `src/admin/`:
- **Widgets** — inject UI into existing admin pages
- **Routes** — add new admin pages
- **i18n** — translations in `src/admin/i18n/`

## Query (Read API)

Medusa v2 uses a Query API for reading linked data:

```ts
const query = container.resolve("query")
const { data } = await query.graph({
  entity: "product",
  fields: ["id", "title", "variants.*"],
})
```

## Key packages

| Package | Purpose |
|---------|---------|
| `@medusajs/framework` | Core framework, utils, HTTP types |
| `@medusajs/framework/workflows-sdk` | Workflow creation |
| `@medusajs/medusa/core-flows` | Built-in commerce workflows |
| `@medusajs/js-sdk` | Storefront SDK (storefront only) |
