# What's Left

> Active unresolved work in the repo as of 2026-03-24.
>
> This file is a fast root-level backlog, not a replacement for `.planning/ROADMAP.md` or `.planning/codebase/CONCERNS.md`.

## Current Verified Snapshot

- Web verification is green:
  - `pnpm --filter @khanect/web run lint`
  - `pnpm --filter @khanect/web run typecheck`
  - `pnpm --filter @khanect/web exec vitest run`
  - `pnpm --filter @khanect/web run build`
- Current web test status:
  - `54` Vitest files
  - `263` tests passed
- Current UI audit status:
  - `pnpm --filter @khanect/web run audit:shadcn` -> `0` errors, `179` warnings, `82` suggestions
  - `pnpm --filter @khanect/web run audit:hardcoded` -> `24` errors, `128` warnings, `23` suggestions

## P0: Security and Compliance Blockers

- [ ] OpenFGA is effectively disabled in production.
  - Server not deployed.
  - No `OPENFGA_*` env vars set.
  - Fine-grained authorization is not actually enforced.
- [ ] Backend audit logging is stubbed across Go services.
  - Compliance blocker for DPDP-style audit trails.
- [ ] Encore auth handler still uses empty secrets.
  - [middleware.go](services/backend/auth/middleware.go)
- [ ] RLS policy strategy is incomplete.
  - Policies depend on `app.current_tenant`, but request code does not set it.
- [ ] Key authorization and tenancy files to fix first:
  - [openfga.ts](apps/web/src/lib/auth/openfga.ts)
  - [context.ts](apps/web/src/server/trpc/context.ts)
  - [20260228120000_tenant_rls_policies.sql](supabase/migrations/20260228120000_tenant_rls_policies.sql)
- [ ] No rate limiting on tRPC routes.
- [ ] No HTTP security headers configured for the web app.
- [ ] ABDM callback verification still needs sandbox credentials and a real smoke pass.

## P1: Frontend Cleanup Still Open

### `audit:hardcoded` errors

- [ ] Replace hardcoded font-size map literals with tokenized or clearly sanctioned config.
  - [ThemeProvider.tsx](apps/web/src/components/shared/providers/ThemeProvider.tsx)
- [ ] Replace repeated hardcoded chart border-radius literals.
  - [AnalyticsCharts.tsx](apps/web/src/features/dashboard/components/analytics/AnalyticsCharts.tsx)
  - [DiagnosisTrendsChart.tsx](apps/web/src/features/statistics/components/clinical/DiagnosisTrendsChart.tsx)
  - [ReadmissionChart.tsx](apps/web/src/features/statistics/components/clinical/ReadmissionChart.tsx)
  - [CostAnalysisChart.tsx](apps/web/src/features/statistics/components/financial/CostAnalysisChart.tsx)
  - [RevenueTrendChart.tsx](apps/web/src/features/statistics/components/financial/RevenueTrendChart.tsx)
  - [BedOccupancyChart.tsx](apps/web/src/features/statistics/components/operations/BedOccupancyChart.tsx)
  - [DepartmentLoadChart.tsx](apps/web/src/features/statistics/components/operations/DepartmentLoadChart.tsx)
  - [KeyTrendChart.tsx](apps/web/src/features/statistics/components/overview/KeyTrendChart.tsx)
- [ ] Replace hardcoded schedule timeline left offsets.
  - [DayTimelineView.tsx](apps/web/src/features/schedule/components/DayTimelineView.tsx)
  - [WeekTimelineView.tsx](apps/web/src/features/schedule/components/WeekTimelineView.tsx)
  - [MonthTimelineView.tsx](apps/web/src/features/schedule/components/MonthTimelineView.tsx)
- [ ] Remove hardcoded auth page colors.
  - [layout.tsx](apps/web/src/app/%28auth%29/layout.tsx)
- [ ] Triage hardcoded URLs into `real problems` vs `acceptable placeholders/examples`.
  - [AlertConfiguration.tsx](apps/web/src/features/compliance/components/AlertConfiguration.tsx)
  - [PhotoProofUpload.tsx](apps/web/src/features/facilities/components/PhotoProofUpload.tsx)
  - [RecentFiles.tsx](apps/web/src/features/patients/components/clinical/RecentFiles.tsx)
  - [mockScheduleData.ts](apps/web/src/features/schedule/components/mockScheduleData.ts)
  - [SystemTab.tsx](apps/web/src/features/settings/components/system/SystemTab.tsx)
  - [api-docs/page.tsx](apps/web/src/app/%28dashboard%29/api-docs/page.tsx)
  - [route.ts](apps/web/src/app/api/ai/chat/route.ts)

### `audit:shadcn` warnings

- [ ] Replace avoidable inline styles with token-backed utility patterns where practical.
  - [RevenueDonut.tsx](apps/web/src/features/billing/components/RevenueDonut.tsx)
  - [DevicesDonutCard.tsx](apps/web/src/features/dashboard/components/bento/DevicesDonutCard.tsx)
  - [MonthlyOverviewChart.tsx](apps/web/src/features/dashboard/components/bento/MonthlyOverviewChart.tsx)
  - [StatsCard.tsx](apps/web/src/features/dashboard/components/StatsCard.tsx)
  - [InventoryAlerts.tsx](apps/web/src/features/fulfillment/components/InventoryAlerts.tsx)
- [ ] Remove manual `dark:` overrides where semantic tokens already express the intent.
  - [DashboardAdminOptions.tsx](apps/web/src/features/dashboard/components/DashboardAdminOptions.tsx)
  - [HealthBodySystems.tsx](apps/web/src/features/patients/components/clinical/HealthBodySystems.tsx)
- [ ] Review warning-class false positives before treating the whole warning count as actionable debt.
  - Several `magicNumbers` warnings are probably acceptable constants, not design-token violations.

## P1: Test and Reliability Gaps

- [ ] Platform admin feature still has zero test coverage.
  - [platform-admin](apps/web/src/features/platform-admin/)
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

## P2: Backend and Infra Debt

- [ ] Implement backend idempotency keys instead of returning empty values.
  - [patients/service.go](services/backend/patients/service.go)
  - [inventory/service.go](services/backend/inventory/service.go)
- [ ] Add replay protection for JWT `jti`.
  - [jwt.ts](apps/web/src/lib/auth/jwt.ts)
  - [security_test.go](services/backend/auth/security_test.go)
- [ ] Migrate remaining non-Phosphor icon usage and remove extra icon libraries.
  - [SharedSidebar.tsx](apps/web/src/components/shared/layout/SharedSidebar.tsx)
  - [sidebar-config.ts](apps/web/src/components/shared/layout/sidebar-config.ts)
  - [MiniCalendar.tsx](apps/web/src/features/dashboard/components/MiniCalendar.tsx)
  - [JobCard.tsx](apps/web/src/features/facilities/components/JobCard.tsx)
  - [PatientCard.tsx](apps/web/src/features/provider/components/PatientCard.tsx)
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

## Recommended Order

1. Close the P0 security and compliance blockers.
2. Finish `audit:hardcoded` error cleanup so the remaining frontend debt is mostly warning-level.
3. Reduce the highest-signal `audit:shadcn` warnings:
   - inline styles
   - manual `dark:` overrides
4. Add platform-admin and compliance-focused tests.
5. Clean up backend CI and runtime auth/security gaps.

## Source References

- [CONCERNS.md](.planning/codebase/CONCERNS.md)
- [AGENTS.md](AGENTS.md)
- latest local verification and audit runs on 2026-03-24
