# Technical Concerns & Debt

> Auto-generated codebase analysis — 2026-03-25

---

## Critical Concerns

### Security: OpenFGA Authorization Disabled in Production

- **Issue:** OpenFGA server is not deployed. No pods on DOKS, no container on VPS, no `OPENFGA_*` env vars set. `authorizeAccess()` in `apps/web/src/lib/auth/openfga.ts` falls back to allow-all when `OPENFGA_ENFORCEMENT_MODE` is `disabled` or when not configured.
- **Files:** `apps/web/src/lib/auth/openfga.ts` (lines 288-295, 297-312)
- **Impact:** Every authorization check returns `{ allowed: true }` regardless of user role or resource ownership. Fine-grained access control is completely non-functional.
- **Fix approach:** Deploy OpenFGA on DOKS, create store + publish model from `config/openfga/authorization-model.fga`, write tenant membership tuples, set env vars, run shadow mode with observability before enforcing. Follow `.planning/phases/02-openfga-enforce-rollout/02-ENFORCE-ROLLBACK-CHECKLIST.md`.

### Security: Encore Auth Handler Has Empty Secrets ✅ FIXED

- **Issue:** The Go backend's Encore auth handler (`EncoreAuthHandler`) hardcoded empty strings for `SupabaseURL` and `JWTSecret` instead of loading from environment/secrets.
- **Fix:** Added `secrets` struct with `SupabaseJWTSecret` that loads from Encore secrets or `SUPABASE_JWT_SECRET` env var.
- **Files:** `services/backend/auth/middleware.go`
- **Status:** JWT secrets now properly loaded from Encore secrets or environment variables.

### Security: RLS Policies Depend on Unset Session Variable ✅ FIXED

- **Issue:** Migration `supabase/migrations/20260228120000_tenant_rls_policies.sql` creates RLS policies using `current_setting('app.current_tenant')::uuid`, but no code called `set_tenant_context()`.
- **Fix:** Created `TenantAwareSupabase` wrapper in tRPC context that automatically calls `set_tenant_context()` before queries and `clear_tenant_context()` after.
- **Files:** `apps/web/src/lib/supabase/tenant-context.ts` (new), `apps/web/src/server/trpc/context.ts`
- **Status:** Tenant context is now automatically set for all authenticated requests, enabling proper RLS enforcement.

### Security: No Rate Limiting on tRPC Routes ✅ FIXED

- **Issue:** Rate limiting existed only for mobile proxy endpoints. tRPC routes had no rate limiting.
- **Fix:** Created `trpc-rate-limit.ts` with Redis + in-memory fallback, added `rateLimitMiddleware` to tRPC procedures.
- **Files:** `apps/web/src/lib/trpc-rate-limit.ts` (new), `apps/web/src/server/trpc/trpc.ts`
- **Status:** All tRPC routes now have rate limiting (100 req/min default, configurable via env vars).

### Security: No HTTP Security Headers ✅ FIXED

- **Issue:** No security headers were configured for the web application.
- **Fix:** Added 8 security headers in `next.config.ts`: CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, X-XSS-Protection, X-DNS-Prefetch-Control.
- **Files:** `apps/web/next.config.ts`
- **Status:** All security headers now configured for HIPAA/DPDP compliance.

### Security: Potential Injection in Platform Search

- **Issue:** Super admin user search interpolates untrusted input directly into a Supabase `.or()` filter string: `query.or(\`full_name.ilike.%${search}%,role.ilike.%${search}%\`)`. While Supabase's PostgREST parser handles basic escaping, special characters like `%`, `_`, `,`, `.` in the search string could alter the filter semantics.
- **Files:** `apps/web/src/server/trpc/routers/platform.ts` (line 148)
- **Impact:** A super admin could inadvertently or deliberately craft search strings that match unintended records. Risk is limited to super admin context but violates defense-in-depth.
- **Fix approach:** Escape special PostgREST/SQL LIKE characters (`%`, `_`) in the search input before interpolation, or use separate `.ilike()` calls.

---

## High Priority Concerns

### Backend Audit Logging ✅ FIXED

- **Issue:** Every backend service had stubbed `auditLog()` functions with TODO comments.
- **Fix:** Implemented shared `auditlog` package with comprehensive audit logging across all 5 domain services. Created service-specific audit tables and migrations.
- **Files Created:**
  - `services/backend/auditlog/` - Shared audit logging package
  - 5 service-specific audit table migrations
  - Tests and documentation
- **Files Modified:**
  - `services/backend/patients/service.go`
  - `services/backend/appointments/service.go`
  - `services/backend/billing/service.go`
  - `services/backend/inventory/service.go`
  - `services/backend/reports/service.go`
- **Status:** All CREATE, UPDATE, DELETE, READ operations now produce DPDP-compliant audit records.

