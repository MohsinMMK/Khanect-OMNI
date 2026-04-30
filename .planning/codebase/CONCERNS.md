# Known Concerns & Technical Debt

**Analysis Date:** 2026-04-30

## Overview

The codebase is in active production hardening (v0.6-op). The most severe risks are concentrated in three areas: **infrastructure security** (privileged containers), **authorization enforcement** (OpenFGA stuck in shadow mode), and **cryptographic/test coverage gaps** in the Go backend. Many of the concerns from the 2026-04-25 audit have been resolved; this document reflects the current ground truth.

---

## Critical Risks

| Concern | Severity | Location | Impact | Mitigation Status |
|---------|----------|----------|--------|-------------------|
| LiveKit production container runs as root and privileged | CRITICAL | `infra/livekit/values.production.yaml:100-101` | `runAsUser: 0` + `privileged: true` violates least-privilege; container compromise grants host root access | Open -- manifest committed as-is |
| OpenFGA authorization not enforced in production | CRITICAL | `apps/web-vite/app/lib/auth/openfga-client.ts` (mode logic), `config/openfga/authorization-model.fga` | All authorization decisions are logged but never enforced; tenant isolation is a single-layer defense (RLS only). Compliance/audit requirements are unmet. | Blocked on operator review of shadow logs before flipping to `enforce` |
| JWT validator and replay guard have zero tests | CRITICAL | `services/backend/security/jwt/validator.go` (470 lines), `services/backend/security/jwt/replay.go` (258 lines) | Cryptographic validation logic can break silently; clock-skew tolerance and nonce-window changes are untested. | **RESOLVED** — `validator_test.go` added 2026-04-30 (47 test cases, 100% validator.go coverage) |
| ABDM integration never end-to-end verified | CRITICAL | `services/backend/abdm/callbacks.go`, `services/backend/abdm/client.go` | Government-mandated health data exchange cannot be verified; schema drift in Indian government APIs will break unmarshaling in production. | Blocked on external sandbox credentials |

---

## Security Concerns

| Concern | Severity | Location | Details | Status |
|---------|----------|----------|---------|--------|
| Sentry PII redaction | MEDIUM | `services/backend/agent/sentry.go` | Regex-based redaction for emails, phones, Aadhaar, UUIDs, JWTs. `User.Email`/`Username` hashed. | **RESOLVED** — implemented 2026-04-30; verify with security audit |
| Panic recovery re-panics and crashes the process | HIGH | `services/backend/agent/sentry.go:64-70` | `RecoverPanic` reports to Sentry then calls `panic(r)` again, crashing the Encore process. | **RESOLVED** — re-panic removed 2026-04-30; Encore runtime handles recovery |
| Hardcoded localhost fallbacks in server functions | HIGH | `apps/web-vite/app/lib/server-fns/referrals.ts:25`, `lab.ts:26`, `claims.ts:26`, `ai.ts:23`; `app/lib/server/analytics-data.ts:7`, `fulfillment-data.ts:15`, `network-data.ts:7` | Missing env vars silently fall back to `http://localhost:3000` or `http://localhost:4000`, causing production requests to hit non-existent local services. | **RESOLVED** — `requireEnv` helper throws in production 2026-04-30 |
| Hardcoded localhost fallbacks in mobile auth & tRPC | HIGH | `apps/mobile-patient/src/lib/auth/auth-client.ts:21`, `apps/mobile-staff/src/lib/auth/auth-client.ts:21`, `apps/mobile-patient/src/lib/trpc/client.ts:10`, `apps/mobile-staff/src/lib/trpc/client.ts:10` | Missing `EXPO_PUBLIC_API_URL` silently falls back to `http://localhost:3000`; release builds should fail fast instead. | **RESOLVED** — `requireEnv` throws in production 2026-04-30 |
| LiveKit API URL falls back to localhost | MEDIUM | `apps/web-vite/app/lib/livekit/config.ts:21` | `LIVEKIT_API_URL` defaults to `http://localhost:7880` when unset. | **RESOLVED** — `requireEnv` throws in production 2026-04-30 |
| OpenFGA client falls back to localhost | MEDIUM | `apps/web-vite/app/lib/auth/openfga-client.ts:60` | `apiUrl` defaults to `http://localhost:8080` when unset. In production this creates a misconfigured client rather than disabling cleanly. | **RESOLVED** — `requireEnv` throws in production 2026-04-30 |
| Console logging in production route files | MEDIUM | `apps/web-vite/app/routes/_authenticated.tsx:32,45,53`, `_authenticated._admin.billing.lazy.tsx:157`, `_authenticated._admin.staff.lazy.tsx:139,185`, `app/components/shell/AppShell.tsx:21,50` | These `console.log` calls are NOT guarded behind `import.meta.env.DEV`. They leak internal state (session presence, persona, staff emails) to browser DevTools in production. | **RESOLVED** — all debug logs guarded 2026-04-30 |
| Observability logging emits to console in production | MEDIUM | `apps/web-vite/app/lib/observability/logging.ts:142-153` | Structured logs are written to `console.log` unconditionally. In production this bypasses any centralized log aggregator and leaks to the browser. | **RESOLVED** — early-return if !DEV 2026-04-30 |
| Performance warnings emit to console in production | LOW | `apps/web-vite/app/lib/observability/performance.ts:110,293,300` | Slow navigation and function timings warn to `console.warn` unconditionally. | **RESOLVED** — guarded behind `import.meta.env.DEV` 2026-04-30 |
| Mobile auth token refresh errors logged to console | LOW | `apps/mobile-patient/src/lib/auth/auth-client.ts:123,144,293`, `apps/mobile-staff/src/lib/auth/auth-client.ts:123,144,293` | `console.error` for token refresh failures may leak to device logs. | **RESOLVED** — guarded behind `__DEV__` 2026-04-30 |

