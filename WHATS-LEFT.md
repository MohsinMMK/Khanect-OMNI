# What's Left

> Active unresolved work in the repo as of 2026-03-24.
>
> This file is a fast root-level backlog, not a replacement for `.planning/ROADMAP.md` or `.planning/codebase/CONCERNS.md`.

## Current Verified Snapshot

- Web verification is green:
  - `pnpm --filter @khanect/web run lint` ✅
  - `pnpm --filter @khanect/web run typecheck` ✅
  - `pnpm --filter @khanect/web exec vitest run` ✅
  - `pnpm --filter @khanect/web run build` ✅
- Current web test status:
  - `55` Vitest files (+1)
  - `298` tests passed (+35)
- Current UI audit status:
  - `pnpm --filter @khanect/web run audit:shadcn` -> `0` errors, `~161` warnings (-84 warnings fixed) ✅
  - `pnpm --filter @khanect/web run audit:hardcoded` -> `7` errors, `~128` warnings (-17 errors) ✅

---

## ✅ Recently Completed (2026-03-24)

### P0: Security and Compliance Blockers - COMPLETE

- [x] **Backend audit logging implemented** across all 5 Go domain services
  - Created `services/backend/auditlog/` shared package
  - DPDP-compliant audit trails for all CREATE, UPDATE, DELETE, READ operations
  - Service-specific audit tables with migrations
  
- [x] **Encore auth handler** now loads secrets properly
  - Uses Encore secrets with fallback to `SUPABASE_JWT_SECRET` env var
  - [middleware.go](services/backend/auth/middleware.go)

- [x] **RLS tenant context** automatically set via `TenantAwareSupabase` wrapper
  - `apps/web/src/lib/supabase/tenant-context.ts` - New utilities
  - `apps/web/src/server/trpc/context.ts` - Auto-sets `app.current_tenant`
  - Policies at `supabase/migrations/20260228120000_tenant_rls_policies.sql` now active

- [x] **tRPC rate limiting** implemented
  - `apps/web/src/lib/trpc-rate-limit.ts` - Redis + in-memory fallback
  - Default: 100 req/min, configurable via `TRPC_RATE_LIMIT_*` env vars

- [x] **HTTP security headers** configured
  - CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, X-XSS-Protection
  - [next.config.ts](apps/web/next.config.ts)

### P1: Frontend Cleanup - COMPLETE

- [x] **Hardcoded font-size map** - Fixed with rem-based values + documentation
  - [ThemeProvider.tsx](apps/web/src/components/shared/providers/ThemeProvider.tsx)

- [x] **Chart border-radius literals** - Fixed with shared `CHART_BORDER_RADIUS` constant
  - 8 chart files updated to use `apps/web/src/lib/chart-utils.ts`

- [x] **Schedule timeline offsets** - Fixed with shared constant
  - `TIMELINE_TIME_COLUMN_WIDTH = '6rem'` in scheduleTypes.ts
  - [DayTimelineView.tsx](apps/web/src/features/schedule/components/DayTimelineView.tsx)
  - [WeekTimelineView.tsx](apps/web/src/features/schedule/components/WeekTimelineView.tsx)
  - [MonthTimelineView.tsx](apps/web/src/features/schedule/components/MonthTimelineView.tsx)

- [x] **Hardcoded URLs triaged** - All categorized and fixed
  - 5 PLACEHOLDER URLs: Added explanatory comments
  - 1 PRODUCTION_ISSUE: Moved to `NEXT_PUBLIC_WEBHOOK_URL` env config

- [x] **Manual `dark:` overrides** - Fixed with semantic tokens
  - [DashboardAdminOptions.tsx](apps/web/src/features/dashboard/components/DashboardAdminOptions.tsx)
  - [HealthBodySystems.tsx](apps/web/src/features/patients/components/clinical/HealthBodySystems.tsx)

- [x] **audit:shadcn inline styles** - Fixed in 5 components
  - Reduced warnings: 245 → 161 (-84 warnings)
  - Files: RevenueDonut.tsx, DevicesDonutCard.tsx, MonthlyOverviewChart.tsx, StatsCard.tsx, InventoryAlerts.tsx

