# Codebase Concerns

**Analysis Date:** 2026-04-22

## Tech Debt

**Stub Session Resolution (Web Server Layer):**
- Issue: `apps/web-vite/app/lib/server/session.ts` is a hard-coded stub returning `null`. It was created to "unblock the build for Phase 08-10" but has never been replaced with real session resolution.
- Files: `apps/web-vite/app/lib/server/session.ts`
- Impact: Any server-side data helper that relies on this stub will fail to resolve the caller's tenant or identity, breaking RLS-enforced server queries if the call path is ever exercised in SSR or server-function middleware.
- Fix approach: Wire the stub into the TanStack Start request context or the existing `tenantFunctionMiddleware` so that server data helpers receive the same JWT-validated session used by routes.

**OpenFGA Production Allow-All Fallback:**
- Issue: OpenFGA is deployed to staging but production runtime is unconfigured. The authorization layer falls back to `disabled` / allow-all when `OPENFGA_API_URL`, `STORE_ID`, or `MODEL_ID` are missing.
- Files: `apps/web-vite/app/lib/auth/openfga-client.ts`, `config/openfga/authorization-model.fga`
- Impact: Production authorization decisions are not enforced by the fine-grained model; tenant isolation depends entirely on RLS, which is a single-layer defense.
- Fix approach: Roll out K8s Secrets for OpenFGA env vars, run `scripts/openfga/transition-mode.mjs` validation, then flip from `shadow` to `enforce`.

**LiveKit Production Gap:**
- Issue: LiveKit manifests and staging deployment exist, but production DNS, node firewall rules, and secrets are not yet applied.
- Files: `infra/livekit/values.production.yaml`, `services/backend/agent/livekit_agent.go`
- Impact: Video call and voice-AI features cannot run in production; staging is the only verified environment.
- Fix approach: Complete DNS provisioning, apply node firewall, inject `LIVEKIT_API_KEY` / `LIVEKIT_API_SECRET` into the `web-env` K8s Secret, and verify via `scripts/check-livekit-secrets.mjs`.

**VP Check Tool Broken:**
- Issue: `vp check` is currently broken due to a root `vite.config.ts` ES module scope issue. Agents must run `vp lint` + `tsc --noEmit` separately.
- Files: `apps/web-vite/vite.config.ts`
- Impact: Local developer feedback loop is slower; the unified check command documented in VP CLI cannot be trusted.
- Fix approach: Resolve the ESM scoping conflict in the root Vite+ configuration so that `vp check` can be re-enabled in CI and local workflows.

**Mobile Data-Layer Explicit Stubs:**
- Issue: Both mobile apps carry explicit stub runtimes for namespaces they do not use (billing summary, compliance summary, staff, tasks, wards, alerts).
- Files: `apps/mobile-staff/src/lib/data-layer/runtime.ts`, `apps/mobile-patient/src/lib/data-layer/runtime.ts`
- Impact: Dead code that may confuse future developers into thinking these modules are wired; increases bundle size slightly.
- Fix approach: Remove stubs and let the runtime throw a clear "not implemented" error, or implement the missing namespaces.

**Empty Catch Block in Root Route:** ✅ **Fixed 2026-04-22**
- Issue: `apps/web-vite/app/routes/__root.tsx` swallows `localStorage` JSON parse errors with an empty `catch (e) {}` inside an inline script.
- Files: `apps/web-vite/app/routes/__root.tsx`
- Impact: Corrupt theme state in `localStorage` silently fails, potentially leaving users with a flash of un-themed content.
- Fix: Added `console.error` logging for parse failures; system preference fallback already present.
- Verification: `vp test --run` 379 tests passing, lint clean.

**Scheduled Reports Stub:**
- Issue: `services/backend/reports/service.go` contains a commented TODO block for "Scheduled Reports (Phase 22 - Nurse Clinical Tools)" that is not implemented.
- Files: `services/backend/reports/service.go`
- Impact: Scheduled/periodic report generation is unavailable.
- Fix approach: Implement cron-triggered report generation or remove the placeholder comment.

## Known Bugs

**Raw Error Throws in `withAuth`:** ✅ **Fixed 2026-04-22**
- Symptoms: `withAuth` and `callWithAuth` threw raw `new Error("No active session - please log in")` without a `statusCode`.
- Files: `apps/web-vite/app/lib/server-fns/with-auth.ts`
- Fix: Both functions now throw errors with `statusCode: 401` attached, enabling `isRecoverableAuthError()` and error boundaries to handle them consistently.
- Verification: `vp test --run` 379 tests passing.

**ABDM Sandbox Verification Blocked:**
- Symptoms: Backend callback HMAC+ECDSA verification is fully coded but cannot be end-to-end verified.
- Files: `services/backend/abdm/callbacks.go`, `services/backend/abdm/client.go`
- Trigger: Any ABDM health-data exchange flow.
- Workaround: None; blocked on external sandbox credentials from the Indian government's ABDM program.

