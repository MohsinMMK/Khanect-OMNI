# Known Concerns & Technical Debt

**Analysis Date:** 2026-05-10 | **Last Cleanup:** 2026-05-10

## Open Concerns Summary

| Category | Count | Severe (CRITICAL/HIGH) |
|----------|-------|------------------------|
| Critical Risks | 3 | LiveKit privileged container, OpenFGA shadow mode, ABDM sandbox |
| Security | 0 | — |
| RLS / Tenant Isolation | 0 | — |
| Performance | 5 | Reports monolith |
| Maintainability | 8 | Zero-test backend files, large route files, `any` types, skipLibCheck |
| Dependencies | 8 | react-grid-layout, watermelondb, genkit, 5 deprecated transitive |
| TODOs / FIXMEs | 4 | — |
| Architecture Smells | 6 | — |
| Accessibility | 0 | — |
| Compliance | 2 | OpenFGA shadow, ABDM sandbox |
| **Total Open** | **31** | **3 critical** |

---

## Critical Risks

| Concern | Severity | Location | Impact | Mitigation Status |
|---------|----------|----------|--------|-------------------|
| LiveKit production container runs as root and privileged | CRITICAL | `infra/livekit/values.production.yaml:100-101` | `runAsUser: 0` + `privileged: true` violates least-privilege; container compromise grants host root access | Open — manifest committed as-is |
| OpenFGA authorization not enforced in production | CRITICAL | `apps/web-vite/app/lib/auth/openfga-client.ts`, `config/openfga/authorization-model.fga` | All authorization decisions are logged but never enforced; tenant isolation is a single-layer defense (RLS only). Compliance/audit requirements are unmet. | Blocked on operator review of shadow logs before flipping to `enforce` |
| ABDM integration never end-to-end verified | CRITICAL | `services/backend/abdm/callbacks.go`, `services/backend/abdm/client.go` | Government-mandated health data exchange cannot be verified; schema drift in Indian government APIs will break unmarshaling in production. | Blocked on external sandbox credentials |

> **Resolved:** JWT validator tests added (`validator_test.go`, 47 cases, 100% `validator.go` coverage). See Recently Resolved.

---

## Performance Concerns

| Concern | Severity | Location | Details |
|---------|----------|----------|---------|
| Reports service monolith — no pagination, no read replicas | HIGH | `services/backend/reports/service.go` (1,423 lines, no tests) | Heavy COUNT/SUM queries run directly against the tenant database. All report types bundled in one file without cursor-based pagination or read-replica routing. |
| Web unit test suite duration | MEDIUM | `apps/web-vite/` (~379 tests) | Full suite takes ~280 seconds. No local sharding; CI uses 4 shards but local dev is slow. |
| CloudNativePG single cluster — no read replicas | MEDIUM | `infra/k8s/` (CloudNativePG manifests) | Heavy report queries and OLTP traffic compete on the same cluster. |
| Supabase self-hosted services — no HPA | MEDIUM | `infra/k8s/base/` | Kong and PostgREST lack HorizontalPodAutoscaler definitions; Kong is a single-point bottleneck. |
| Self-hosted CI runners RAM limit | MEDIUM | `.github/workflows/` | 2 runners × 3 GB RAM on Hostinger VPS; backend Go tests + TypeScript build + 4-shard web tests + Playwright E2E can exhaust RAM or queue. |
| Multiple events in same time slot may overlap in timeline view | LOW | `apps/web-vite/app/components/calendar/` | Timeline view does not handle event collision detection when multiple appointments share the same time slot. |

> **Resolved:** Unbounded `Promise.all` → sequential await; CalendarPanel inline components extracted; bundle optimization (Batch A–D, 65% reduction). See Recently Resolved.

---

## Maintainability Issues