---

## Performance Concerns

| Concern | Severity | Location | Details | Status |
|---------|----------|----------|---------|--------|
| Reports service monolith -- no pagination, no read replicas | HIGH | `services/backend/reports/service.go` (1,423 lines, no tests) | Heavy COUNT/SUM queries run directly against the tenant database. All report types bundled in one file without cursor-based pagination or read-replica routing. | Open |
| Unbounded `Promise.all` in server data helpers | HIGH | `apps/web-vite/app/lib/server/fulfillment-data.ts:192-215`, `billing-data.ts`, `schedule-data.ts` | Single requests spawn 6+ simultaneous Supabase/Encore queries with no concurrency limit, exhausting connection pools under load. | **RESOLVED** — replaced with sequential await 2026-04-30 |
| Web unit test suite duration | MEDIUM | `apps/web-vite/` (~379 tests) | Full suite takes ~280 seconds. No local sharding; CI uses 4 shards but local dev is slow. | Open |
| CloudNativePG single cluster -- no read replicas | MEDIUM | `infra/k8s/` (CloudNativePG manifests) | Heavy report queries and OLTP traffic compete on the same cluster. | Open |
| Supabase self-hosted services -- no HPA | MEDIUM | `infra/k8s/base/` | Kong and PostgREST lack HorizontalPodAutoscaler definitions; Kong is a single-point bottleneck. | Open |
| Self-hosted CI runners RAM limit | MEDIUM | `.github/workflows/` | 2 runners x 3 GB RAM on Hostinger VPS; backend Go tests + TypeScript build + 4-shard web tests + Playwright E2E can exhaust RAM or queue. | Open |
| Bundle optimization (Batch A--D) | RESOLVED | `apps/web-vite/` | Production build reduced 65% (20.2MB -> 7.0MB). Disabled source maps, removed unused fonts, reduced gcTime, lazy-loaded VideoCallDialog, added font-display: swap, upgraded router prefetch. | **RESOLVED** |
| `CalendarPanel` inline `components` arrow function | MEDIUM | `apps/web-vite/app/components/shell/RightSidebarDrawer.tsx` | `components` prop recreated as an inline arrow-function mapping on every render. | **RESOLVED** — extracted CalendarDayButtonWrapper component 2026-04-30 |
| Multiple events in same time slot may overlap in timeline view | LOW | `apps/web-vite/app/components/calendar/` | Timeline view does not handle event collision detection when multiple appointments share the same time slot. | Open |

---

## Maintainability Issues