**Patient Filtering Not Implemented:**
- Symptoms: The patients list page has a filter UI but no backend filtering logic.
- Files: `apps/web-vite/app/routes/_authenticated._admin.patients.lazy.tsx`
- Trigger: Clicking filter controls on the patients page.
- Workaround: Client-side search only; no server-side filtering.

## Security Considerations

**Auth Middleware Console Logging:** ✅ **Fixed 2026-04-22**
- Risk: The `_authenticated.tsx` layout, `jwt-interceptor.ts`, `tenant-context.ts`, and `browser-session.ts` all emitted `console.log` statements that included session presence, user IDs, tenant IDs, and JWT token lengths.
- Files: `apps/web-vite/app/routes/_authenticated.tsx`, `apps/web-vite/app/lib/server-fns/middleware/jwt-interceptor.ts`, `apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts`, `apps/web-vite/app/lib/auth/browser-session.ts`
- Fix: All informational `console.log` statements guarded behind `import.meta.env.DEV`. `console.error` calls for actual failures remain unguarded.
- Verification: `vp lint` clean, `vp test --run` 379 tests passing.

**OpenFGA Shadow-Mode Data Leakage:** ✅ **Fixed 2026-04-22**
- Risk: Shadow mode logged every authorization decision to the console (`apps/web-vite/app/lib/auth/observability.ts`). In production, if shadow mode was accidentally left on, this leaked user-action tuples.
- Files: `apps/web-vite/app/lib/auth/observability.ts`
- Fix: Replaced `process.env.NODE_ENV === "development"` check with `import.meta.env.DEV`. Removed the separate "production" console-log branch entirely — authorization metrics are still tracked in memory but never emitted to console in production builds.
- Verification: `vp test --run` 379 tests passing (including OpenFGA auth check tests).

**Hardcoded Localhost Fallbacks in Mobile:**
- Risk: Mobile auth clients and tRPC clients fall back to `http://localhost:3000` when `EXPO_PUBLIC_API_URL` is missing.
- Files: `apps/mobile-patient/src/lib/auth/auth-client.ts`, `apps/mobile-staff/src/lib/auth/auth-client.ts`, `apps/mobile-patient/src/lib/trpc/client.ts`, `apps/mobile-staff/src/lib/trpc/client.ts`
- Current mitigation: Build-time env vars are expected to be set in EAS.
- Recommendations: Fail fast (throw) on missing API URL in release builds rather than silently falling back to localhost.

**Panic Recovery Re-Panics:**
- Risk: `services/backend/agent/sentry.go` recovers from panics, reports to Sentry, then re-panics. In a Go HTTP server this will crash the process.
- Files: `services/backend/agent/sentry.go`
- Current mitigation: Encore's runtime may catch the second panic at the request boundary.
- Recommendations: Return an error instead of re-panicking, or ensure the call site always defers `RecoverPanic` inside a goroutine that can be safely restarted.

## Performance Bottlenecks

**Reports Service Monolith:**
- Problem: `services/backend/reports/service.go` is 1,285 lines with no test coverage. It runs heavy COUNT/SUM queries directly against the tenant database.
- Files: `services/backend/reports/service.go`
- Cause: All report types (inventory, billing, fulfillment, etc.) are bundled in a single service file without query pagination or read-replica routing.
- Improvement path: Split into per-domain report packages, add cursor-based pagination, and route read-heavy reports to a read replica.

**Web Unit Test Suite Duration:**
- Problem: Full web-vite test suite (~379 tests) takes ~280 seconds.
- Files: `apps/web-vite/` (Vitest config)
- Cause: Large component tree renders, heavy mocking, and no test-level parallelism beyond 4 CI shards.
- Improvement path: Shard locally via `VITEST_SHARD`, move slow integration-style tests to Playwright, and audit slowest tests with `vitest --reporter=verbose`.

**Unbounded `Promise.all` in Server Data Helpers:**
- Problem: Multiple server data files fire unbounded `Promise.all` for multi-table joins (e.g., billing, schedule, fulfillment).
- Files: `apps/web-vite/app/lib/server/billing-data.ts`, `apps/web-vite/app/lib/server/schedule-data.ts`, `apps/web-vite/app/lib/server/fulfillment-data.ts`
- Cause: No concurrency limit on parallel Supabase queries; a single request can spawn 6+ simultaneous DB connections.
- Improvement path: Replace with `p-map` or a concurrency-limited queue, or collapse queries into fewer RPC calls.

## Fragile Areas

