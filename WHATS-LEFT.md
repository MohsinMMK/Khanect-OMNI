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
  - `services/backend/auth/middleware.go`
- [ ] RLS policy strategy is incomplete.
  - Policies depend on `app.current_tenant`, but request code does not set it.
- [ ] No rate limiting on tRPC routes.
- [ ] No HTTP security headers configured for the web app.
- [ ] ABDM callback verification still needs sandbox credentials and a real smoke pass.

## P1: Frontend Cleanup Still Open

### `audit:hardcoded` errors

- [ ] Replace hardcoded font-size map literals with tokenized or clearly sanctioned config.
  - `apps/web/src/components/shared/providers/ThemeProvider.tsx`
- [ ] Replace repeated hardcoded chart border-radius literals.
  - `apps/web/src/features/dashboard/components/analytics/AnalyticsCharts.tsx`
  - `apps/web/src/features/statistics/components/**/*Chart.tsx`
- [ ] Replace hardcoded schedule timeline left offsets.
  - `apps/web/src/features/schedule/components/DayTimelineView.tsx`
  - `apps/web/src/features/schedule/components/WeekTimelineView.tsx`
  - `apps/web/src/features/schedule/components/MonthTimelineView.tsx`
- [ ] Remove hardcoded auth page colors.
  - `apps/web/src/app/(auth)/layout.tsx`
- [ ] Triage hardcoded URLs into `real problems` vs `acceptable placeholders/examples`.
  - `apps/web/src/features/compliance/components/AlertConfiguration.tsx`
  - `apps/web/src/features/facilities/components/PhotoProofUpload.tsx`
  - `apps/web/src/features/patients/components/clinical/RecentFiles.tsx`
  - `apps/web/src/features/schedule/components/mockScheduleData.ts`
  - `apps/web/src/features/settings/components/system/SystemTab.tsx`
  - `apps/web/src/app/(dashboard)/api-docs/page.tsx`
  - `apps/web/src/app/api/ai/chat/route.ts`

### `audit:shadcn` warnings

- [ ] Replace avoidable inline styles with token-backed utility patterns where practical.
  - `apps/web/src/features/billing/components/RevenueDonut.tsx`
  - `apps/web/src/features/dashboard/components/bento/DevicesDonutCard.tsx`
  - `apps/web/src/features/dashboard/components/bento/MonthlyOverviewChart.tsx`
  - `apps/web/src/features/dashboard/components/StatsCard.tsx`
  - `apps/web/src/features/fulfillment/components/InventoryAlerts.tsx`
- [ ] Remove manual `dark:` overrides where semantic tokens already express the intent.
  - `apps/web/src/features/dashboard/components/DashboardAdminOptions.tsx`
  - `apps/web/src/features/patients/components/clinical/HealthBodySystems.tsx`
- [ ] Review warning-class false positives before treating the whole warning count as actionable debt.
  - Several `magicNumbers` warnings are probably acceptable constants, not design-token violations.

## P1: Test and Reliability Gaps

- [ ] Platform admin feature still has zero test coverage.
  - `apps/web/src/features/platform-admin/`
- [ ] Compliance, facilities, fulfillment, schedule, settings, and patient clinical UI still have thin test coverage relative to risk.
- [ ] Backend CI still allows Encore test failure to pass the workflow.
  - `.github/workflows/ci.yaml`
- [ ] Dashboard timeline still relies on mock/generated data instead of real backend data.
  - `apps/web/src/features/dashboard/hooks/useTimelineEvents.ts`

## P2: Known Non-Blocking Warnings

- [ ] React `act(...)` warnings in:
  - `apps/web/src/features/dashboard/hooks/useTimelineEvents.test.ts`
- [ ] Recharts container-size warning in:
  - `apps/web/src/features/dashboard/components/StatsBentoCards.test.tsx`
- [ ] Existing build warnings from Sentry/OpenTelemetry dependency tracing.
  - Seen during `pnpm --filter @khanect/web run build`

## P2: Backend and Infra Debt

- [ ] Implement backend idempotency keys instead of returning empty values.
- [ ] Add replay protection for JWT `jti`.
- [ ] Migrate remaining non-Phosphor icon usage and remove extra icon libraries.
- [ ] Replace production `console.log` placeholders with real handlers or structured logging.
- [ ] Break down oversized source files with high maintenance cost.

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

- `.planning/codebase/CONCERNS.md`
- `AGENTS.md`
- latest local verification and audit runs on 2026-03-24