| Issue | Severity | Location | Details | Status |
|-------|----------|----------|---------|--------|
| Large backend files with zero test coverage | HIGH | `services/backend/reports/service.go`, `observability/auth/alerts.go`, `abdm/repository.go`, `billing/invoice.go`, `abdm/types.go`, `agent/livekit_agent.go`, `observability/auth/logging.go`, `abdm/callbacks.go`, `billing/payment.go`, `billing/claim.go`, `agent/genkit_voice_pipeline.go`, `auth/verifier.go`, `inpatient/ward.go`, `referrals/service.go`, `agent/repository.go`, `inpatient/service.go`, `fulfillment/fulfillment.go`, `observability/auth/metrics.go`, `security/jwt/replay.go` | Business logic, authorization, billing, security, and ABDM integrations can break silently. See "Test Coverage Gaps" below for line counts. | Open |
| Large web route files without tests | MEDIUM | `apps/web-vite/app/routes/_authenticated._facilities.facilities.lazy.tsx` (917 lines), `_authenticated._fulfillment.queue.lazy.tsx` (707 lines), `_authenticated._fulfillment.fulfillment.lazy.tsx` (678 lines) | Route files mix data fetching, UI rendering, and state management. Schema drift breaks the entire page. | Open |
| `any` types in production code | MEDIUM | `apps/web-vite/app/lib/server-fns/with-auth.ts:16,44`, `app/components/tables/platform-hospitals-table.tsx:235,236,323,517,518`, `app/lib/server/staff-data.ts:168-169,207-208` | `withAuth`/`callWithAuth` use `any` for generic constraints; platform table casts router params with `as any`; staff data uses `any` for Supabase query workaround. | Open |
| `as any` casts in AppSidebar.tsx | MEDIUM | `apps/web-vite/app/components/shell/AppSidebar.tsx` | Navigation calls use `as any` casts instead of TanStack Router typed patterns. | **RESOLVED** — removed all casts, use FileRouteTypes['to'] 2026-04-30 |
| `error-components.tsx` triple `as any` cast chain | MEDIUM | `apps/web-vite/app/components/error-components.tsx` | Error boundary render uses a chain of three `as any` casts to satisfy TypeScript. | **RESOLVED** — removed casts 2026-04-30 |
| `skipLibCheck: true` in all tsconfigs | MEDIUM | `apps/web-vite/tsconfig.json`, `apps/mobile-patient/tsconfig.json`, `apps/mobile-staff/tsconfig.json`, `packages/*/tsconfig.json` | Masks type errors from dependencies; upgrades may introduce breaking type changes that compile silently. | Open |
| Mobile apps use hardcoded hex colors | MEDIUM | `apps/mobile-patient/src/app/*.tsx`, `components/voice/*.tsx`, `apps/mobile-staff/src/app/*.tsx` | Extensive `#2563eb`, `#6b7280`, `#dc2626`, `#ffffff`, etc. violate the "no hardcoded values" design-system rule. Makes theming impossible. | Open |
| Hardcoded emergency contact info in patient app | MEDIUM | `apps/mobile-patient/src/app/emergency.tsx:8-10` | Hospital name (`Apollo Hospital`), phone (`040-1234-5678`), and address (`Jubilee Hills, Hyderabad`) are baked into the binary. Must come from tenant config. | **RESOLVED** — EXPO_PUBLIC_EMERGENCY_* env vars 2026-04-30 |
| Mobile sync workers untested | MEDIUM | `apps/mobile-staff/src/lib/sync/worker.ts` (564 lines), `apps/mobile-patient/src/lib/sync/worker.ts` (244 lines) | Offline-first sync logic with WatermelonDB fallback chains; race conditions can corrupt local state. | Open |
| `PlatformSidebar` passes `persona="admin"` | LOW | `apps/web-vite/app/components/shell/PlatformSidebar.tsx` | Hardcoded `persona="admin"` prop may mismatch the actual user role in multi-tenant contexts. Should derive from session/context. | **RESOLVED** — persona="platform", added to PersonaType union 2026-04-30 |
| Patient filtering not implemented | LOW | `apps/web-vite/app/routes/_authenticated._admin.patients.lazy.tsx:140` | Filter UI exists but backend filtering is a TODO; only client-side search works. | Open |
| Scheduled reports stub | LOW | `services/backend/reports/service.go:605` | `CreateScheduledReport` API exists but the actual cron-triggered generation is a TODO for Phase 22. | Open |
| Cross-service patient history stub | LOW | `services/backend/patients/agent_adapter.go:99` | `GetPatientHistory` returns an empty slice with a TODO to call the appointments service. | Open |
| Tenant middleware audit logging stub | LOW | `services/backend/tenant/middleware.go:40` | `// TODO: Send to audit service` -- tenant access is not logged to the audit service. | Open |