**RBAC Permissions File:**
- Files: `services/backend/rbac/permissions.go` (703 lines, no tests)
- Why fragile: Large permission matrix defined in Go structs; a single typo in a resource/action string breaks authorization silently.
- Safe modification: Add a unit test that reflects over the permission map and asserts every action has a non-empty description and valid scope.
- Test coverage: None.

**Observability Auth Alerts:**
- Files: `services/backend/observability/auth/alerts.go` (634 lines, no tests)
- Why fragile: Alert thresholds and routing rules are hard-coded; changes to tenant schema or auth flows can trigger false positives or miss real breaches.
- Safe modification: Extract thresholds into config structs and add table-driven tests for each alert rule.
- Test coverage: None.

**ABDM Repository & Types:**
- Files: `services/backend/abdm/repository.go` (629 lines, no tests), `services/backend/abdm/types.go` (537 lines, no tests), `services/backend/abdm/callbacks.go` (417 lines, no tests)
- Why fragile: ABDM integration is blocked on external credentials, so this code has never run in production. Schema drift in the Indian government APIs will break unmarshaling.
- Safe modification: Add contract tests against the ABDM sandbox schema once credentials are available; use `json.RawMessage` for unknown fields.
- Test coverage: None.

**JWT Validator & Replay Guard:**
- Files: `services/backend/security/jwt/validator.go` (470 lines, no tests), `services/backend/security/jwt/replay.go` (258 lines, no tests)
- Why fragile: Cryptographic validation logic without dedicated tests is high-risk; clock-skew tolerances and replay nonce windows are sensitive to change.
- Safe modification: Add property-based tests for clock skew and boundary conditions; fuzz the validator.
- Test coverage: None.

**Mobile Sync Worker:**
- Files: `apps/mobile-staff/src/lib/sync/worker.ts` (564 lines, no tests), `apps/mobile-patient/src/lib/sync/worker.ts` (244 lines, no tests)
- Why fragile: Offline-first synchronization logic with WatermelonDB fallback chains; race conditions during sync can corrupt local state.
- Safe modification: Model the sync state machine as a pure reducer and test it independently of the DB layer.
- Test coverage: None for staff worker; patient worker has no dedicated tests.

**Large Route Files Without Tests:**
- Files: `apps/web-vite/app/routes/_authenticated._facilities.facilities.lazy.tsx` (917 lines), `apps/web-vite/app/routes/_authenticated._fulfillment.queue.lazy.tsx` (707 lines), `apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.lazy.tsx` (678 lines)
- Why fragile: These route files mix data fetching, UI rendering, and state management. A schema change in the underlying server function can break the entire page.
- Safe modification: Extract presentational components and test them in isolation; keep route files thin.
- Test coverage: None.

## Scaling Limits

**Self-Hosted CI Runners:**
- Current capacity: 2 runners × 3 GB RAM on a Hostinger VPS.
- Limit: Backend Go tests + TypeScript build + 4-shard web tests + Playwright E2E can exhaust RAM or queue for long periods during peak PR activity.
- Scaling path: Add a third runner or migrate the web build to GitHub-hosted runners while keeping self-hosted runners for secrets-dependent jobs.

**CloudNativePG Single Cluster:**
- Current capacity: 1 CloudNativePG cluster with 10 databases.
- Limit: No read replicas configured; heavy report queries and real-time analytics compete with OLTP traffic.
- Scaling path: Provision a read replica for report/analytics workloads, or evaluate TimescaleDB for time-series metrics.

**Supabase Self-Hosted Services:**
- Current capacity: GoTrue, PostgREST, Realtime, Kong running in-cluster.
- Limit: Kong is a single-point bottleneck for all API traffic; no horizontal pod autoscaler defined in the base manifests.
- Scaling path: Add HPA definitions for Kong and PostgREST; separate Realtime into its own node pool.

## Dependencies at Risk

**React Grid Layout:**
- Risk: `react-grid-layout` v2.2.3 is used for the dashboard grid. It has a history of breaking changes across minor versions and limited React 19 compatibility testing.
- Impact: Dashboard widgets may fail to render or drag-resize after a React upgrade.
- Migration plan: Evaluate `@dnd-kit/core` + a custom grid implementation, or pin `react-grid-layout` and monitor its React 19 support issues.

**WatermelonDB on Mobile:**
- Risk: WatermelonDB v2 is used for offline-first clinical data. It relies on JSI and can be fragile across React Native upgrades.
- Impact: Sync failures, SQLite corruption, or JSI crashes on specific Android OEMs.
- Migration plan: Maintain the memory-cache fallback (already implemented) and evaluate `op-sqlite` as a more stable alternative.

