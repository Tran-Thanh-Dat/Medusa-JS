---
name: medusa-workflow
description: Creates a Medusa v2 workflow with steps for orchestrating business logic. Use when the user asks to create a workflow, add workflow steps, orchestrate multi-step operations, or implement business logic with rollback support.
---

# Medusa Workflow

## When to use

- Multi-step business operations (create order + send email + update inventory)
- Logic that needs rollback/compensation on failure
- Reusable operations called from routes, subscribers, or jobs

## Workflow checklist

```
- [ ] Step 1: Define workflow steps
- [ ] Step 2: Compose workflow
- [ ] Step 3: Export workflow
- [ ] Step 4: Execute from route/subscriber/job
```

## Step 1: Define steps

File: `apps/backend/src/workflows/<name>/steps/<step-name>.ts`

```ts
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"

type CreatePostInput = {
  title: string
  content?: string
}

export const createPostStep = createStep(
  "create-post",
  async (input: CreatePostInput, { container }) => {
    const blogService = container.resolve("blog")
    const post = await blogService.createPosts(input)

    return new StepResponse(post, post.id)
  },
  async (postId, { container }) => {
    const blogService = container.resolve("blog")
    await blogService.deletePosts(postId)
  }
)
```

The third argument is the **compensation function** (rollback).

## Step 2: Compose workflow

File: `apps/backend/src/workflows/<name>/index.ts`

```ts
import {
  createWorkflow,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { createPostStep } from "./steps/create-post"

type CreatePostWorkflowInput = {
  title: string
  content?: string
}

const createPostWorkflow = createWorkflow(
  "create-post",
  (input: CreatePostWorkflowInput) => {
    const post = createPostStep(input)
    return new WorkflowResponse(post)
  }
)

export default createPostWorkflow
```

## Step 3: Execute from API route

```ts
import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import createPostWorkflow from "../../../workflows/create-post"

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const { result } = await createPostWorkflow(req.scope).run({
    input: {
      title: req.body.title,
      content: req.body.content,
    },
  })

  res.json({ post: result })
}
```

## Prefer core-flows

Before creating a custom workflow, check if `@medusajs/medusa/core-flows` already provides one:

```ts
import { createProductsWorkflow } from "@medusajs/medusa/core-flows"

const { result } = await createProductsWorkflow(container).run({
  input: { products: [...] },
})
```

See `apps/backend/src/migration-scripts/initial-data-seed.ts` for examples.

## Reference

- Backend README: `apps/backend/src/workflows/README.md`
- [Medusa v2 concepts](../../reference/medusa-v2-concepts.md)
- Official docs: https://docs.medusajs.com/learn/fundamentals/workflows
