# Khanect OMNI Health - Technology Stack

> Comprehensive documentation of all technologies, frameworks, and tools used in the Khanect OMNI Health platform.

## Table of Contents

1. [Languages](#1-languages)
2. [Runtime](#2-runtime)
3. [Package Manager](#3-package-manager)
4. [Monorepo Tools](#4-monorepo-tools)
5. [Frameworks](#5-frameworks)
6. [Key Dependencies](#6-key-dependencies)
7. [Configuration Files](#7-configuration-files)
8. [Development Tools](#8-development-tools)
9. [Testing Stack](#9-testing-stack)
10. [Build & Deployment](#10-build--deployment)

---

## 1. Languages

### TypeScript 5.9.3
- **Usage:** Primary language for web frontend, mobile apps, and shared packages
- **Location:** `package.json` (root devDependencies)
- **Configuration:** `tsconfig.base.json` (workspace-wide path mapping)
- **Features:** Strict mode enabled, path aliases for monorepo packages

**Path Mappings:**
```json
"@khanect/shared": ["packages/shared/src/index.ts"]
"@khanect/shared/*": ["packages/shared/src/*"]
"@khanect/api-client": ["packages/api-client/src/index.ts"]
"@khanect/api-client/*": ["packages/api-client/src/*"]
```

### Go 1.24.1
- **Usage:** Backend microservices and AI agent service
- **Location:** `services/backend/go.mod`
- **Framework:** Encore.go v1.52.1
- **Module:** `module backend`

**Key Go Dependencies:**
- `encore.dev v1.52.1` - Backend framework
- `github.com/firebase/genkit/go v1.4.0` - AI/ML framework
- `github.com/golang-jwt/jwt/v5 v5.2.0` - JWT authentication
- `github.com/redis/go-redis/v9 v9.18.0` - Redis client
- `github.com/prometheus/client_golang v1.23.2` - Metrics

### SQL
- **Usage:** Database migrations and schema definitions
- **Locations:**
  - `supabase/migrations/*.sql` - Shared migrations (28 files)
  - `services/backend/*/migrations/*.sql` - Per-service Encore migrations
- **PostgreSQL Version:** 16.8 (CloudNativePG)

---

## 2. Runtime

### Node.js
- **Version:** 20.11.0 (specified in `.nvmrc`)
- **Usage:** Web application runtime, build tools, scripts
- **CI Version:** Node.js 22 (GitHub Actions)

**Environment Variables:**
```bash
NODE_OPTIONS="--max-old-space-size=2560"
NEXT_BUILD_WORKERS="2"
NEXT_TURBO="1"
NEXT_GENERATE_SOURCEMAP="false"
```

### Go Runtime
- **Version:** 1.24.1
- **Framework:** Encore.go v1.52.1
- **Architecture:** Modular monolith with service separation

**Backend Services:**
| Service | Path | Purpose |
|---------|------|---------|
| agent | `services/backend/agent/` | AI voice agent & Genkit integration |
| auth | `services/backend/auth/` | Authentication & JWT validation |
| tenant | `services/backend/tenant/` | Multi-tenant context management |
| rbac | `services/backend/rbac/` | Role-based access control |
| patients | `services/backend/patients/` | Patient management |
| appointments | `services/backend/appointments/` | Scheduling & booking |
| billing | `services/backend/billing/` | Invoicing & payments |
| inventory | `services/backend/inventory/` | Medical inventory |
| reports | `services/backend/reports/` | Analytics & reporting |
| abdm | `services/backend/abdm/` | ABDM (Ayushman Bharat) integration |
| jobs | `services/backend/jobs/` | Background job processing |
| security | `services/backend/security/` | JWT validation & replay protection |
| observability | `services/backend/observability/` | Metrics & logging |

---

## 3. Package Manager

### pnpm 10+
- **Lock File:** `pnpm-lock.yaml`
- **Workspace Config:** `pnpm-workspace.yaml`
- **Store Directory:** `/root/.local/share/pnpm/store` (CI)

**Workspace Configuration:**
```yaml
packages:
  - apps/*
  - packages/*
```

**Workspace Packages:**
| Package | Path | Type | Dependencies |
|---------|------|------|--------------|
| @khanect/web | `apps/web/` | Next.js application | 40+ production deps |
| @khanect/mobile-patient | `apps/mobile-patient/` | Expo/React Native | 25+ dependencies |
| @khanect/mobile-staff | `apps/mobile-staff/` | Expo/React Native | 20+ dependencies |
| @khanect/api-client | `packages/api-client/` | Shared tRPC client | tRPC, Zod |
| @khanect/shared | `packages/shared/` | Shared utilities | Supabase, Zod |

**Key pnpm Features Used:**
- Workspace protocol (`workspace:*`) for internal dependencies
- Frozen lockfile in CI (`--frozen-lockfile`)
- Offline preference (`--prefer-offline`)

---

## 4. Monorepo Tools

### Nx 22.5.4
- **Configuration:** `nx.json`
- **Purpose:** Task orchestration, caching, affected builds
- **Default Base:** `main` branch

**Nx Configuration:**
```json
{
  "defaultBase": "main",
  "namedInputs": {
    "default": ["{projectRoot}/**/*", "sharedGlobals"],
    "production": ["default", "!{projectRoot}/**/*.test.ts", "..."]
  },
  "targetDefaults": {
    "build": { "cache": true, "dependsOn": ["^build"] },
    "lint": { "cache": true },
    "test": { "cache": true },
    "typecheck": { "cache": true }
  }
}
```

**Nx Commands:**
```bash
pnpm nx run-many -t lint,typecheck,test,build --all
pnpm nx affected -t build --base=origin/main --head=HEAD
pnpm exec nx run-many -t lint --all --exclude=backend --parallel=2
```

**Build Optimization:**
- Parallel execution (2 workers)
- Remote caching disabled on self-hosted runners (persistent volumes)
- Affected builds reduce CI time by ~57%

---

## 5. Frameworks

### Next.js 16.1.6
- **Location:** `apps/web/package.json`
- **React Version:** 19.2.4
- **Features:** App Router, Server Components, tRPC integration

**Next.js Configuration:**
- Custom build command via `scripts/run-web-command.mjs`
- Webpack build (`--webpack` flag)
- Output: `apps/web/.next/`
- Regions: `bom1` (Mumbai) for Vercel

**Scripts:**
```bash
dev: node ../../scripts/run-web-command.mjs dev
build: node ../../scripts/run-web-command.mjs build
build:deploy: pnpm run preflight:runtime:deploy && node ../../scripts/run-web-command.mjs build
```

### React 19.2.4
- **Web:** React 19.2.4 with React DOM 19.2.4
- **Compiler:** babel-plugin-react-compiler 19.0.0-beta-af1b7da-20250417
- **Mobile:** React 19.2.4 (shared across web and mobile)

### Expo 55.0.5
- **Location:** `apps/mobile-patient/package.json`, `apps/mobile-staff/package.json`
- **React Native:** 0.83.2
- **Router:** expo-router ~55.0.4

**Expo Features:**
- `expo-secure-store` - Encrypted local storage
- `expo-local-authentication` - Biometric auth
- `expo-notifications` - Push notifications
- `expo-camera` / `expo-barcode-scanner` - Staff app scanning
- `expo-av` - Audio/video (patient app)

### Encore.go v1.52.1
- **Location:** `services/backend/go.mod`
- **Framework:** `encore.dev v1.52.1`
- **Architecture:** Service-based with auto-generated API clients

**Encore Features:**
- Service definitions with `encore.app`
- Auto-generated clients (`encore.gen.go` files)
- Built-in observability and tracing
- Infrastructure-as-code support

### tRPC v11.12.0
- **Client:** `@trpc/client ^11.12.0`
- **Server:** `@trpc/server ^11.12.0`
- **React Query:** `@trpc/react-query ^11.12.0`

**tRPC Routers Location:**
- `apps/web/src/server/trpc/routers/schedule.ts`
- `apps/web/src/server/trpc/routers/mobile.ts`
- `apps/web/src/server/trpc/routers/abdm.ts`

---

## 6. Key Dependencies

### Database & Storage

| Package | Version | Purpose | Location |
|---------|---------|---------|----------|
| @supabase/supabase-js | ^2.99.0 | Supabase client | web, mobile, shared |
| @supabase/ssr | ^0.9.0 | Server-side rendering | web |
| @supabase/realtime-js | ^2.11.0 | Realtime subscriptions | shared |
| @nozbe/watermelondb | ^0.28.0 | Local SQLite (mobile) | mobile-* |
| ioredis | ^5.10.0 | Redis client (web) | web |
| go-redis/v9 | v9.18.0 | Redis client (Go) | backend |

### UI Framework

| Package | Version | Purpose | Location |
|---------|---------|---------|----------|
| @base-ui-components/react | 1.0.0-rc.0 | Base UI primitives | web |
| @base-ui/react | ^1.2.0 | Base UI components | web |
| tailwindcss | ^4.2.1 | CSS framework | web, mobile |
| @tailwindcss/postcss | ^4 | PostCSS integration | web |
| tw-animate-css | ^1.4.0 | Tailwind animations | web |
| class-variance-authority | ^0.7.1 | Component variants | web |
| clsx | ^2.1.1 | Conditional classes | web |
| tailwind-merge | ^3.5.0 | Class deduplication | web |
| shadcn | ^4.0.3 | shadcn/ui CLI | web |

### AI & ML

| Package | Version | Purpose | Location |
|---------|---------|---------|----------|
| firebase/genkit/go | v1.4.0 | AI framework | backend |
| @ai-sdk/react | ^3.0.118 | AI SDK React | web |
| @ai-sdk/openai-compatible | ^2.0.35 | OpenAI-compatible | web |
| ai | ^6.0.116 | Vercel AI SDK | web |

### Animation & Charts

| Package | Version | Purpose | Location |
|---------|---------|---------|----------|
| framer-motion | ^12.35.2 | Animations | web |
| gsap | ^3.14.2 | Advanced animations | web |
| recharts | ^3.8.0 | Data visualization | web |
| react-native-reanimated | 4.2.2 | Mobile animations | mobile-* |

### Forms & Validation

| Package | Version | Purpose | Location |
|---------|---------|---------|----------|
| zod | ^4.3.6 | Schema validation | all packages |
| react-day-picker | ^9.14.0 | Date picker | web |
| date-fns | ^4.1.0 | Date utilities | all packages |
| cmdk | ^1.1.1 | Command palette | web |

### Icons

| Package | Version | Purpose | Location |
|---------|---------|---------|----------|
| @phosphor-icons/react | ^2.1.10 | Primary icon set | web |
| lucide-react | ^0.577.0 | Secondary icons | web |
| @tabler/icons-react | ^3.40.0 | Tertiary icons | web |
| @remixicon/react | ^4.9.0 | Remix icons | web |
| lucide-react-native | ^0.454.0 | Mobile icons | mobile-* |

### Drag & Drop

| Package | Version | Purpose | Location |
|---------|---------|---------|----------|
| @dnd-kit/core | ^6.3.1 | Drag and drop core | web |
| @dnd-kit/sortable | ^10.0.0 | Sortable lists | web |
| @dnd-kit/utilities | ^3.2.2 | DnD utilities | web |

### Monitoring

| Package | Version | Purpose | Location |
|---------|---------|---------|----------|
| @sentry/nextjs | ^10.43.0 | Error tracking | web |

---

## 7. Configuration Files

### Root Configuration

| File | Purpose | Lines |
|------|---------|-------|
| `package.json` | Root package definition, scripts | 48 |
| `pnpm-workspace.yaml` | Workspace package patterns | 3 |
| `nx.json` | Nx monorepo configuration | 57 |
| `tsconfig.base.json` | TypeScript path mappings | 19 |
| `vitest.config.ts` | Test configuration | 27 |
| `.nvmrc` | Node.js version lock | 1 |
| `vercel.json` | Vercel deployment config | 21 |

### Environment Configuration

| File | Purpose | Variables |
|------|---------|-----------|
| `.env.example` | Template for all env vars | 25+ vars |
| `.env.local` | Local development secrets | Supabase, Redis |
| `.env.infra` | Infrastructure secrets | K8s, DB, ABDM |

### App-Specific Configuration

**Web (`apps/web/`):**
- `package.json` - Dependencies and scripts
- `tsconfig.json` - TypeScript config
- `next.config.ts` / `next.config.js` - Next.js configuration
- `tailwind.config.ts` - Tailwind v4 config
- `postcss.config.mjs` - PostCSS with Tailwind v4
- `eslint.config.mjs` - ESLint flat config
- `components.json` - shadcn/ui configuration

**Backend (`services/backend/`):**
- `go.mod` / `go.sum` - Go dependencies
- `encore.app` - Encore application config
- `project.json` - Encore project metadata
- `infra-config.staging.json` - Infrastructure template

---

## 8. Development Tools

### Linting & Formatting
- **ESLint:** ^10.0.3 (root), ^9 (web)
- **eslint-config-next:** 16.1.6
- Configuration: `eslint.config.mjs` (flat config)

### Type Checking
- **TypeScript:** ^5.9.3
- Command: `tsc --noEmit`

### Build Scripts

**Root Scripts (`package.json`):**
```bash
dev: node scripts/run-web-command.mjs dev
build: node scripts/build-hostinger.mjs
build:nx: nx run-many -t build --all --exclude=backend
preflight:release: node scripts/preflight-release-readiness.mjs --surface=all --mode=report
```

**Web-Specific Scripts (`apps/web/package.json`):**
```bash
lint:layout: node ../../scripts/check-layout-spacing.mjs
audit:shadcn: node ../../scripts/audit-shadcn-compliance.mjs
audit:hardcoded: node ../../scripts/audit-hardcoded-values.mjs
preflight:runtime: node ../../scripts/preflight-web-runtime.mjs --mode=verify
```

---

## 9. Testing Stack

### Vitest 4.0.18
- **Configuration:** `vitest.config.ts` (root)
- **Environment:** jsdom
- **Coverage:** v8 provider

**Vitest Configuration:**
```typescript
export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['packages/**/*.test.ts', 'apps/**/*.test.ts', 'tests/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html']
    }
  }
});
```

### Testing Libraries

| Package | Version | Purpose |
|---------|---------|---------|
| @testing-library/react | ^16.0.0 | React component testing |
| @testing-library/jest-dom | ^6.6.0 | DOM assertions |
| @playwright/test | ^1.58.2 | E2E testing |
| jsdom | ^26.0.0 | DOM environment |
| @vitejs/plugin-react | ^4.3.0 | Vite React plugin |

### Go Testing
- **Framework:** Built-in `testing` + `stretchr/testify`
- **Coverage:** `go test -cover`

---

## 10. Build & Deployment

### Build Targets

| Target | Command | Output |
|--------|---------|--------|
| Web (dev) | `pnpm nx run web:dev` | Next.js dev server |
| Web (build) | `pnpm --filter @khanect/web run build` | `apps/web/.next/` |
| Backend | `encore build docker` | Docker image |
| Shared packages | `pnpm --filter @khanect/shared run build` | `packages/shared/dist/` |

### Docker Configuration

**Files:**
- `infra/docker/docker-compose.local.yaml` - Local development
- `infra/docker/docker-compose.web.yml` - Web production
- `infra/docker/web.Dockerfile` - Web container image

### CI/CD Integration

**GitHub Actions Workflows:**
- `.github/workflows/ci.yaml` - Lint, typecheck, test, build
- `.github/workflows/deploy-staging.yaml` - Staging deployment
- `.github/workflows/deploy-production.yaml` - Production deployment
- `.github/workflows/deploy-vercel.yaml` - Vercel deployment

**Build Optimizations:**
- NX affected builds (57% faster)
- Parallel job execution (2 workers)
- Persistent pnpm store on self-hosted runners
- 3GB RAM allocation per runner

---

## Version Summary

| Component | Version |
|-----------|---------|
| TypeScript | 5.9.3 |
| Go | 1.24.1 |
| Node.js | 20.11.0 |
| Next.js | 16.1.6 |
| React | 19.2.4 |
| React Native | 0.83.2 |
| Expo | 55.0.5 |
| Encore.go | 1.52.1 |
| tRPC | 11.12.0 |
| Tailwind CSS | 4.2.1 |
| Supabase JS | 2.99.0 |
| Genkit | 1.4.0 |
| Nx | 22.5.4 |
| pnpm | 10+ |
| Vitest | 4.0.18 |
| ESLint | 10.0.3 |

---

*Document generated: 2026-03-16*
*Stack version: Phase 7 Complete*