### Backend Idempotency Key ✅ FIXED

- **Issue:** `getIdempotencyKey()` in the patients service returns an empty string with a TODO comment. The inventory service references it but the function is non-functional.
- **Fix:** Created comprehensive idempotency package with Redis + in-memory cache, middleware for validation, and database migrations for unique constraints.
- **Files:** `services/backend/idempotency/` (new package)
- **Status:** Idempotency keys fully implemented with 24h TTL, duplicate detection, and middleware integration.

### CI: Backend Tests Allow Failure

- **Issue:** The CI workflow runs Encore tests with `continue-on-error: true`, meaning the CI pipeline reports green even when backend tests fail.
- **Files:** `.github/workflows/ci.yaml` (line 163)
- **Impact:** Backend regressions can merge to master undetected. Test failures are effectively invisible.
- **Fix approach:** Remove `continue-on-error: true`. If Encore test runner has flakiness issues, address those directly rather than silencing failures.

### Staging Web Auth Drift (`db.khanect.com` / Kong / `web-env`) ✅ FIXED

- **Issue:** Public signup on staging failed with `Unauthorized` because `db.khanect.com/rest/v1/rpc/list_signup_tenants` was rejected by Kong key-auth even though `supabase-jwt` already held newer ANON and service-role keys. The drift happened because `scripts/generate-supabase-jwt.sh` exited early when the `supabase-jwt` secret already existed, so `kong-config` was never re-synced after `kubectl apply -k infra/k8s/supabase`. The web deploy path also relied on separate `NEXT_PUBLIC_SUPABASE_*` workflow secrets instead of the live `supabase-jwt` secret.
- **Fix:** `scripts/generate-supabase-jwt.sh` now reuses existing keys and still reconciles Kong. The checked-in Kong manifest now carries placeholders only, and staging/production web deploy workflows export the live ANON key from `supabase-jwt`, patch `web-env`, and build the web image from that same source of truth.
- **Files:** `scripts/generate-supabase-jwt.sh`, `infra/k8s/supabase/kong.yaml`, `.github/workflows/deploy-staging.yaml`, `.github/workflows/deploy-production.yaml`
- **Status:** Staging signup RPC returns `200`, `/api/ready` is healthy, and the repo-managed staging web deploy path completed successfully on 2026-03-25.
### Dashboard Uses Mock Data in Production

- **Issue:** `useTimelineEvents` hook always returns mock/generated data regardless of environment. The `useRealData` feature flag path logs to console but falls through to mock data.
- **Files:**
  - `apps/web/src/features/dashboard/hooks/useTimelineEvents.ts` (lines 18-31)
  - `apps/web/src/features/dashboard/lib/timeline-events.ts` (generates fake events)
- **Impact:** Dashboard timeline shows fabricated appointments, not real patient data. Users see plausible-looking fake data which could cause confusion in a clinical setting.
- **Fix approach:** Implement the real API integration behind the feature flag, or show an empty state with a "coming soon" indicator instead of fake data.

### Icon Library Consolidation ✅ FIXED

- **Issue:** The web app depended on four separate icon libraries: `@phosphor-icons/react` (22 imports), `@remixicon/react` (2 imports), `@tabler/icons-react` (4 imports), and `lucide-react` (0 imports).
- **Fix:** Migrated all 5 files to Phosphor icons. Removed 3 icon libraries from package.json.
- **Files Updated:**
  - `apps/web/src/components/shared/layout/SharedSidebar.tsx`
  - `apps/web/src/components/shared/layout/sidebar-config.ts`
  - `apps/web/src/features/dashboard/components/MiniCalendar.tsx`
  - `apps/web/src/features/facilities/components/JobCard.tsx`
  - `apps/web/src/features/provider/components/PatientCard.tsx`
- **Status:** Only `@phosphor-icons/react` remains. Bundle size reduced.

---

## Medium Priority Concerns

### Console.log Pollution in Production Code

- **Issue:** 62 `console.log`/`console.warn`/`console.error` calls in non-test source files. Many are placeholder click handlers that log "clicked" messages.
- **Files (worst offenders):**
  - `apps/web/src/components/shared/layout/ProviderCalendarSidebar.tsx` (6 console.logs)
  - `apps/web/src/features/dashboard/components/RightSidebar.tsx` (3 console.logs)
  - `apps/web/src/features/dashboard/components/Timeline.tsx` (3 console.logs)
  - `apps/web/src/features/provider/components/ProviderRightSidebar.tsx` (4 console.logs)
  - `apps/web/src/config/index.ts` (line 324 — logs full config on load)
- **Impact:** Noisy browser console in production. Config logging could expose environment details. Placeholder handlers indicate incomplete features.
- **Fix approach:** Add an ESLint rule to disallow `console.log` (allow `console.warn`/`console.error` only). Replace placeholder handlers with proper no-ops or real implementations.