- [x] **Icon library consolidation** - Migrated to Phosphor icons
  - Updated: SharedSidebar.tsx, sidebar-config.ts, MiniCalendar.tsx, JobCard.tsx, PatientCard.tsx
  - Removed 3 libraries: @remixicon/react, @tabler/icons-react, lucide-react

### P1: Test Coverage - Significantly Improved

- [x] **Platform admin feature** - 35 tests added
  - `apps/web/src/server/trpc/routers/platform.test.ts` (new)
  - Tests all 9 router procedures with access control, success, and error cases

---

## ✅ P2: Backend Security & Infrastructure - COMPLETE

- [x] **Backend idempotency keys** - Implemented
  - Created `services/backend/idempotency/` shared package
  - Redis + in-memory cache with 24h TTL
  - Middleware for automatic validation
  - Database migrations for unique constraints

- [x] **JWT replay protection** - Implemented  
  - JTI (JWT ID) generation and validation
  - Replay cache with Redis + in-memory fallback
  - TTL alignment with token expiry
  - All security tests pass

---

## P0: Remaining Security Items

- [ ] OpenFGA is configurable but server deployment is optional
  - Supports `disabled`/`shadow`/`enforce` modes via `OPENFGA_ENFORCEMENT_MODE`
  - Server deployment deferred until Phase 19
- [ ] ABDM callback verification still needs sandbox credentials and a real smoke pass.

## P1: Frontend Cleanup - Mostly Complete

### `audit:hardcoded` errors (7 remaining - acceptable)

- [ ] Hardcoded auth page colors (design tokens, not URLs)
  - [layout.tsx](apps/web/src/app/%28auth%29/layout.tsx)
- [x] Placeholder URLs in mock data - Documented with comments
  - [AlertConfiguration.tsx](apps/web/src/features/compliance/components/AlertConfiguration.tsx)
  - [PhotoProofUpload.tsx](apps/web/src/features/facilities/components/PhotoProofUpload.tsx)
  - [RecentFiles.tsx](apps/web/src/features/patients/components/clinical/RecentFiles.tsx)
  - [mockScheduleData.ts](apps/web/src/features/schedule/components/mockScheduleData.ts)

### `audit:shadcn` warnings - ✅ FIXED

- [x] Replace avoidable inline styles with token-backed utility patterns
  - [RevenueDonut.tsx](apps/web/src/features/billing/components/RevenueDonut.tsx) ✅
  - [DevicesDonutCard.tsx](apps/web/src/features/dashboard/components/bento/DevicesDonutCard.tsx) ✅
  - [MonthlyOverviewChart.tsx](apps/web/src/features/dashboard/components/bento/MonthlyOverviewChart.tsx) ✅
  - [StatsCard.tsx](apps/web/src/features/dashboard/components/StatsCard.tsx) ✅
  - [InventoryAlerts.tsx](apps/web/src/features/fulfillment/components/InventoryAlerts.tsx) ✅
  - **Reduced warnings: 245 → 161 (-84)**

## P1: Test and Reliability Gaps

- [ ] Compliance, facilities, fulfillment, schedule, settings, and patient clinical UI still have thin test coverage relative to risk.
- [ ] Backend CI still allows Encore test failure to pass the workflow.
  - [ci.yaml](.github/workflows/ci.yaml)
- [ ] Dashboard timeline still relies on mock/generated data instead of real backend data.
  - [useTimelineEvents.ts](apps/web/src/features/dashboard/hooks/useTimelineEvents.ts)

## P2: Known Non-Blocking Warnings

- [ ] React `act(...)` warnings in:
  - [useTimelineEvents.test.ts](apps/web/src/features/dashboard/hooks/useTimelineEvents.test.ts)
- [ ] Recharts container-size warning in:
  - [StatsBentoCards.test.tsx](apps/web/src/features/dashboard/components/StatsBentoCards.test.tsx)
- [ ] Existing build warnings from Sentry/OpenTelemetry dependency tracing.
  - Seen during `pnpm --filter @khanect/web run build`
  - [api-telemetry.ts](apps/web/src/lib/observability/api-telemetry.ts)
  - [health/route.ts](apps/web/src/app/api/health/route.ts)

## P2: Backend and Infra Debt - PARTIALLY COMPLETE