| Issue | Severity | Location | Details |
|-------|----------|----------|---------|
| Large backend files with zero test coverage | HIGH | `services/backend/reports/service.go`, `observability/auth/alerts.go`, `abdm/repository.go`, `billing/invoice.go`, `abdm/types.go`, `agent/livekit_agent.go`, `observability/auth/logging.go`, `abdm/callbacks.go`, `billing/payment.go`, `billing/claim.go`, `agent/genkit_voice_pipeline.go`, `auth/verifier.go`, `inpatient/ward.go`, `referrals/service.go`, `agent/repository.go`, `inpatient/service.go`, `fulfillment/fulfillment.go`, `observability/auth/metrics.go`, `security/jwt/replay.go` | Business logic, authorization, billing, security, and ABDM integrations can break silently. |
| Large web route files without tests | MEDIUM | `apps/web-vite/app/routes/_authenticated._facilities.facilities.lazy.tsx` (917 lines), `_authenticated._fulfillment.queue.lazy.tsx` (707 lines), `_authenticated._fulfillment.fulfillment.lazy.tsx` (678 lines) | Route files mix data fetching, UI rendering, and state management. Schema drift breaks the entire page. |
| `any` types in production code | MEDIUM | `apps/web-vite/app/lib/server-fns/with-auth.ts:16,44`, `app/components/tables/platform-hospitals-table.tsx:235,236,323,517,518`, `app/lib/server/staff-data.ts:168-169,207-208` | `withAuth`/`callWithAuth` use `any` for generic constraints; platform table casts router params with `as any`; staff data uses `any` for Supabase query workaround. |
| `skipLibCheck: true` in all tsconfigs | MEDIUM | `apps/web-vite/tsconfig.json`, `apps/mobile-patient/tsconfig.json`, `apps/mobile-staff/tsconfig.json`, `packages/*/tsconfig.json` | Masks type errors from dependencies; upgrades may introduce breaking type changes that compile silently. |
| Mobile apps use hardcoded hex colors | MEDIUM | `apps/mobile-patient/src/app/*.tsx`, `components/voice/*.tsx`, `apps/mobile-staff/src/app/*.tsx` | Extensive `#2563eb`, `#6b7280`, `#dc2626`, `#ffffff`, etc. violate the "no hardcoded values" design-system rule. Makes theming impossible. |
| Mobile sync workers untested | MEDIUM | `apps/mobile-staff/src/lib/sync/worker.ts` (564 lines), `apps/mobile-patient/src/lib/sync/worker.ts` (244 lines) | Offline-first sync logic with WatermelonDB fallback chains; race conditions can corrupt local state. |
| Patient filtering not implemented | LOW | `apps/web-vite/app/routes/_authenticated._admin.patients.lazy.tsx:140` | Filter UI exists but backend filtering is a TODO; only client-side search works. |
| Scheduled reports stub | LOW | `services/backend/reports/service.go:605` | `CreateScheduledReport` API exists but the actual cron-triggered generation is a TODO for Phase 22. |
| Cross-service patient history stub | LOW | `services/backend/patients/agent_adapter.go:99` | `GetPatientHistory` returns an empty slice with a TODO to call the appointments service. |
| Tenant middleware audit logging stub | LOW | `services/backend/tenant/middleware.go:40` | `// TODO: Send to audit service` — tenant access is not logged to the audit service. |

> **Resolved:** `as any` casts removed from AppSidebar + error-components; PlatformSidebar persona fixed; emergency contact env vars. See Recently Resolved.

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

> **Resolved:** Emergency screen TODO replaced with `EXPO_PUBLIC_EMERGENCY_*` env vars.

---

## Architecture Smells

| Smell | Location | Details | Suggested Fix |
|-------|----------|---------|---------------|
| Client-side `session.ts` stub returns `null` | `apps/web-vite/app/lib/server/session.ts:15-16` | This is actually the **intentional** client-safe re-export pattern for TanStack Start; the real implementation is in `session.server.ts`. The old concern (2026-04-22) flagged this as a risk, but it is working as designed. | [DOCUMENTATION] Add a comment clarifying this is the expected client-safe no-op. |
| Mobile data-layer stubs for unused namespaces | `apps/mobile-staff/src/lib/data-layer/runtime.ts`, `apps/mobile-patient/src/lib/data-layer/runtime.ts` | Staff runtime omits `billing summary` and `compliance summary` (intentional — staff uses different workflows). Patient runtime omits `getPatientById`, `listTasks`, `listWards`, `listAlerts` (intentional — staff-facing). The factory may throw at runtime if called. | Add explicit `notImplemented` stubs that throw descriptive errors, or document the omissions in the factory contract. |
| `console.log` in E2E setup/teardown | `apps/web-vite/e2e/global-setup.ts`, `global-teardown.ts` | Acceptable for test infrastructure, but `console.log` with user IDs and profile state could leak PII in CI logs if not sanitized. | Replace with a structured test logger that redacts IDs. |
| `observability/auth/alerts.go` hard-coded thresholds | `services/backend/observability/auth/alerts.go` (634 lines, no tests) | Alert thresholds and routing rules are hard-coded; changes to tenant schema or auth flows can trigger false positives or miss real breaches. | Extract thresholds into config structs and add table-driven tests for each alert rule. |
| Reports service query monolith | `services/backend/reports/service.go` | All report domains (inventory, billing, fulfillment, etc.) bundled in one 1,423-line file. | Split into per-domain report packages; add cursor-based pagination; route read-heavy reports to a read replica. |
| System theme in settings reads matchMedia at click time | `apps/web-vite/app/routes/_authenticated._admin.settings.tsx` | Theme toggle queries `matchMedia` only when the user clicks, so if the system preference changes while the settings page is open, the UI does not live-update. | Intentional simplification after removing `systemPrefersDark` state+effect. Can subscribe to matchMedia changes for live reactivity if needed. |

---

## Compliance & Regulatory

| Concern | Regulation | Status | Notes |
|---------|------------|--------|-------|
| OpenFGA shadow mode — authorization not enforced | DPDP Act 2023 / HIPAA-style audit | Active risk | Shadow mode logs decisions but never denies. Compliance requirements that demand policy enforcement are unmet. Flip to `enforce` blocked on operator review. |
| ABDM sandbox end-to-end verification incomplete | Indian Government ABDM mandate | Active risk | Backend callback HMAC+ECDSA verification is coded but cannot be verified without external sandbox credentials. |
| All patient data in India (DPDP Act 2023) | DPDP Act 2023 | Verified | DigitalOcean BLR1 region confirmed in AGENTS.md and infrastructure. No cross-border data leakage detected in code. |