---

## Dependency Risks

| Dependency | Current Version | Risk | Notes |
|------------|-----------------|------|-------|
| `react-grid-layout` | `^2.2.3` | HIGH | History of breaking changes across minor versions; limited React 19 compatibility testing. Dashboard widgets may fail after upgrades. |
| `@nozbe/watermelondb` | `^0.28.0` | HIGH | Relies on JSI; fragile across React Native upgrades. Sync failures, SQLite corruption, or JSI crashes possible on specific Android OEMs. |
| `@firebase/genkit/go` | `v1.6.1` | MEDIUM | Rapidly evolving framework; v2 could force a major rewrite of the voice/chat pipeline. Core logic is partially decoupled. |
| `glob` (transitive) | old | MEDIUM | Deprecated: "Old versions of glob are not supported, and contain widely publicized security vulnerabilities." (pnpm-lock.yaml:5043) |
| `inflight` (transitive) | old | MEDIUM | Deprecated: "This module is not supported, and leaks memory." (pnpm-lock.yaml:5236) |
| `rimraf` (transitive) | prior v4 | LOW | Deprecated: "Rimraf versions prior to v4 are no longer supported." (pnpm-lock.yaml:6882) |
| `domexception` (transitive) | old | LOW | Deprecated: "Use your platform's native DOMException instead." (pnpm-lock.yaml:6132) |
| `bytes` (transitive) | old | LOW | Deprecated: "Use @exodus/bytes instead." (pnpm-lock.yaml:7708) |

---

## TODOs / FIXMEs

| File | Line | Comment | Priority |
|------|------|---------|----------|
| `apps/web-vite/app/routes/_authenticated._admin.patients.lazy.tsx` | 140 | `// TODO: implement patient filtering` | LOW |
| `services/backend/reports/service.go` | 605 | `// ---- Scheduled Reports (TODO: Phase 22 - Nurse Clinical Tools) ----` | LOW |
| `services/backend/patients/agent_adapter.go` | 99 | `// TODO(Phase 22): Implement cross-service call to appointments service.` | LOW |
| `services/backend/tenant/middleware.go` | 40 | `// TODO: Send to audit service` | LOW |
| `apps/mobile-patient/src/app/emergency.tsx` | 7 | `// TODO: Get from tenant config or environment` | **RESOLVED** — uses EXPO_PUBLIC_EMERGENCY_* env vars 2026-04-30 |

---

## Architecture Smells

| Smell | Location | Details | Suggested Fix |
|-------|----------|---------|---------------|
| Client-side `session.ts` stub returns `null` | `apps/web-vite/app/lib/server/session.ts:15-16` | This is actually the **intentional** client-safe re-export pattern for TanStack Start; the real implementation is in `session.server.ts`. The old concern (2026-04-22) flagged this as a risk, but it is working as designed. | [DOCUMENTATION] Add a comment clarifying this is the expected client-safe no-op. |
| Mobile data-layer stubs for unused namespaces | `apps/mobile-staff/src/lib/data-layer/runtime.ts`, `apps/mobile-patient/src/lib/data-layer/runtime.ts` | Staff runtime omits `billing summary` and `compliance summary` (intentional -- staff uses different workflows). Patient runtime omits `getPatientById`, `listTasks`, `listWards`, `listAlerts` (intentional -- staff-facing). The factory may throw at runtime if called. | Add explicit `notImplemented` stubs that throw descriptive errors, or document the omissions in the factory contract. |
| `console.log` in E2E setup/teardown | `apps/web-vite/e2e/global-setup.ts`, `global-teardown.ts` | Acceptable for test infrastructure, but `console.log` with user IDs and profile state could leak PII in CI logs if not sanitized. | Replace with a structured test logger that redacts IDs. |
| `observability/auth/alerts.go` hard-coded thresholds | `services/backend/observability/auth/alerts.go` (634 lines, no tests) | Alert thresholds and routing rules are hard-coded; changes to tenant schema or auth flows can trigger false positives or miss real breaches. | Extract thresholds into config structs and add table-driven tests for each alert rule. |
| Reports service query monolith | `services/backend/reports/service.go` | All report domains (inventory, billing, fulfillment, etc.) bundled in one 1,423-line file. | Split into per-domain report packages; add cursor-based pagination; route read-heavy reports to a read replica. |
| System theme in settings reads matchMedia at click time | `apps/web-vite/app/routes/_authenticated._admin.settings.tsx` | Theme toggle queries `matchMedia` only when the user clicks, so if the system preference changes while the settings page is open, the UI does not live-update. | Intentional simplification after removing `systemPrefersDark` state+effect. Can subscribe to matchMedia changes for live reactivity if needed. |

