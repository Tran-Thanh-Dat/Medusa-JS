FROM node:20-alpine AS base
RUN corepack enable && corepack prepare pnpm@10.11.1 --activate

FROM base AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/storefront/package.json ./apps/storefront/
RUN pnpm install --frozen-lockfile --filter @dtc/storefront...

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/storefront/node_modules ./apps/storefront/node_modules
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/storefront/package.json ./apps/storefront/package.json
COPY apps/storefront ./apps/storefront
# Restore workspace node_modules after COPY (host node_modules excluded by dockerignore)
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/storefront/node_modules ./apps/storefront/node_modules

ARG NEXT_PUBLIC_MEDUSA_BACKEND_URL=http://localhost:9000
ARG NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY
ARG NEXT_PUBLIC_DEFAULT_REGION=vn
ARG NEXT_PUBLIC_BASE_URL=http://localhost:8000

ENV NEXT_PUBLIC_MEDUSA_BACKEND_URL=$NEXT_PUBLIC_MEDUSA_BACKEND_URL
ENV NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=$NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY
ENV NEXT_PUBLIC_DEFAULT_REGION=$NEXT_PUBLIC_DEFAULT_REGION
ENV NEXT_PUBLIC_BASE_URL=$NEXT_PUBLIC_BASE_URL

WORKDIR /app/apps/storefront
RUN pnpm build

FROM base AS runner
WORKDIR /app/apps/storefront
ENV NODE_ENV=production

COPY --from=builder /app/apps/storefront/.next ./.next
COPY --from=builder /app/apps/storefront/public ./public
COPY --from=builder /app/apps/storefront/package.json ./
COPY --from=builder /app/apps/storefront/next.config.js ./
COPY --from=builder /app/apps/storefront/check-env-variables.js ./
COPY --from=builder /app/node_modules /app/node_modules
COPY --from=builder /app/apps/storefront/node_modules ./node_modules

EXPOSE 8000
CMD ["pnpm", "start"]
