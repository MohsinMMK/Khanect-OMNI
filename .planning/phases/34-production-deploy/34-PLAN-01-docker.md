---
wave: 1
depends_on: []
estimated_effort: 2h
files_modified:
  - infra/docker/web-vite.Dockerfile
  - .dockerignore
autonomous: true
---

# Plan 34-01: Containerization for web-vite

## Objective

Create a production-grade, multi-stage Dockerfile for the TanStack Start + Vite+ application that produces a DPDP-compliant container image optimized for Kubernetes deployment on DOKS.

## Tasks

<task>
<id>1</id>
<description>Create web-vite Dockerfile with multi-stage build</description>
<read_first>
- infra/docker/web.Dockerfile (reference pattern for Next.js)
- apps/web-vite/package.json (dependencies and scripts)
- apps/web-vite/vite.config.ts (build configuration)
- .planning/phases/34-production-deploy/34-RESEARCH.md (Vinxi/Nitro deployment patterns)
</read_first>
<action>
Create `infra/docker/web-vite.Dockerfile` with the following multi-stage structure:

Stage 1 (base): Use `node:20-alpine`, enable corepack, prepare pnpm@10.12.1, set WORKDIR /app

Stage 2 (deps): Copy package.json, pnpm-lock.yaml, pnpm-workspace.yaml, .npmrc* from root. Copy apps/web-vite/package.json to apps/web-vite/. Copy packages/*/package.json for all workspace packages (packages/data-layer, packages/ui). Copy patches/ directory. Run `pnpm install --frozen-lockfile`

Stage 3 (builder): Copy all source files from root. Run `pnpm --filter @khanect/web-vite run build` which executes `tsc --noEmit && vp build`. The build outputs to `apps/web-vite/.output/` with Nitro server bundle at `.output/server/index.mjs`

Stage 4 (runner): Use `node:20-alpine`, WORKDIR /app, ENV NODE_ENV=production, ENV PORT=3000. Copy only the `.output/` directory from builder stage: `COPY --from=builder /app/apps/web-vite/.output ./.output`. EXPOSE 3000. CMD ["node", ".output/server/index.mjs"]

Add comments documenting: (1) Output structure differs from Next.js (.output/ vs .next/standalone), (2) No build-time env vars - all runtime injected for DPDP compliance, (3) Nitro server entry point location
</action>
<acceptance_criteria>
- `infra/docker/web-vite.Dockerfile` exists with 4 stages named base, deps, builder, runner
- File contains `FROM node:20-alpine` in base and runner stages
- File contains `corepack enable && corepack prepare pnpm@10.12.1 --activate`
- File copies workspace package.json files for data-layer and ui packages
- File runs `pnpm --filter @khanect/web-vite run build` in builder stage
- File copies from `/app/apps/web-vite/.output` in runner stage
- File exposes port 3000 and uses CMD `["node", ".output/server/index.mjs"]`
- File contains no ARG instructions for environment variables (DPDP-compliant runtime injection)
</acceptance_criteria>
</task>

<task>
<id>2</id>
<description>Optimize .dockerignore for web-vite build context</description>
<read_first>
- .dockerignore (existing root dockerignore)
- apps/web-vite/.gitignore (what's excluded from the app)
</read_first>
<action>
Create/update `.dockerignore` at repository root with these entries specific to web-vite builds:

```
# Build outputs
apps/web-vite/.output/
apps/web-vite/dist/
apps/web-vite/node_modules/

# Development files
**/.git/
**/.github/
**/node_modules/
**/.env*
**/*.log

# Test files (keep for potential test-in-docker scenarios)
# **/*.test.ts
# **/*.test.tsx

# Documentation
**/*.md
docs/
.planning/

# IDE
**/.vscode/
**/.idea/
**/.cursor/

# OS
**/.DS_Store
**/Thumbs.db

# Mobile apps (not needed for web-vite build)
apps/mobile-patient/
apps/mobile-staff/

# Backend services (not needed for web-vite build)
services/backend/
```

Ensure the file excludes mobile apps and backend services to minimize build context size while preserving necessary workspace files.
</action>
<acceptance_criteria>
- `.dockerignore` exists at repository root
- File excludes `apps/web-vite/.output/` and `apps/web-vite/dist/`
- File excludes `apps/mobile-patient/` and `apps/mobile-staff/`
- File excludes `services/backend/`
- File excludes common dev files (.git, .env*, *.log, .vscode/, .idea/)
</acceptance_criteria>
</task>

<task>
<id>3</id>
<description>Build and verify Docker image locally</description>
<read_first>
- infra/docker/web-vite.Dockerfile (created in task 1)
- .dockerignore (created in task 2)
</read_first>
<action>
Build the Docker image locally to verify the Dockerfile works:

```bash
docker build -f infra/docker/web-vite.Dockerfile -t khanect-web-vite:test .
```

Verify the build completes without errors. Check that the image size is under 200MB (target: <100MB for runner stage):

```bash
docker images khanect-web-vite:test --format "{{.Size}}"
```

Run the container locally to verify it starts:

```bash
docker run -p 3000:3000 -e PORT=3000 -e NODE_ENV=production khanect-web-vite:test
```

Test that the server responds (in another terminal):

```bash
curl http://localhost:3000
```

Stop the container after verification.
</action>
<acceptance_criteria>
- `docker build` completes without errors
- Image size is under 200MB (verified with docker images command)
- Container starts successfully with `docker run`
- curl to localhost:3000 returns HTTP response (200 or 404 if no root route)
</acceptance_criteria>
</task>

## Verification Criteria

1. **Image Build**: Dockerfile builds successfully without build-time env vars
2. **Image Size**: Runner stage image is under 200MB (target <100MB)
3. **Server Startup**: Container starts and serves requests on port 3000
4. **No Secrets**: No secrets or sensitive data in image layers
5. **DPDP Compliance**: No build-time environment variable injection

## Must-Haves for Goal-Backward Verification

- [ ] Multi-stage Dockerfile exists at `infra/docker/web-vite.Dockerfile`
- [ ] Image builds successfully with `docker build -f infra/docker/web-vite.Dockerfile`
- [ ] Container runs and responds to HTTP requests
- [ ] Image size is optimized for Kubernetes (<200MB)
- [ ] No build-time env vars (DPDP-compliant runtime injection pattern)
