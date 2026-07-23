FROM node:20-alpine AS base
RUN corepack enable && corepack prepare pnpm@10.11.1 --activate

FROM base AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json ./
COPY apps/backend/package.json ./apps/backend/
RUN pnpm install --frozen-lockfile --filter @dtc/backend...

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/backend/node_modules ./apps/backend/node_modules
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json ./
COPY apps/backend ./apps/backend
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/backend/node_modules ./apps/backend/node_modules
WORKDIR /app/apps/backend
ENV NODE_ENV=production
RUN pnpm build

# Isolate standalone server (official Medusa deploy: install from .medusa/server)
RUN mkdir -p /out \
  && cp -R /app/apps/backend/.medusa/server/. /out/

WORKDIR /out
# Faster, non-interactive npm; log progress so we can detect hangs
ENV npm_config_fund=false \
    npm_config_audit=false \
    npm_config_progress=true \
    npm_config_fetch_retries=5 \
    npm_config_fetch_retry_maxtimeout=120000 \
    npm_config_maxsockets=20
RUN npm install --omit=dev --loglevel info

FROM base AS runner
WORKDIR /app
# Runtime for this POC is TEST/STAGING (HTTP localhost). Build stage above still
# uses NODE_ENV=production so Medusa emits .medusa/server. Override via compose/.env.
ENV NODE_ENV=development
ENV APP_ENV=staging
RUN apk add --no-cache wget
COPY --from=builder /out ./
EXPOSE 9000
CMD ["npm", "run", "start"]
