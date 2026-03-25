# Multi-stage Dockerfile for Next.js standalone deployment
# Build context: repo root (D:\Khanect OMNI)

FROM node:20-alpine AS base
RUN corepack enable && corepack prepare pnpm@10.12.1 --activate
WORKDIR /app

# --- Dependencies ---
# Use hoisted node-linker so COPY between stages works (pnpm symlinks break COPY --from)
FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc* ./
COPY patches/ patches/
COPY apps/web/package.json apps/web/
COPY packages/shared/package.json packages/shared/
COPY packages/api-client/package.json packages/api-client/
RUN pnpm install --frozen-lockfile --node-linker=hoisted

# --- Build shared packages ---
FROM base AS shared-builder
COPY --from=deps /app/node_modules ./node_modules
COPY packages/shared/ packages/shared/
COPY packages/api-client/ packages/api-client/
COPY tsconfig.base.json ./
RUN cd packages/shared && npx tsc && cd ../api-client && npx tsc -p tsconfig.json

# --- Build Next.js app ---
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/web/node_modules ./apps/web/node_modules
COPY --from=shared-builder /app/packages/shared/ ./packages/shared/
COPY --from=shared-builder /app/packages/api-client/ ./packages/api-client/
COPY apps/web/ apps/web/
COPY package.json pnpm-workspace.yaml tsconfig.base.json ./

# Build args for public env vars (baked into client bundle at build time).
# NEXT_PUBLIC_API_URL must stay aligned with the deploy workflows' web-env patching.
# Provide defaults so the build succeeds without secrets; override at build time
# with --build-arg when real values are available.
ARG NEXT_PUBLIC_SUPABASE_URL=http://placeholder.supabase.local
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY=placeholder-anon-key
ARG NEXT_PUBLIC_SITE_URL=https://omni.khanect.com
ARG NEXT_PUBLIC_API_URL=

ENV NEXT_PUBLIC_SUPABASE_URL=$NEXT_PUBLIC_SUPABASE_URL
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY=$NEXT_PUBLIC_SUPABASE_ANON_KEY
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_TELEMETRY_DISABLED=1

WORKDIR /app/apps/web

# Verify source files exist before building
RUN ls src/config/index.ts src/lib/config/env.ts

RUN npx next build --webpack

# --- Production runner ---
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# Copy standalone output
COPY --from=builder /app/apps/web/.next/standalone ./
COPY --from=builder /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=builder /app/apps/web/public ./apps/web/public

USER nextjs
EXPOSE 3000

CMD ["node", "apps/web/server.js"]
