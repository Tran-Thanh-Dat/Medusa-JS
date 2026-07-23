---
name: medusa-custom-module
description: Creates a Medusa v2 custom module with data model, service, and migration. Use when the user asks to create a custom module, add a data model, define a new entity, or extend the backend with custom business logic.
---

# Medusa Custom Module

## When to use

- User wants a new data entity (e.g. blog posts, reviews, wishlists)
- Custom business logic that doesn't fit existing Medusa modules
- Need a new database table with CRUD operations

## Workflow checklist

```
- [ ] Step 1: Create data model
- [ ] Step 2: Create service
- [ ] Step 3: Export module definition
- [ ] Step 4: Register in medusa-config.ts
- [ ] Step 5: Generate and run migration
- [ ] Step 6: Verify module resolves in container
```

## Step 1: Create data model

File: `apps/backend/src/modules/<name>/models/<entity>.ts`

```ts
import { model } from "@medusajs/framework/utils"

const Post = model.define("post", {
  id: model.id().primaryKey(),
  title: model.text(),
  content: model.text().nullable(),
  status: model.enum(["draft", "published"]).default("draft"),
})

export default Post
```

## Step 2: Create service

File: `apps/backend/src/modules/<name>/service.ts`

```ts
import { MedusaService } from "@medusajs/framework/utils"
import Post from "./models/post"

class BlogModuleService extends MedusaService({ Post }) {}

export default BlogModuleService
```

## Step 3: Export module definition

File: `apps/backend/src/modules/<name>/index.ts`

```ts
import BlogModuleService from "./service"
import { Module } from "@medusajs/framework/utils"

export const BLOG_MODULE = "blog"

export default Module(BLOG_MODULE, {
  service: BlogModuleService,
})
```

## Step 4: Register in medusa-config.ts

```ts
module.exports = defineConfig({
  // ...existing config
  modules: [
    { resolve: "./src/modules/blog" },
  ],
})
```

## Step 5: Generate and run migration

```bash
cd apps/backend
npx medusa db:generate blog
npx medusa db:migrate
```

## Step 6: Use the module

```ts
// In API route, workflow, or subscriber
const blogService = req.scope.resolve("blog")
const posts = await blogService.listPosts()
```

## Optional: Module link

To connect with existing modules (e.g. link posts to products):

File: `apps/backend/src/links/blog-product.ts`

```ts
import ProductModule from "@medusajs/medusa/product"
import BlogModule from "../modules/blog"

export default defineLink(
  ProductModule.linkable.product,
  BlogModule.linkable.post
)
```

Then run `npx medusa db:migrate`.

## Reference

- Backend README: `apps/backend/src/modules/README.md`
- [Medusa v2 concepts](../../reference/medusa-v2-concepts.md)
- Official docs: https://docs.medusajs.com/learn/fundamentals/modules