**Genkit v1.6.1 (Agent Service):**
- Risk: Genkit is a rapidly evolving framework; v1.6.1 may become outdated quickly.
- Impact: Breaking changes in Genkit v2 could force a major rewrite of the voice/chat pipeline.
- Migration plan: Keep the agent service's core logic decoupled from Genkit-specific types; wrap Genkit calls in an internal port interface.

## Missing Critical Features

**Real Session Resolution for Server Data Helpers:**
- Problem: `session.ts` is a stub; server data helpers cannot reliably resolve the caller in SSR.
- Blocks: True server-side rendering of tenant-scoped pages, server-function-to-Encore authentication.

**ABDM Sandbox Integration:**
- Problem: No verified end-to-end ABDM flow.
- Blocks: Government-mandated health data exchange for Indian hospitals.

**Mobile Store Submissions:**
- Problem: EAS build workflow exists, but Apple Developer and Google Play accounts are not set up.
- Blocks: Production distribution of patient and staff mobile apps.

**OpenFGA Enforce Mode Rollout:**
- Problem: Shadow mode is active; enforce mode is ready but not flipped.
- Blocks: Fine-grained authorization in production; audit/compliance requirements that demand policy enforcement.

## Test Coverage Gaps

**Backend — Large Untested Files:**
- What's not tested: `reports/service.go` (1,285 lines), `rbac/permissions.go` (703 lines), `observability/auth/alerts.go` (634 lines), `abdm/repository.go` (629 lines), `rbac/middleware.go` (546 lines), `billing/invoice.go` (539 lines), `abdm/types.go` (537 lines), `agent/livekit_agent.go` (521 lines), `security/jwt/validator.go` (470 lines), `abdm/client.go` (437 lines), `observability/auth/logging.go` (425 lines), `abdm/callbacks.go` (417 lines), `rbac/checker.go` (399 lines), `billing/payment.go` (387 lines), `billing/claim.go` (366 lines), `agent/genkit_voice_pipeline.go` (358 lines), `auth/verifier.go` (352 lines), `inpatient/ward.go` (341 lines), `referrals/service.go` (316 lines), `agent/repository.go` (303 lines), `inpatient/service.go` (268 lines), `fulfillment/fulfillment.go` (266 lines), `observability/auth/metrics.go` (265 lines), `security/jwt/replay.go` (258 lines).
- Files: All listed above under `services/backend/`
- Risk: Business logic, authorization, billing, security, and ABDM integrations can break silently.
- Priority: High for `security/jwt/validator.go`, `rbac/permissions.go`, `billing/invoice.go`; Medium for `reports/service.go`; Low for `abdm/*` until sandbox credentials are available.

**Web-Vite — Large Untested Server Functions & Routes:**
- What's not tested: `app/lib/server-fns/patients.ts` (634 lines), `app/lib/server/billing-data.ts` (581 lines), `app/lib/server-fns/platform.ts` (440 lines), `app/lib/server/schedule-data.ts` (432 lines), `app/lib/server/fulfillment-data.ts` (413 lines), `app/lib/server/facilities-data.ts` (405 lines), `app/routes/_authenticated._facilities.facilities.lazy.tsx` (917 lines), `app/routes/_authenticated._fulfillment.queue.lazy.tsx` (707 lines).
- Files: All listed above under `apps/web-vite/`
- Risk: Schema drift in Supabase or server-function middleware changes will break UI routes without failing any tests.
- Priority: High for `patients.ts` and `billing-data.ts`; Medium for route files.

**Packages — Zero Dedicated Tests:** ✅ **Fixed 2026-04-22**
- What was missing: `packages/api-client` had **0** test files. `packages/ui` had **0** test files.
- Files: `packages/api-client/src/`, `packages/ui/src/`
- Fix: Added `packages/api-client/src/schemas.test.ts` (7 tests covering UUID validation, patient creation, schedule events). Added `packages/ui/src/lib/utils.test.ts` (4 tests covering `cn` tailwind-merge utility).
- Verification: Both packages pass `pnpm test` and `pnpm run typecheck` independently.

**Mobile — Core Sync & Auth Untested:**
- What's not tested: `apps/mobile-staff/src/lib/sync/worker.ts` (564 lines), `apps/mobile-staff/src/lib/api.ts` (399 lines), `apps/mobile-staff/src/lib/auth/auth-client.ts` (308 lines), `apps/mobile-patient/src/hooks/useVoiceRoom.ts` (467 lines), `apps/mobile-patient/src/lib/auth/token.ts` (274 lines), `apps/mobile-patient/src/db/syncQueue.ts` (255 lines).
- Files: All listed above under `apps/mobile-*/`
- Risk: Offline sync corruption, auth token mishandling, and voice-room state bugs will only surface in production or manual QA.
- Priority: High for `sync/worker.ts` and `auth-client.ts` in both apps; Medium for `useVoiceRoom.ts`.

---

*Concerns audit: 2026-04-22*
