# New Developer Setup Guide

Complete onboarding guide for setting up Khanect Omni Health for local development.

Verified against `package.json`, `.env.example`, and `AGENTS.md`.

---

## Use This When

- You're a new developer joining the team
- Setting up a new development machine
- Troubleshooting local development environment issues
- Need to verify your setup is complete

---

## Prerequisites

### Required Software

| Tool | Version | Install Command | Verification |
|------|---------|-----------------|--------------|
| **Node.js** | 26.13.0 (see `.nvmrc`) | [Download](https://nodejs.org/) or `nvm use` | `node --version` |
| **pnpm** | 11.13.1 (see `packageManager`) | `corepack enable` | `pnpm --version` |
| **Go** | 1.26.0 language minimum; install patched **1.26.11** or **1.27.4** | [Download](https://go.dev/dl/) | `go version` |
| **Encore CLI** | 1.57.5 | [Pinned release](https://github.com/encoredev/encore/releases/tag/v1.57.5) | `encore version` |
| **Git** | any | [Download](https://git-scm.com/) | `git --version` |

Encore 1.57.5 includes an older Go fork. Build with the verified official `encore-go1.27.3` fork selected through `ENCORE_GOROOT` before starting the daemon. CI and fresh production builds use `scripts/ci/prepare-encore-go.sh` to verify and select the fork. Do not restart a shared daemon while another build is running.

### Optional but Recommended

| Tool | Purpose | Verification |
|------|---------|--------------|
| **Docker Desktop** | Running local PostgreSQL/Redis | `docker --version` |
| **kubectl** | Kubernetes debugging | `kubectl version --client` |
| **doctl** | DigitalOcean CLI | `doctl version` |
| **VS Code** | Recommended IDE | - |

### VS Code Extensions (Recommended)

```
- Tailwind CSS IntelliSense
- oxc (oxlint/oxfmt — lint and format run via `vp lint` / `vp fmt`)
- Go
- PostgreSQL
- Kubernetes
- GitLens
```

---

## Step-by-Step Setup

### 1. Clone the Repository

```bash
git clone https://github.com/MohsinMMK/Khanect-Omni-Health.git
cd Khanect-OMNI
```

### 2. Install Dependencies

```bash
pnpm install
```

This will install all Node.js dependencies across the monorepo.

### 3. Environment Configuration

#### 3.1 Create Local Environment File

```bash
cp .env.example .env.local
```

#### 3.2 Required Environment Variables

Edit `.env.local` and set these minimum required values:

| Variable | Source | Where to Get |
|----------|--------|--------------|
| `VITE_SUPABASE_URL` | Supabase Project URL | Supabase Dashboard > Project Settings > API |
| `VITE_SUPABASE_ANON_KEY` | Supabase Anon Key | Supabase Dashboard > Project Settings > API |
| `SUPABASE_SERVICE_ROLE_KEY` | Service Role Key | Supabase Dashboard > Project Settings > API (keep secret!) |
| `SESSION_SECRET` | Generate locally | `openssl rand -hex 32` |

#### 3.3 Minimum Working Configuration

For local development, you only need:

```bash
# Supabase (Required)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# TanStack Start Session
SESSION_SECRET=$(openssl rand -hex 32)

# Site URL
VITE_SITE_URL=http://localhost:3000
```

> **Note**: The remaining environment variables in `.env.example` are for production features (AI, voice, OpenFGA, ABDM, etc.). You can leave them with placeholder values for basic local development.

### 4. Database Setup

Option A: Using Cloud Supabase (Recommended for beginners)
- Use your existing Supabase project credentials
- No local database setup needed

Option B: Using Local PostgreSQL with Docker

```bash
# Start local PostgreSQL
docker run -d \
  --name khanect-postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=khanect \
  -p 5432:5432 \
  postgres:16

# Run migrations
# (See supabase/migrations/ for SQL files)
```

### 5. Verify Setup

```bash
# Check Node.js version
node --version  # Should be 26.13.0 (matches .nvmrc)

# Check pnpm version
pnpm --version  # Should be 11.13.1

# Verify dependencies installed
pnpm list nx    # Should show nx version

# Check Go
go version      # Should show go1.26.x

# Check Encore
encore version
```

---

## Running the Application Locally

### Web Dashboard (web-vite)

```bash
# Terminal 1: Start web development server
pnpm nx run @khanect/web-vite:dev
```

The web app will be available at `http://localhost:3000`.

### Backend (Go + Encore)

```bash
# Terminal 2: Start backend services
cd services/backend
encore run
```

The backend API will be available at `http://localhost:4000`. The Encore development dashboard is at `http://localhost:9400`.

### Mobile Apps

```bash
# Patient mobile app
pnpm nx run mobile-patient:dev

# Staff mobile app
pnpm nx run mobile-staff:dev
```

> **Note**: Mobile apps require Expo CLI and either a simulator/emulator or the Expo Go app on your physical device.

---

## Verification Commands

After starting all services, run these checks:

```bash
# Full TypeScript verification
pnpm nx run-many -t lint,typecheck,test,build --all

# Go backend tests (Encore runtime required; plain `go test ./...` fails)
./scripts/test-backend.sh ./...

# Web-vite specific tests (from apps/web-vite/)
cd apps/web-vite && pnpm exec vp test --run

# Release readiness check
pnpm run preflight:release
```

---

## Common First-Time Issues

### Issue 1: "Cannot find module" errors

**Symptom**: Import errors when running `pnpm install`

**Fix**:
```bash
# Clean install
rm -rf node_modules
rm pnpm-lock.yaml
pnpm install
```

### Issue 2: Node version mismatch

**Symptom**: `Engine node is incompatible`

**Fix**:
```bash
# If using nvm
nvm install 26.13.0
nvm use 26.13.0

# Or update via official installer
# https://nodejs.org/
```

### Issue 3: Go module errors

**Symptom**: `go: module not found` when running `encore run`

**Fix**:
```bash
cd services/backend
go mod tidy
encore run
```

### Issue 4: CORS errors on login

**Symptom**: `Cross-Origin Request Blocked` when logging in locally

**Fix**: 
- Ensure `VITE_SUPABASE_URL` points to a Supabase instance that allows `http://localhost:3000`
- For cloud Supabase: Add `http://localhost:3000` to allowed origins in Supabase Dashboard > Authentication > URL Configuration
- For self-hosted: See [`30-runbooks/deployment.md`](../30-runbooks/deployment.md)

### Issue 5: "Unauthorized: No active session" in server functions

**Symptom**: Server functions return 401 errors even when logged in

**Fix**:
- Ensure `.env.local` has correct Supabase credentials
- Check that `jwtInterceptorMiddleware` is first in server function middleware chain
- Verify you're using `useQuery` with `enabled: typeof window !== 'undefined'` instead of `useSuspenseQuery` for client-only data

See [`10-system/auth-and-security.md`](../10-system/auth-and-security.md) for full auth debugging.

### Issue 6: Encore port already in use

**Symptom**: `bind: address already in use` when running `encore run`

**Fix**:
```bash
# Find and kill the process using port 9400
lsof -ti:9400 | xargs kill -9  # macOS/Linux
# or restart your terminal
```

### Issue 7: NX daemon issues

**Symptom**: Strange caching behavior or stale builds

**Fix**:
```bash
# Reset NX
pnpm nx reset

# Or stop the daemon
pnpm nx daemon --stop
```

---

## Project Structure Quick Reference

```text
Khanect-OMNI/
├── apps/
│   ├── web-vite/           # TanStack Start web dashboard
│   ├── mobile-patient/     # Expo patient app
│   └── mobile-staff/       # Expo staff app
├── packages/
│   ├── api-client/         # Mobile tRPC contract, Zod schemas
│   ├── data-layer/         # TanStack Query hooks
│   ├── shared/             # Shared utilities
│   └── ui/                 # coss ui registry components
├── services/
│   └── backend/            # Go Encore backend
├── supabase/
│   └── migrations/         # PostgreSQL migrations
├── docs/                   # Documentation
└── config/
    └── openfga/            # Authorization model
```

---

## Next Steps

1. **Read the Architecture Guide**: [`AGENTS.md`](../../AGENTS.md)
2. **Explore the API**: [`10-system/api.md`](../10-system/api.md)
3. **Understand Authentication**: [`10-system/auth-and-security.md`](../10-system/auth-and-security.md)
4. **Review UI Patterns**: [`20-design/README.md`](../20-design/README.md)

---

## Getting Help

| Resource | Link |
|----------|------|
| Troubleshooting index | [`30-runbooks/troubleshooting.md`](../30-runbooks/troubleshooting.md) |
| Auth troubleshooting | [`10-system/auth-and-security.md`](../10-system/auth-and-security.md) |
| Operations runbooks | [`30-runbooks/`](../30-runbooks/) |
| Architecture deep dive | [`docs/10-system/architecture.md`](../10-system/architecture.md) |

---

**Last Updated**: 2026-04-09  
**Verified Against**: package.json (engines), .env.example, AGENTS.md
