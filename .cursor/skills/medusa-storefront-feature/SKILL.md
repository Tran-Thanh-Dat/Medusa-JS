---
name: medusa-storefront-feature
description: >-
  Adds a Next.js App Router storefront feature under apps/storefront for the
  Vietnam POC (default countryCode vn). Use when adding pages, product UI,
  cart/checkout UX, or server data helpers in src/lib/data.
---

# Medusa Storefront Feature

## Routing note (this POC)

Prefer `/vn/...` paths. Keep data in `src/lib/data` with `"use server"`. Do not hard-code secrets; publishable key comes from `.env.local`.


## Feature checklist

```
- [ ] Step 1: Create data functions in lib/data/
- [ ] Step 2: Create UI module (templates + components)
- [ ] Step 3: Create route in app/
- [ ] Step 4: (Optional) Add loading skeleton
- [ ] Step 5: Verify caching and revalidation
```

## Step 1: Data layer

File: `apps/storefront/src/lib/data/blog.ts`

```ts
"use server"

import { sdk } from "@lib/config"
import { getCacheOptions } from "@lib/data/cookies"

export async function listPosts() {
  const next = { ...(await getCacheOptions("blog")) }

  return sdk.client.fetch<{ posts: Post[] }>("/store/blog", {
    method: "GET",
    next,
    cache: "force-cache",
  })
}

export async function getPost(id: string) {
  const next = { ...(await getCacheOptions(`blog-${id}`)) }

  return sdk.client.fetch<{ post: Post }>(`/store/blog/${id}`, {
    method: "GET",
    next,
    cache: "force-cache",
  })
}
```

For mutations, use typed SDK methods and revalidate:

```ts
"use server"

import { revalidateTag } from "next/cache"
import { getCacheTag } from "@lib/data/cookies"

export async function createReview(productId: string, data: ReviewInput) {
  const result = await sdk.client.fetch("/store/reviews", {
    method: "POST",
    body: data,
  })

  const tag = await getCacheTag(`products-${productId}`)
  revalidateTag(tag)

  return result
}
```

## Step 2: UI module

```
apps/storefront/src/modules/blog/
├── templates/
│   ├── index.tsx              # Blog listing page template
│   └── blog-post.tsx          # Single post template
└── components/
    ├── post-preview/
    │   └── index.tsx
    └── post-content/
        └── index.tsx
```

Template example:

```tsx
// modules/blog/templates/index.tsx
import { PostPreview } from "@modules/blog/components/post-preview"
import { Post } from "@lib/data/blog"

type BlogTemplateProps = {
  posts: Post[]
}

export default function BlogTemplate({ posts }: BlogTemplateProps) {
  return (
    <div className="content-container py-6">
      <h1 className="text-2xl-semi mb-8">Blog</h1>
      <ul className="grid grid-cols-1 w-full small:grid-cols-3 gap-x-6 gap-y-8">
        {posts.map((post) => (
          <li key={post.id}>
            <PostPreview post={post} />
          </li>
        ))}
      </ul>
    </div>
  )
}
```

## Step 3: Route

File: `apps/storefront/src/app/[countryCode]/(main)/blog/page.tsx`

```tsx
import { listPosts } from "@lib/data/blog"
import BlogTemplate from "@modules/blog/templates"

export default async function BlogPage() {
  const { posts } = await listPosts()

  return <BlogTemplate posts={posts} />
}
```

For dynamic routes: `blog/[id]/page.tsx`

```tsx
import { getPost } from "@lib/data/blog"
import BlogPostTemplate from "@modules/blog/templates/blog-post"
import { notFound } from "next/navigation"

type Props = { params: Promise<{ countryCode: string; id: string }> }

export default async function BlogPostPage({ params }: Props) {
  const { id } = await params
  const { post } = await getPost(id)

  if (!post) notFound()

  return <BlogPostTemplate post={post} />
}
```

## Step 4: Loading skeleton (optional)

File: `apps/storefront/src/app/[countryCode]/(main)/blog/loading.tsx`

Use components from `@modules/skeletons/` for consistent loading UI.

## Rules to follow

- **Never** call SDK from client components — always go through `lib/data/`
- **Never** call SDK from middleware — use raw `fetch` in Edge runtime
- Keep pages thin — delegate to templates in `modules/`
- Use existing module patterns (see `modules/products/`, `modules/store/`)
- All URLs must be under `[countryCode]/` prefix

## Reference

- [Storefront rule](../../rules/medusa-storefront.mdc)
- [Project structure](../../reference/project-structure.md)
- Official docs: https://docs.medusajs.com/resources/storefront-development