---

## Accessibility Concerns

| Concern | Severity | Location | Details | Status |
|---------|----------|----------|---------|--------|
| React key collision in AppSidebar.tsx | MEDIUM | `apps/web-vite/app/components/shell/AppSidebar.tsx` | Nav items used unstable identifiers as keys. | **RESOLVED** -- uses indexed fallback keys |
| Keyboard a11y regression in settings.tsx | MEDIUM | `apps/web-vite/app/routes/_authenticated._admin.settings.tsx` | `role="radio"` with `tabIndex={-1}` broke keyboard navigation. | **RESOLVED** -- removed role=radio/tabIndex=-1 |
| Sidebar width mismatch | LOW | `apps/web-vite/app/components/shell/AppSidebar.tsx` | `--sidebar-width-icon: 2.5rem` conflicted with `4rem` constant. | **RESOLVED** -- override removed |
| Always-on notification dot in TopNav.tsx | LOW | `apps/web-vite/app/components/shell/TopNav.tsx` | Red notification dot was always visible regardless of actual unread count. | **RESOLVED** -- dot removed until wired to data |
| `CalendarPanel` inline `components` arrow function | MEDIUM | `apps/web-vite/app/components/shell/RightSidebarDrawer.tsx` | `components` prop recreated as an inline arrow-function mapping on every render. | **RESOLVED** -- extracted CalendarDayButtonWrapper component 2026-04-30 |

---

## Compliance & Regulatory

| Concern | Regulation | Status | Notes |
|---------|------------|--------|-------|
| OpenFGA shadow mode -- authorization not enforced | DPDP Act 2023 / HIPAA-style audit | Active risk | Shadow mode logs decisions but never denies. Compliance requirements that demand policy enforcement are unmet. Flip to `enforce` blocked on operator review. |
| ABDM sandbox end-to-end verification incomplete | Indian Government ABDM mandate | Active risk | Backend callback HMAC+ECDSA verification is coded but cannot be verified without external sandbox credentials. |
| All patient data in India (DPDP Act 2023) | DPDP Act 2023 | Verified | DigitalOcean BLR1 region confirmed in AGENTS.md and infrastructure. No cross-border data leakage detected in code. |
| Sentry PII redaction placeholder | DPDP Act 2023 / PHI protection | **RESOLVED** | Regex-based redaction implemented 2026-04-30. Verify with security audit. |
| Mobile emergency screen hardcodes hospital data | DPDP Act 2023 (tenant isolation) | **RESOLVED** | `EXPO_PUBLIC_EMERGENCY_*` env vars with Indian defaults (108) 2026-04-30. |

---

## Recently Resolved (since 2026-04-25)