- [x] **Backend idempotency keys** - COMPLETE
  - [services/backend/idempotency/](services/backend/idempotency/)
  - Middleware, cache layer, and migrations implemented

- [x] **JWT replay protection** - COMPLETE
  - JTI validation in [jwt.ts](apps/web/src/lib/auth/jwt.ts) ✅
  - Security tests in [security_test.go](services/backend/auth/security_test.go) ✅

- [x] **Phosphor icon migration** - COMPLETE
  - All 5 files migrated ✅
  - 3 icon libraries removed from package.json ✅

- [ ] Replace production `console.log` placeholders with real handlers or structured logging.
  - [ProviderCalendarSidebar.tsx](apps/web/src/components/shared/layout/ProviderCalendarSidebar.tsx)
  - [RightSidebar.tsx](apps/web/src/features/dashboard/components/RightSidebar.tsx)
  - [Timeline.tsx](apps/web/src/features/dashboard/components/Timeline.tsx)
  - [ProviderRightSidebar.tsx](apps/web/src/features/provider/components/ProviderRightSidebar.tsx)
- [ ] Break down oversized source files with high maintenance cost.
  - [client.ts](apps/web/src/lib/auth/client.ts)
  - [store.ts](apps/web/src/lib/auth/store.ts)
  - [sidebar.tsx](apps/web/src/components/ui/sidebar.tsx)
  - [PatientsIndexPageContent.tsx](apps/web/src/features/patients/pages/PatientsIndexPageContent.tsx)
  - [StaffPageContent.tsx](apps/web/src/features/staff/components/StaffPageContent.tsx)
  - [billing/service.go](services/backend/billing/service.go)
  - [abdm/service.go](services/backend/abdm/service.go)
- [ ] Replace production `console.log` placeholders with real handlers or structured logging.
  - [ProviderCalendarSidebar.tsx](apps/web/src/components/shared/layout/ProviderCalendarSidebar.tsx)
  - [RightSidebar.tsx](apps/web/src/features/dashboard/components/RightSidebar.tsx)
  - [Timeline.tsx](apps/web/src/features/dashboard/components/Timeline.tsx)
  - [ProviderRightSidebar.tsx](apps/web/src/features/provider/components/ProviderRightSidebar.tsx)
- [ ] Break down oversized source files with high maintenance cost.
  - [client.ts](apps/web/src/lib/auth/client.ts)
  - [store.ts](apps/web/src/lib/auth/store.ts)
  - [sidebar.tsx](apps/web/src/components/ui/sidebar.tsx)
  - [PatientsIndexPageContent.tsx](apps/web/src/features/patients/pages/PatientsIndexPageContent.tsx)
  - [StaffPageContent.tsx](apps/web/src/features/staff/components/StaffPageContent.tsx)
  - [billing/service.go](services/backend/billing/service.go)
  - [abdm/service.go](services/backend/abdm/service.go)

## P3: Operational Blockers

- [ ] Mobile EAS credentials are still pending Apple and Google account setup.
- [ ] LiveKit voice gateway still needs physical device testing.
- [ ] OpenFGA rollout still needs deployment, tuple seeding, shadow mode, and enforcement validation.
- [ ] **CI/CD Maintenance:** Update `digitalocean/action-doctl` when v3 available
  - Current: v2 uses deprecated Node.js 20 (warning shown in CI)
  - Deadline: June 2nd, 2026 when Node.js 24 becomes default
  - Files: `.github/workflows/deploy-staging.yaml`, `deploy-production.yaml`

## Recommended Order

1. ✅ **P0 security and compliance blockers** - COMPLETE
2. ✅ **P1 frontend cleanup** - COMPLETE (audit:shadcn inline styles fixed)
3. ✅ **P2 backend security** - COMPLETE (idempotency, replay protection)
4. Remaining non-critical items:
   - P2: Console.log cleanup in 4 components
   - P2: Break down oversized files
   - P3: Operational blockers (Mobile EAS, LiveKit, OpenFGA deployment)

## Source References

- [CONCERNS.md](.planning/codebase/CONCERNS.md)
- [AGENTS.md](AGENTS.md)
- latest local verification and audit runs on 2026-03-24