### Large Complex Files

- **Issue:** Several files exceed 500 lines, indicating potential need for decomposition.
- **Files:**
  - `apps/web/src/lib/auth/client.ts` (777 lines) — auth client logic
  - `apps/web/src/lib/auth/store.ts` (757 lines) — auth store
  - `apps/web/src/components/ui/sidebar.tsx` (728 lines) — sidebar UI component
  - `apps/web/src/features/patients/pages/PatientsIndexPageContent.tsx` (686 lines) — patients list page
  - `apps/web/src/features/staff/components/StaffPageContent.tsx` (673 lines) — staff page
  - `services/backend/billing/service.go` (1300 lines) — billing service
  - `services/backend/abdm/service.go` (1053 lines) — ABDM service
- **Impact:** Hard to test, review, and maintain. Higher likelihood of bugs in large files.
- **Fix approach:** Extract sub-concerns into separate modules. For example, split `billing/service.go` into invoice, payment, and reporting sub-services.

### Ignored Errors in Go Backend

- **Issue:** Multiple `_ =` assignments silently discard errors, particularly for I/O operations and audit writes.
- **Files:**
  - `services/backend/agent/audit.go` (line 83): `_ = s.auditWriter.Write(ctx, entry)` — silently drops audit write failures
  - `services/backend/agent/audio_publish.go` (line 27): `_ = h.pub.WritePCM(pcm)` — drops audio publish errors
  - `services/backend/agent/api.go` (line 163): `_ = req` — unused parameter suppression
  - `services/backend/abdm/service.go` (line 93): `_ = json.NewEncoder(w).Encode(payload)` — drops response write errors
- **Impact:** Silent failures in audit logging defeat compliance requirements. Audio publish errors could cause voice session degradation without diagnostics.
- **Fix approach:** Log errors at minimum. For audit writes, implement retry with dead-letter queue. For response encoding errors, these are generally safe to ignore but should be logged at debug level.

### Platform Admin Feature Has Zero Tests ✅ FIXED

- **Issue:** The platform admin feature had no test coverage.
- **Fix:** Created comprehensive test suite for the platform tRPC router with 35 tests covering all 9 procedures.
- **Files:** `apps/web/src/server/trpc/routers/platform.test.ts` (new)
- **Test Coverage:**
  - Access control tests (super admin verification, non-admin rejection)
  - Success case tests (17 tests)
  - Error case tests (15 tests for NOT_FOUND, INTERNAL_SERVER_ERROR, BAD_REQUEST, validation)
- **Status:** All platform admin operations now have test coverage.

### Replay Attack Protection ✅ FIXED

- **Issue:** JWT `jti` (JWT ID) field was parsed but never used for replay detection.
- **Fix:** Implemented complete replay protection with JTI generation, validation, and caching.
  - Frontend: JTI generation in `apps/web/src/lib/auth/jwt.ts`
  - Backend: Replay cache with Redis + in-memory fallback in `services/backend/security/jwt/`
  - Tests: Comprehensive replay attack tests in `services/backend/auth/security_test.go`
- **Status:** All JWT tokens now have replay protection. Stolen tokens cannot be reused.

---

## Low Priority / Tech Debt

### Extensive eslint-disable Comments for Hydration Guards

- **Issue:** 8 chart components in `apps/web/src/features/statistics/components/` use `eslint-disable-next-line react-hooks/set-state-in-effect` for client-side hydration guards.
- **Files:** `apps/web/src/features/statistics/components/{clinical,financial,operations,overview}/*.tsx`
- **Impact:** Code smell. The pattern is intentional (hydration guard) but the repeated eslint disables suggest a shared utility would be cleaner.
- **Fix approach:** Extract a `useHydrated()` hook that handles the hydration check pattern, eliminating the need for eslint disables.

### `packages/api-client` Has No Runtime Tests

- **Issue:** The API client package has type-checking validation (`mobile-contract.typecheck.ts`) but zero runtime test files.
- **Files:** `packages/api-client/src/` — `index.ts`, `mobile-contract.ts`, `schemas.ts`, `trpc.ts`
- **Impact:** Schema validation logic in `schemas.ts` is untested. Contract changes could introduce runtime errors not caught by typecheck alone.
- **Fix approach:** Add Vitest tests for schema validation edge cases (invalid inputs, boundary values).

### Test File to Source File Ratio

- **Issue:** 54 test files vs 396 non-test source files = ~14% test file coverage. Many feature directories have zero tests.
- **Untested feature directories:**
  - `apps/web/src/features/billing/components/` (7 files)
  - `apps/web/src/features/compliance/components/` (7 files)
  - `apps/web/src/features/facilities/components/` (5 files)
  - `apps/web/src/features/fulfillment/components/` (5 files)
  - `apps/web/src/features/patients/components/clinical/` (5 files)
  - `apps/web/src/features/patients/components/sidebar/` (7 files)
  - `apps/web/src/features/schedule/components/` (11 files)
  - `apps/web/src/features/settings/components/` (7 files)
