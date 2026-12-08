# Dockerfile for TanStack Start + Vite+ deployment
# Build context: repo root
#
# NOTES:
# 1. Build output is apps/web-vite/dist with server entry at dist/server/server.js
# 2. No build-time env vars (DPDP-compliant): All config injected at runtime
# 3. Server entry point: dist/server/server.js (exports a fetch handler)
# 4. We wrap the handler with a Node.js HTTP server (web-vite-start.mjs)
# 5. Single-stage because pnpm's symlinked node_modules don't survive cross-stage COPY

FROM node:26-alpine
RUN npm install -g pnpm@11.13.1
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

# Copy workspace root files
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc* ./
COPY patches/ patches/

# Copy app and package package.json files
COPY apps/web-vite/package.json apps/web-vite/
COPY packages/data-layer/package.json packages/data-layer/
COPY packages/ui/package.json packages/ui/

# Copy tsconfig files needed for monorepo build
COPY packages/data-layer/tsconfig.json packages/data-layer/
COPY packages/ui/tsconfig.json packages/ui/

# Install dependencies
RUN pnpm install --frozen-lockfile

# Copy all source files
COPY apps/web-vite/ apps/web-vite/
COPY packages/data-layer/ packages/data-layer/
COPY packages/ui/ packages/ui/
COPY tsconfig.base.json ./

# Build the web-vite app
RUN pnpm --filter @khanect/web-vite run build

# Copy production server wrapper
COPY infra/docker/web-vite-start.mjs ./start.mjs

EXPOSE 3000

CMD ["node", "start.mjs"]
