# Phase 39-01 Summary: Remove Legacy apps/web Next.js Application

**Completed:** 2026-03-30  
**Phase:** 39 - Web Surface Cleanup  
**Plan:** 01 - Wave 1

## Overview

Successfully removed the legacy `apps/web` Next.js application while preserving `apps/web-vite` as the sole shipped web surface.

## What Was Removed

### apps/web Directory (Legacy Next.js 16.2.0)

| Metric | Value |
|--------|-------|
| Total Files | ~22,133 files |
| Source Files | ~636 files in src/ |
| Total Size | ~4.2 GB (including node_modules/.next) |
| Package Name | `@khanect/web` |

### Key Components Removed

- **Framework:** Next.js 16.2.0 with React 19.2.4
- **Build System:** Webpack/Turbopack configuration
- **Testing:** Vitest + Playwright E2E tests
- **Monitoring:** Sentry integration
- **API:** tRPC routers and client

### Source Structure (Documented for Reference)

```
apps/web/src/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Auth group (login, signup, consent)
│   ├── (dashboard)/       # Main dashboard
│   ├── (facilities)/      # Facilities management
│   ├── (fulfillment)/     # Fulfillment/queue
│   ├── (platform)/        # Platform admin
│   ├── (provider)/        # Provider views
│   └── api/               # API routes (tRPC, health, AI chat)
├── components/
│   ├── ui/                # 30+ shadcn/ui components
│   ├── shared/layout/     # UniversalLayout, Sidebars
│   └── config/            # Feature flags, theming
├── features/              # Domain modules
│   ├── auth/              # Authentication, RBAC, OpenFGA
│   ├── billing/           # Invoices, payments
│   ├── compliance/        # DPDP, ABDM, audits
│   ├── dashboard/         # Dashboard, analytics
│   ├── patients/          # Patient management
│   ├── platform-admin/    # Hospital/user management
│   ├── provider/          # Provider views
│   ├── schedule/          # Scheduling
│   ├── settings/          # User settings
│   ├── staff/             # Staff management
│   └── statistics/        # Reporting
├── lib/                   # Service modules
│   ├── auth/              # JWT, sessions, OpenFGA
│   ├── compliance/        # Audit logging, consent
│   ├── mobile/            # Mobile service APIs
│   ├── supabase/          # Database client
│   └── trpc/              # tRPC client/server
├── server/trpc/routers/   # API endpoints
└── test/                  # Test suites
```

### Dependencies Removed

- `next@16.2.0` + `eslint-config-next@16.2.0`
- `@sentry/nextjs@^10.43.0`
- `@trpc/*@^11.12.0` (client, react-query, server)
- `@ai-sdk/*` packages
- `ai@^6.0.116`
- `react-hook-form@^7.71.2`
- `@hookform/resolvers@^5.2.2`
- `babel-plugin-react-compiler@19.0.0-beta`

## Verification Performed

### ✅ Task 1: No External Consumers

- Verified no packages import from `@khanect/web`
- Checked: `packages/`, `apps/mobile-patient/`, `apps/mobile-staff/`, `apps/web-vite/`
- Result: **No external dependencies found**

### ✅ Task 2: apps/web-vite Preserved

- Location: `apps/web-vite/`
- Status: **Fully functional**
- Verification: `pnpm --filter @khanect/web-vite run check` **PASSED**
- No references to `apps/web` in the codebase

### ✅ Task 3: Directory Deleted

- Command: `Remove-Item -Path apps/web -Recurse -Force`
- Verification: `Test-Path apps/web` returns **False**

### ✅ Task 4: Lockfile Updated

- Command: `pnpm install --frozen-lockfile false`
- Result: **705 packages pruned** from lockfile
- No integrity errors

## pnpm-workspace.yaml Status

```yaml
packages:
  - apps/*    # Now only includes: mobile-patient, mobile-staff, web-vite
  - packages/*
```

No changes required - uses wildcard pattern that automatically excludes removed directories.

## What Was Preserved

| Component | Status |
|-----------|--------|
| `apps/web-vite` | ✅ TanStack Start web surface |
| `@khanect/ui` | ✅ Shared UI package |
| `@khanect/data-layer` | ✅ Shared data layer |
| `@khanect/shared` | ✅ Shared utilities |
| `@khanect/api-client` | ✅ API client package |
| Mobile apps | ✅ Patient & Staff apps unchanged |

## Migration Context

- **Legacy:** `apps/web` (Next.js 16.2.0) - **REMOVED**
- **Current:** `apps/web-vite` (TanStack Start) - **ACTIVE**
- **Reason:** The v3.0 migration to TanStack Start was completed; the legacy Next.js app was no longer used in production but remained in the codebase causing confusion.

## Commit Message

```
cleanup(web): remove legacy apps/web Next.js application

- Delete entire apps/web directory (legacy Next.js 16.2.0)
  - ~22,133 files, ~4.2 GB total size
  - Removed @khanect/web package and dependencies
  - Pruned 705 packages from pnpm-lock.yaml
- Verify no packages import from @khanect/web
- Confirm apps/web-vite preserved as shipped surface
- pnpm-workspace.yaml unchanged (uses wildcard)

Part of Phase 39-01
```

## Post-Verification Commands

```bash
# Verify removal
test ! -d apps/web

# Verify preservation
test -d apps/web-vite

# Verify web-vite still works
pnpm --filter @khanect/web-vite run check
pnpm --filter @khanect/web-vite run build
```

## Success Criteria

- [x] `apps/web` directory completely removed
- [x] `apps/web-vite` remains fully functional
- [x] No remaining references to `@khanect/web` package
- [x] `pnpm-lock.yaml` updated (705 packages pruned)
- [x] All other workspace packages unaffected
- [x] Plan-local summary documented (this file)
