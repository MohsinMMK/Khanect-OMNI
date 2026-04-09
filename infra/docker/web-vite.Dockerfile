# Multi-stage Dockerfile for TanStack Start + Vite+ deployment
# Build context: repo root
#
# NOTES:
# 1. Current build output is apps/web-vite/dist with a server entry at
#    dist/server/server.js and client assets under dist/client
# 2. No build-time env vars (DPDP-compliant): All configuration injected at runtime
#    This ensures secrets are never baked into image layers
# 3. Server entry point: dist/server/server.js

# --- Base stage ---
FROM node:20-alpine AS base
RUN corepack enable && corepack prepare pnpm@10.33.0 --activate
WORKDIR /app

# --- Dependencies ---
FROM base AS deps
# Copy workspace root files
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc* ./
COPY patches/ patches/

# Copy app package.json
COPY apps/web-vite/package.json apps/web-vite/

# Copy workspace package.json files for packages that web-vite depends on
COPY packages/data-layer/package.json packages/data-layer/
COPY packages/ui/package.json packages/ui/

# Install dependencies with frozen lockfile for reproducible builds
RUN pnpm install --frozen-lockfile

# --- Builder ---
FROM base AS builder
# Copy node_modules from deps stage
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/web-vite/node_modules ./apps/web-vite/node_modules
COPY --from=deps /app/packages/ui/node_modules ./packages/ui/node_modules
COPY --from=deps /app/packages/data-layer/node_modules ./packages/data-layer/node_modules

# Copy all source files
COPY apps/web-vite/ apps/web-vite/
COPY packages/data-layer/ packages/data-layer/
COPY packages/ui/ packages/ui/
COPY package.json pnpm-workspace.yaml tsconfig.base.json ./

# Build the web-vite app
# This runs: tsc --noEmit && vp build
# Output goes to apps/web-vite/dist/
RUN pnpm --filter @khanect/web-vite run build

# --- Production runner ---
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

# Copy the built app bundle
COPY --from=builder /app/apps/web-vite/dist ./dist

EXPOSE 3000

CMD ["node", "dist/server/server.js"]