| Concern | Resolution Date | How Resolved |
|---------|-----------------|--------------|
| React key collision in AppSidebar.tsx | 2026-04-30 | Uses indexed fallback keys for stable rendering. |
| Keyboard a11y regression in settings.tsx | 2026-04-30 | Removed `role="radio"` and `tabIndex={-1}` that broke keyboard navigation. |
| Sidebar width mismatch | 2026-04-30 | Removed CSS override so `--sidebar-width-icon: 2.5rem` aligns with the `4rem` constant usage. |
| Always-on notification dot in TopNav.tsx | 2026-04-30 | Removed unconditional red dot; will be wired to actual unread notification data. |
| `handleEventClick` single-use wrapper | 2026-04-30 | Removed unnecessary wrapper function around `handleSelectEvent`. |
| `setAccent` no-op wrapper | 2026-04-30 | Removed wrapper that only forwarded to the underlying setter. |
| `systemPrefersDark` state+effect over-engineering | 2026-04-30 | Now reads `matchMedia` directly instead of maintaining redundant state and effect. |
| `routerState` temp variable | 2026-04-30 | Collapsed temporary variable; used `useRouterState()` result directly. |
| `scrollContainer`/`scrollTo` temps | 2026-04-30 | Collapsed temporary variables in scroll helper functions. |
| VP Check Tool broken | 2026-04-23 | ESM conflict resolved; `vp check` runs format + lint cleanly across 480 files. |
| Empty catch block in root route | 2026-04-22 | Added `console.error` logging for `localStorage` parse failures in `apps/web-vite/app/routes/__root.tsx`. |
| Raw error throws in `withAuth` | 2026-04-22 | `withAuth` and `callWithAuth` now throw errors with `statusCode: 401` attached. |
| Auth middleware console logging | 2026-04-22 | All informational `console.log` statements guarded behind `import.meta.env.DEV`. `console.error` for failures remains unguarded. |
| OpenFGA shadow-mode data leakage | 2026-04-22 | Replaced `process.env.NODE_ENV` check with `import.meta.env.DEV`; removed production console-log branch entirely. |
| Packages zero dedicated tests | 2026-04-22 | Added `packages/api-client/src/schemas.test.ts` (7 tests) and `packages/ui/src/lib/utils.test.ts` (4 tests). |
| RBAC permissions matrix has zero tests | 2026-04-30 | Tests exist in `rbac_test.go` covering `HasPermission`, `HasAnyPermission`, `HasAllPermissions`, `GetPermissionInfo`, `GetPermissionGroups`, wildcard matching, and convenience `Can*` functions. All 21 tests passing. |
| JWT validator and replay guard zero tests | 2026-04-30 | `validator_test.go` added with 47 test cases covering constructor, parsing, header validation, claims validation, replay protection, clock skew, and edge cases. 100% `validator.go` function coverage. |
| LiveKit production deployment | 2026-04-23 | Dedicated TURN LB (`livekit-turn-blr1`) at `209.38.127.32`, DNS `turn.voice.khanect.com`. Backend patched with internal K8s service URL. |
| Web-vite production deployment | 2026-04-23 | 2 replicas running at `omni.khanect.com`. Fixed client bundle leak, Dockerfile, health probes, and K8s secret patching. |
| Bundle optimization (Batch A--D) | 2026-04-23 | Production build reduced 65% (20.2MB -> 7.0MB). Disabled source maps, removed unused fonts, reduced gcTime, lazy-loaded VideoCallDialog. |
| Real session resolution for server data helpers | 2026-04-23 | `session.server.ts` implements full JWT-validated session resolution via Supabase server client. The client-safe `session.ts` stub is intentional. |
| Staging environment removal | 2026-04-23 | All staging K8s namespaces, load balancers, DOCR tags, DNS records, CI/CD workflows, and code references deleted. |
| Sentry PII redaction no-op | 2026-04-30 | Implemented regex-based redaction (emails, phones, Aadhaar, UUIDs, JWTs) plus `User.Email`/`Username` hashing. `RecoverPanic` re-panic removed. |
| Hardcoded localhost fallbacks | 2026-04-30 | `requireEnv` helper throws in production for missing ENCORE_API_BASE, LIVEKIT_API_URL, OPENFGA_API_URL, EXPO_PUBLIC_API_URL, etc. |
| Console emissions in production | 2026-04-30 | Debug `console.log`/`console.warn` guarded behind `import.meta.env.DEV` (web) and `__DEV__` (mobile). Observability logging early-returns in production. |
| Unbounded Promise.all | 2026-04-30 | Replaced with sequential await in fulfillment-data.ts, billing-data.ts, schedule-data.ts. |
| `CalendarPanel` inline components | 2026-04-30 | Extracted `CalendarDayButtonWrapper` + `useDaysWithEvents` hook. |
| `as any` casts in AppSidebar + error-components | 2026-04-30 | Removed all `as any` casts; use `FileRouteTypes['to']` for typed navigation. |
| `PlatformSidebar` persona mismatch | 2026-04-30 | Added `"platform"` to `PersonaType`, persona selector, command palette, and AppShell mapping. |
| Hardcoded emergency contact | 2026-04-30 | Replaced Apollo Hospital with `EXPO_PUBLIC_EMERGENCY_*` env vars. |

---

*Concerns audit: 2026-04-30*