> **Resolved:** Sentry PII redaction; mobile emergency contact env vars.

---

## Recently Resolved (since 2026-04-25)

| Concern | Resolution Date | How Resolved |
|---------|-----------------|--------------|
| Missing RLS in migrations 042–044 (36 tables) | 2026-05-10 | Added `ENABLE ROW LEVEL SECURITY` + `CREATE POLICY tenant_isolation_xxx` + `updated_at` triggers to all 36 tables in 042_facilities, 043_waste_cssd, 044_mortuary. Added matching `DROP TRIGGER`/`DROP POLICY` in `.down.sql` files. |
| Missing `FORCE ROW LEVEL SECURITY` in migrations 019–049 | 2026-05-10 | Added `ALTER TABLE ... FORCE ROW LEVEL SECURITY` after every `ENABLE` in 28 migrations. Table owners can no longer bypass RLS. |
| rows.Scan errors silently swallowed (pre-v0.20 APIs) | 2026-05-10 | Flipped `err == nil { append }` → `err != nil { return error }` in `api_billing.go`, `api_discharge.go`, `api_hr.go`, `api_launch.go`, `api_multi_hospital.go`, `api_pharma.go`, `api_portal.go`. ~70 endpoints now propagate scan failures instead of silently dropping bad rows. |
| uuid.MustParse panic risk in api_portal.go | 2026-05-10 | Replaced `uuid.MustParse(did.V)` with `uuid.Parse(did.V)` + `errs.InvalidArgument` error handling. Invalid UUIDs no longer panic the server. |
| Ignored QueryRow errors in api_discharge.go | 2026-05-10 | Changed `_ = QueryRow.Scan(...)` to proper error handling: `sql.ErrNoRows` handled gracefully, all other errors propagated. |

## Previously Resolved (2026-04-25 – 2026-04-30)

| Concern | Resolution Date | How Resolved |
|---------|-----------------|--------------|
| React key collision in AppSidebar.tsx | 2026-04-30 | Uses indexed fallback keys for stable rendering. |
| Keyboard a11y regression in settings.tsx | 2026-04-30 | Replaced broken `role="radio"`/`tabIndex={-1}` with proper WAI-ARIA APG `useRadioGroup` hook (roving tabindex, arrow keys, Home/End). |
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
| Bundle optimization (Batch A–D) | 2026-04-23 | Production build reduced 65% (20.2 MB → 7.0 MB). Disabled source maps, removed unused fonts, reduced gcTime, lazy-loaded VideoCallDialog, added `font-display: swap`, upgraded router prefetch. |
| Real session resolution for server data helpers | 2026-04-23 | `session.server.ts` implements full JWT-validated session resolution via Supabase server client. The client-safe `session.ts` stub is intentional. |
| Staging environment removal | 2026-04-23 | All staging K8s namespaces, load balancers, DOCR tags, DNS records, CI/CD workflows, and code references deleted. |
| Sentry PII redaction no-op | 2026-04-30 | Implemented regex-based redaction (emails, phones, Aadhaar, UUIDs, JWTs) plus `User.Email`/`Username` hashing. `RecoverPanic` re-panic removed. |
| Hardcoded localhost fallbacks | 2026-04-30 | `requireEnv` helper throws in production for missing ENCORE_API_BASE, LIVEKIT_API_URL, OPENFGA_API_URL, EXPO_PUBLIC_API_URL, etc. |
| Console emissions in production | 2026-04-30 | Debug `console.log`/`console.warn` guarded behind `import.meta.env.DEV` (web) and `__DEV__` (mobile). Observability logging early-returns in production. |
| Unbounded Promise.all | 2026-04-30 | Replaced with sequential `await` in `fulfillment-data.ts`, `billing-data.ts`, `schedule-data.ts`. |
| `CalendarPanel` inline components | 2026-04-30 | Extracted `CalendarDayButtonWrapper` + `useDaysWithEvents` hook. |
| `as any` casts in AppSidebar + error-components | 2026-04-30 | Removed all `as any` casts; use `FileRouteTypes['to']` for typed navigation. |
| `PlatformSidebar` persona mismatch | 2026-04-30 | Added `"platform"` to `PersonaType`, persona selector, command palette, and AppShell mapping. |
| Hardcoded emergency contact | 2026-04-30 | Replaced Apollo Hospital with `EXPO_PUBLIC_EMERGENCY_*` env vars. |
| Sidebar landmark label | 2026-04-30 | Added `aria-label="Main navigation"` to sidebar container (shadcn/ui PR #10390 alignment). |
| Settings radio groups | 2026-04-30 | Added `useRadioGroup` hook with roving tabindex, arrow/Home/End keys, per WAI-ARIA APG Radio Group Pattern. |
| Settings tab panel linkage | 2026-04-30 | Added `role="tabpanel"` + `id` to main content so `aria-controls` on nav buttons resolves. |

---

*Concerns audit: 2026-04-30*
