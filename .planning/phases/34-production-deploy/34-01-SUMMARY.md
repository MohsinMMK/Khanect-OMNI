# Plan 34-01 Summary: Containerization for web-vite

**Status:** ✅ Complete (pending local Docker build verification)
**Date:** 2026-03-29
**Plan:** 34-01-docker.md

## Tasks Completed

### Task 1: Create web-vite Dockerfile with multi-stage build ✅

**File:** `infra/docker/web-vite.Dockerfile`

Created a production-grade, multi-stage Dockerfile with 4 stages:

| Stage | Purpose | Base Image |
|-------|---------|------------|
| base | Foundation with pnpm setup | node:20-alpine |
| deps | Dependency installation | base |
| builder | Build the application | base |
| runner | Production runtime | node:20-alpine |

**Key Features:**
- Uses `node:20-alpine` for minimal attack surface
- pnpm@10.12.1 with corepack for reproducible package management
- Copies workspace dependencies: `@khanect/data-layer` and `@khanect/ui`
- Runs `pnpm --filter @khanect/web-vite run build` for app compilation
- Outputs Nitro server bundle to `.output/server/index.mjs`
- **DPDP Compliant:** No ARG instructions - all env vars injected at runtime
- Comments document the differences from Next.js deployment pattern

**Acceptance Criteria Met:**
- ✅ 4 stages named base, deps, builder, runner
- ✅ `FROM node:20-alpine` in base and runner stages
- ✅ `corepack enable && corepack prepare pnpm@10.12.1 --activate`
- ✅ Copies workspace package.json files for data-layer and ui packages
- ✅ Runs `pnpm --filter @khanect/web-vite run build` in builder stage
- ✅ Copies from `/app/apps/web-vite/.output` in runner stage
- ✅ Exposes port 3000 and uses CMD `["node", ".output/server/index.mjs"]`
- ✅ No ARG instructions (DPDP-compliant runtime injection)

---

### Task 2: Optimize .dockerignore for web-vite build context ✅

**File:** `.dockerignore`

Updated with comprehensive exclusions to minimize build context:

**Build outputs excluded:**
- `apps/web-vite/.output/`
- `apps/web-vite/dist/`
- `apps/web-vite/node_modules/`

**Development files excluded:**
- `.git/`, `.github/`, `node_modules/`
- `.env*`, `*.log`, IDE configs (`.vscode/`, `.idea/`, `.cursor/`)

**Application exclusions (not needed for web-vite):**
- `apps/mobile-patient/`
- `apps/mobile-staff/`
- `services/backend/`

**Documentation and planning:**
- `**/*.md`, `docs/`, `.planning/`, `.claude`, `.agents`

**Acceptance Criteria Met:**
- ✅ `.dockerignore` exists at repository root
- ✅ Excludes `apps/web-vite/.output/` and `apps/web-vite/dist/`
- ✅ Excludes `apps/mobile-patient/` and `apps/mobile-staff/`
- ✅ Excludes `services/backend/`
- ✅ Excludes common dev files (.git, .env*, *.log, .vscode/, .idea/)

---

### Task 3: Build and verify Docker image locally ⚠️

**Status:** Skipped - Docker daemon not available in this environment

**Verification steps that would be run:**

```bash
# Build the image
docker build -f infra/docker/web-vite.Dockerfile -t khanect-web-vite:test .

# Check image size
docker images khanect-web-vite:test --format "{{.Size}}"
# Target: <200MB (ideally <100MB for runner stage)

# Run container locally
docker run -p 3000:3000 -e PORT=3000 -e NODE_ENV=production khanect-web-vite:test

# Test endpoint
curl http://localhost:3000
```

**Note:** Local Docker verification should be performed on a machine with Docker available before deploying to staging.

---

## Git Commits

| Commit | Message | Files |
|--------|---------|-------|
| `8d1a0df9d` | chore(docker): optimize .dockerignore for web-vite builds | `.dockerignore` |
| `<new>` | feat(infra): add multi-stage Dockerfile for web-vite | `infra/docker/web-vite.Dockerfile` |

---

## Verification Checklist

| Criteria | Status | Notes |
|----------|--------|-------|
| Image Build | ⚠️ | Dockerfile structure verified; build test needs Docker environment |
| Image Size | ⚠️ | Expected <200MB (runner stage) - verify with `docker images` |
| Server Startup | ⚠️ | CMD uses correct Nitro entry point `.output/server/index.mjs` |
| No Secrets | ✅ | No ARG instructions; runtime env injection only |
| DPDP Compliance | ✅ | No build-time environment variable injection |

---

## Artifacts Created

1. `infra/docker/web-vite.Dockerfile` - Multi-stage production Dockerfile
2. `.dockerignore` - Optimized build context exclusions
3. `.planning/phases/34-production-deploy/34-01-SUMMARY.md` - This document

---

## Next Steps

1. **Local verification** (on Docker-enabled machine):
   ```bash
   docker build -f infra/docker/web-vite.Dockerfile -t khanect-web-vite:test .
   docker run -p 3000:3000 khanect-web-vite:test
   ```

2. **Integration with CI/CD** (Plan 34-05):
   - Add Docker build step to GitHub Actions
   - Push to DigitalOcean Container Registry
   - Integrate with Kubernetes deployment manifests

3. **Health endpoints** (Plan 34-04):
   - Add `/api/health` and `/api/ready` endpoints
   - Include Supabase connectivity checks

---

## Technical Notes

### Output Structure Difference from Next.js

| Aspect | Next.js (web) | TanStack Start (web-vite) |
|--------|---------------|---------------------------|
| Build output | `.next/standalone/` | `.output/` |
| Server entry | `apps/web/server.js` | `.output/server/index.mjs` |
| Bundler | Webpack | Vite + Nitro |
| Static files | `.next/static/` | `.output/public/` (inlined) |

### DPDP Compliance

The Dockerfile follows DPDP Act 2023 compliance by:
- Not baking any secrets or environment variables at build time
- Using runtime injection for all configuration
- No secrets in image layers (inspect with `docker history`)
- All sensitive data passed via Kubernetes Secrets at deployment
