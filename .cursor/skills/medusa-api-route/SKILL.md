---
name: medusa-api-route
description: >-
  Adds a Medusa v2.17 store/admin API route in apps/backend for this DTC monorepo.
  Use when creating REST endpoints, middleware, or exposing custom HTTP APIs.
  No Swagger UI on server — document against docs.medusajs.com/api.
---

# Medusa API Route

## When to use

- Expose custom data or operations via HTTP
- Create store-facing or admin-facing endpoints
- Add request validation or authentication middleware

## Route checklist

```
- [ ] Step 1: Create route file
- [ ] Step 2: Implement handler(s)
- [ ] Step 3: (Optional) Add middleware
- [ ] Step 4: Test endpoint
```

## Step 1: Create route file

File path determines URL:

| File path | URL |
|-----------|-----|
| `src/api/store/blog/route.ts` | `GET/POST /store/blog` |
| `src/api/store/blog/[id]/route.ts` | `GET /store/blog/:id` |
| `src/api/admin/reports/route.ts` | `GET /admin/reports` |

Choose `store/` for public endpoints, `admin/` for authenticated admin endpoints.

## Step 2: Implement handler

File: `apps/backend/src/api/store/blog/route.ts`

```ts
import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const blogService = req.scope.resolve("blog")
  const posts = await blogService.listPosts()

  res.json({ posts })
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const blogService = req.scope.resolve("blog")
  const post = await blogService.createPosts(req.body)

  res.status(201).json({ post })
}
```

### With workflow

```ts
import createPostWorkflow from "../../../workflows/create-post"

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const { result } = await createPostWorkflow(req.scope).run({
    input: req.body,
  })
  res.status(201).json({ post: result })
}
```

### Dynamic route params

File: `src/api/store/blog/[id]/route.ts`

```ts
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const { id } = req.params
  const blogService = req.scope.resolve("blog")
  const post = await blogService.retrievePost(id)

  if (!post) {
    return res.status(404).json({ message: "Post not found" })
  }

  res.json({ post })
}
```

## Step 3: Add middleware (optional)

File: `apps/backend/src/api/middlewares.ts`

```ts
import { defineMiddlewares } from "@medusajs/framework/http"
import type { MedusaRequest, MedusaResponse, MedusaNextFunction } from "@medusajs/framework/http"

export default defineMiddlewares({
  routes: [
    {
      matcher: "/store/blog",
      method: "POST",
      middlewares: [
        async (req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction) => {
          if (!req.body.title) {
            return res.status(400).json({ message: "title is required" })
          }
          next()
        },
      ],
    },
  ],
})
```

## Existing examples

- Store: `apps/backend/src/api/store/custom/route.ts`
- Admin: `apps/backend/src/api/admin/custom/route.ts`

## Reference

- Backend README: `apps/backend/src/api/README.md`
- [Medusa v2 concepts](../../reference/medusa-v2-concepts.md)
- Official docs: https://docs.medusajs.com/learn/fundamentals/api-routes