- **Impact:** UI regressions in clinical, billing, and scheduling features go undetected.
- **Fix approach:** Prioritize testing for clinical patient components and billing — these have the highest compliance impact.

### Duplicate Sidebar Components

- **Issue:** `AdminCalendarSidebar.tsx` and `RightSidebar.tsx` contain nearly identical placeholder click handlers (both log "Add event clicked", "Refresh clicked", "Calendar view clicked"). Similarly, `ProviderCalendarSidebar.tsx` and `ProviderRightSidebar.tsx` duplicate provider-specific sidebar logic.
- **Files:**
  - `apps/web/src/components/shared/layout/AdminCalendarSidebar.tsx`
  - `apps/web/src/features/dashboard/components/RightSidebar.tsx`
  - `apps/web/src/components/shared/layout/ProviderCalendarSidebar.tsx`
  - `apps/web/src/features/provider/components/ProviderRightSidebar.tsx`
- **Impact:** Maintenance burden — changes need to be made in two places.
- **Fix approach:** Consolidate into single components or extract shared hooks for sidebar actions.

---

## Compliance Concerns

### DPDP Act 2023

- **Data Residency:** Verified — all infrastructure runs on DOKS BLR1 (Bangalore) with CloudNativePG in-cluster. No data leaves India.
- **Consent Management:** Tables exist (`supabase/migrations/009_consent_management.sql`) and service code exists (`apps/web/src/lib/compliance/consent/consent-manager.ts`). However, consent UI components have zero tests (`apps/web/src/features/compliance/components/` — 7 files, 0 tests).
- **Audit Logging:** Schema exists (`supabase/migrations/010_audit_logging.sql`) but **Go backend audit functions are all no-ops** (see Critical Concerns above). Web-side telemetry exists in `apps/web/src/lib/observability/api-telemetry.ts` but covers API-level events only, not domain-level data access.

### ABDM

- **Certification Readiness:** ABDM adapter exists (`apps/web/src/lib/abdm/adapter.ts`), backend service exists (`services/backend/abdm/service.go`, 1053 lines), callback handling implemented with idempotency checks.
- **Integration Test Coverage:** Backend has `services/backend/abdm/callback_integration_test.go` and `services/backend/abdm/exchange_test.go`. Web-side ABDM router has `apps/web/src/server/trpc/routers/abdm.test.ts`.
- **Callback Verification Status:** Per project memory, ABDM sandbox callback verification was skipped on 2026-03-21. Smoke script needs to be run with ABDM sandbox credentials before certification.

---

## Recommendations

### Quick Wins (< 1 day)

1. **Remove `continue-on-error: true` from backend CI tests** — `.github/workflows/ci.yaml` line 163. Makes backend failures visible immediately.
2. **Add security headers to `next.config.ts`** — X-Frame-Options, X-Content-Type-Options, Referrer-Policy, HSTS at minimum. ~20 lines of config.
3. **Remove `lucide-react` from dependencies** — test already enforces no imports. Just `pnpm remove lucide-react` in web app.
4. **Escape search input in platform router** — `apps/web/src/server/trpc/routers/platform.ts` line 148. Sanitize `%` and `_` characters.
5. **Replace console.log placeholder handlers** — Convert `console.log("clicked")` to no-op functions or proper event handlers across sidebar/timeline components.

### Medium Effort (1-3 days)

1. **Migrate remaining icons to Phosphor** — Replace 6 files using remixicon/tabler with Phosphor equivalents, remove packages.
2. **Implement tRPC rate limiting middleware** — Use existing Redis client, add sliding-window limiter as tRPC middleware.
3. **Add platform admin tests** — Unit tests for 3 hooks, integration test for platform tRPC router.
4. **Implement backend audit logging** — Create shared audit writer, wire into all service `auditLog()` stubs.

### Strategic (> 3 days)

1. **Deploy OpenFGA and enable enforce mode** — Multi-step rollout per existing checklist. Highest-impact security improvement.
2. **Fix RLS policy mechanism** — Either wire `set_tenant_context()` into every request path, or rewrite policies to use JWT claims. Requires migration + extensive testing.
3. **Fix Encore auth handler secrets** — Load from Encore secrets system, add integration tests. Requires coordination with deployment pipeline.
4. **Replace dashboard mock data with real API** — Implement schedule/appointment API integration in timeline, remove fake data generators.
5. **Comprehensive component testing** — Target 30%+ test file coverage for clinical, billing, and compliance features.

---

*Concerns audit: 2026-03-25*
