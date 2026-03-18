# CONCERNS.md - Khanect OMNI Known Issues & Technical Debt

> Document of concerns, technical debt, risks, and areas requiring attention.
> Last updated: 2026-03-18

---

## Table of Contents

1. [Critical Blockers](#critical-blockers)
2. [Security Concerns](#security-concerns)
3. [Performance Risks](#performance-risks)
4. [Technical Debt](#technical-debt)
5. [Stub Implementations](#stub-implementations)
6. [Test Coverage Gaps](#test-coverage-gaps)
7. [Infrastructure Gaps](#infrastructure-gaps)
8. [Code Quality Issues](#code-quality-issues)

---

## Critical Blockers

### 1. OpenFGA Server Not Deployed (Authorization in Shadow Mode Only)

**Location:** `apps/web/src/lib/auth/openfga.ts:265-280`

**Status:** 🚨 CRITICAL

**Issue:** The OpenFGA fine-grained authorization system is currently operating in `shadow` mode with no actual OpenFGA server deployed. All authorization requests fall through to the fallback `allow-all` behavior.

**Evidence:**
- No OpenFGA pods on DOKS (`kubectl get pods --all-namespaces`)
- No OpenFGA container on Hostinger VPS
- No `OPENFGA_*` environment variables configured
- Web app hits `!isConfigured(config)` branch and allows all requests

**Impact:**
- Authorization decisions are NOT being enforced
- All requests are allowed regardless of actual permissions
- Shadow denies are logged but not blocking

**Prerequisites Before Enforce:**
1. Deploy OpenFGA server (recommended: DOKS `supabase` or new `openfga` namespace)
2. Create store and publish authorization model from `config/openfga/authorization-model.fga`
3. Write relationship tuples for tenant memberships (users → tenants → roles)
4. Configure web container env vars: `OPENFGA_API_URL`, `OPENFGA_STORE_ID`, `OPENFGA_AUTHORIZATION_MODEL_ID`
5. Set `OPENFGA_ENFORCEMENT_MODE=shadow` and validate observability events
6. Follow rollout checklist in `.planning/phases/02-openfga-enforce-rollout/02-ENFORCE-ROLLBACK-CHECKLIST.md`

**References:**
- Rollout checklist: `.planning/phases/02-openfga-enforce-rollout/02-ENFORCE-ROLLBACK-CHECKLIST.md`
- Context: `.planning/phases/02-openfga-enforce-rollout/02-CONTEXT.md`

---

### 2. Mobile EAS Credentials Pending

**Status:** 🚨 BLOCKED

**Issue:** Mobile app store submission is blocked pending Apple and Google account setup.

**Impact:**
- Cannot submit to App Store or Play Store
- `pnpm run preflight:release` reports missing credentials

**Resolution:** Requires Apple Developer account and Google Play Console account setup.

---

## Security Concerns

### 3. JWT Replay Protection Not Implemented

**Location:** `services/backend/auth/security_test.go:14-41`

**Status:** ⚠️ MEDIUM

**Issue:** Full replay protection requires nonce storage (Redis/cache) which is not implemented.

**Current Mitigation:**
- Short token expiry (1 hour)
- Token binding to client context
- Clock skew tolerance (5 minutes)

**Missing Implementation:**
- JTI claim in tokens
- Redis nonce storage for active tokens
- Request signing for sensitive operations

**Reference:** `docs/security/replay-protection.md`

---

### 4. JWT Secret Key Hardcoded (Development Only)

**Location:** `services/backend/auth/middleware.go:142`

**Status:** ⚠️ MEDIUM

**Issue:** Contains TODO comment indicating secret should be loaded from secrets/env.

```go
// TODO: Load from secrets/env
```

**Mitigation:** Currently using Encore's secret management for production.

---

### 5. Console Logging in Production Code

**Status:** ⚠️ LOW

**Issue:** Multiple `console.log`, `console.warn`, and `console.error` statements exist in production code paths.

**Locations:**
- `apps/web/src/middleware/index.ts:313,364` - Session/refresh errors
- `apps/web/src/lib/auth/client.ts:640` - API URL warnings
- `apps/web/src/lib/auth/useAuth.ts:63` - Auth init errors
- `apps/web/src/lib/auth/token.ts:61,78,125,147` - Token/session errors
- `apps/web/src/config/index.ts:324` - Config debug logging
- `apps/web/src/components/shared/layout/ProviderCalendarSidebar.tsx:112,116,226,252` - Debug logs
- `apps/web/src/components/shared/layout/AdminCalendarSidebar.tsx:18,22,27` - Debug logs

**Risk:** Potential information disclosure in production logs.

**Recommendation:** Replace with structured logging that respects log levels and PII masking.

---

### 6. SafeMessage Pattern Relies on Developer Discipline

**Location:** `apps/web/src/lib/errors/index.ts`

**Status:** ⚠️ LOW

**Issue:** While SafeMessage pattern exists, its correct usage relies on developer discipline. There's no automated enforcement that internal errors are never exposed.

**Risk:** Internal error details could leak to clients if developers use raw `error.message`.

---

## Performance Risks

### 7. Rate Limiting Falls Back to In-Memory

**Location:** `apps/web/src/lib/mobile/rate-limit.ts:93`

**Status:** ⚠️ MEDIUM

**Issue:** When Redis is unavailable, rate limiting falls back to in-memory implementation which doesn't share state across serverless instances.

```typescript
console.warn('[mobile.rate_limit] falling back to in-memory limiter', {
```

**Impact:** Rate limits can be bypassed by distributing requests across multiple instances.

---

### 8. LocalStorage Error Handling May Mask Issues

**Location:** `apps/web/src/lib/hooks/use-local-storage.ts:26,56,70`

**Status:** ⚠️ LOW

**Issue:** LocalStorage errors are caught and warned but operations silently fail.

**Risk:** May mask storage quota exceeded or private browsing mode issues.

---

## Technical Debt

### 9. Audit Logging TODOs Throughout Backend

**Status:** ⚠️ MEDIUM

**Multiple locations with unimplemented audit logging:**
- `services/backend/tenant/middleware.go:40` - `// TODO: Send to audit service`
- `services/backend/reports/service.go:833` - `// TODO: Implement audit logging`
- `services/backend/billing/service.go:1282` - `// TODO: Implement audit logging`
- `services/backend/patients/service.go:384` - `// TODO: Implement audit logging`
- `services/backend/appointments/service.go:769` - `// TODO: Implement audit logging`
- `services/backend/inventory/service.go:778` - `// TODO: Implement audit logging`

**Impact:** Compliance requirements (HIPAA, DPDP 2023) may not be fully met without audit trails.

---

### 10. Idempotency Key Implementation Missing

**Location:** `services/backend/patients/service.go:405-407`

**Status:** ⚠️ MEDIUM

```go
func getIdempotencyKey(ctx context.Context) string {
	// Extract from request header
	return "" // TODO: Implement
}
```

**Impact:** Duplicate requests may not be properly deduplicated.

---

### 11. Dashboard Timeline Real Data Not Implemented

**Location:** `apps/web/src/features/dashboard/hooks/useTimelineEvents.ts:18`

**Status:** ⚠️ LOW

```typescript
// TODO: When useRealData is true, fetch from API
```

**Impact:** Dashboard timeline shows mock data only.

---

### 12. Provider Dashboard TODOs

**Location:** `apps/web/src/features/provider/components/ProviderRightSidebar.tsx:121,127`

```typescript
// TODO: Implement new appointment modal/navigation
// TODO: Navigate to full calendar view
```

---

### 13. Admin Dashboard TODOs

**Location:** `apps/web/src/features/dashboard/components/RightSidebar.tsx:20,26,34`

```typescript
// TODO: Implement add event modal/navigation
// TODO: Implement refresh/sync functionality
// TODO: Navigate to full schedule page
```

---

## Stub Implementations

### 14. Audio Encoder is Stub Only

**Location:** `services/backend/agent/audio/encoder.go`

**Status:** ⚠️ MEDIUM

**Issue:** Opus encoding is not implemented. The `pion/opus` library is decode-only.

**All methods return `ErrEncodingNotImplemented`:**
- `Encode()`
- `EncodeFromWAV()`
- `EncodeMultiple()`
- `EncodeWAVToPackets()`

**Options for implementation:**
1. Use `github.com/hraban/opus` (requires CGO + libopus)
2. Use `gopus` (requires CGO + libopus)
3. Implement server-side encoding using separate service
4. Have mobile clients send pre-encoded Opus

**Current workaround:** TTS response format negotiation handles encoding client-side.

---

### 15. Billing Invoice PDF Generation is Stub

**Location:** `services/backend/billing/service.go:377-382`

```go
// GetInvoicePDF generates invoice PDF (stub — returns metadata).
// For now, return the invoice data as a placeholder.
```

---

### 16. Billing Claim Document Upload is Stub

**Location:** `services/backend/billing/service.go:1024-1044`

Returns placeholder document metadata instead of actual upload handling.

---

### 17. ABDM Production Implementation Incomplete

**Location:** `services/backend/abdm/service.go:750`

```go
// TODO: In production, this would:
// 1. Call ABDM Gateway API
// 2. Handle callbacks asynchronously
// 3. Store response in database
```

---

## Test Coverage Gaps

### 18. API Client Package Lacks Runtime Unit Tests

**Status:** ⚠️ MEDIUM

**Issue:** `packages/api-client` validates the shared mobile contract through typecheck/build and downstream app tests, but still lacks dedicated runtime unit coverage.

**Location:** `packages/api-client/src/`

---

### 19. Component Registry Uses `any` Types

**Location:** `apps/web/src/lib/features/component-registry.tsx:30,44,61`

```typescript
// eslint-disable-next-line @typescript-eslint/no-explicit-any
component: React.ComponentType<any>
```

**Issue:** Three locations using explicit `any` types bypassing TypeScript strictness.

---

### 20. Statistics Charts Disable ESLint Rules

**Multiple locations using hydration guards:**
- `apps/web/src/features/statistics/components/financial/RevenueTrendChart.tsx:21`
- `apps/web/src/features/statistics/components/overview/KeyTrendChart.tsx:20`
- `apps/web/src/features/statistics/components/financial/CostAnalysisChart.tsx:21`
- `apps/web/src/features/statistics/components/overview/DepartmentOverviewChart.tsx:25`
- `apps/web/src/features/statistics/components/clinical/ReadmissionChart.tsx:21`
- `apps/web/src/features/statistics/components/clinical/DiagnosisTrendsChart.tsx:20`
- `apps/web/src/features/statistics/components/operations/DepartmentLoadChart.tsx:32`
- `apps/web/src/features/statistics/components/operations/BedOccupancyChart.tsx:21`

All disable `react-hooks/set-state-in-effect` with `-- hydration guard` comment.

---

## Infrastructure Gaps

### 21. Phase 6 Self-Hosted Supabase Blocked

**Status:** 🚨 BLOCKED

**Issue:** Phase 6 (self-hosted Supabase) blocked on DigitalOcean credentials.

**Note:** Self-hosted Supabase was completed on DOKS BLR1 as of 2026-03-18 per CLAUDE.md, but original Phase 6 was deferred.

---

### 22. LiveKit Cloud API Keys Needed for Production

**Status:** ⚠️ MEDIUM

**Issue:** Phase 11 (Voice Gateway) backend is complete but requires LiveKit Cloud API keys for production deployment.

**Required Secrets:**
- `LIVEKIT_URL`
- `LIVEKIT_API_KEY`
- `LIVEKIT_API_SECRET`

---

### 23. Managed Redis on DigitalOcean Disabled

**Location:** `CLAUDE.md:141`

**Status:** ⚠️ LOW

**Issue:** BLR1 supports Valkey, not Redis. Currently using in-cluster Redis (Bitnami).

---

### 24. DigitalOcean Spaces Disabled

**Location:** `CLAUDE.md:142`

**Status:** ⚠️ LOW

**Issue:** Spaces access keys not configured. File storage using alternative methods.

---

## Code Quality Issues

### 25. Middleware Token Extraction Comment

**Location:** `apps/web/src/lib/auth/jwt.ts:215`

```typescript
/**
 * NOTE: This is a client-side check only. Always verify on server.
 */
```

This is good practice but the comment suggests potential for misuse if developers rely on client-side checks alone.

---

### 26. Auth Middleware Test Mock Comment

**Location:** `services/backend/auth/middleware_test.go:700`

```go
// Note: In real implementation, we'd properly inject the kid
```

Indicates test may not fully represent production key handling.

---

### 27. RBAC Middleware Integration Note

**Location:** `services/backend/rbac/middleware.go:388`

```go
// Note: This should integrate with the actual auth.GetClaims function.
```

**Risk:** Middleware may be using mock/stub claims instead of actual auth.

---

### 28. Serverless Environment Limitations

**Location:** `apps/web/src/lib/compliance/audit/audit-logger.ts:159`

```typescript
// Note: This may not be available in all serverless environments
```

Async resource cleanup may not work correctly in all deployment targets.

---

## Fragile Areas Requiring Care

### 29. OpenFGA Role Mapping Compatibility

**Location:** `apps/web/src/lib/auth/openfga.ts:98-110`

**Issue:** Complex role-to-relation mapping with many aliases. Changes here can break authorization for entire role families.

```typescript
const ROLE_TO_RELATION = new Map<string, string>([
  ['admin', 'admin'], ['tenant_admin', 'admin'], ['super_admin', 'admin'],
  ['accounts', 'admin'], ['it', 'admin'], ['supervisor', 'admin'], ['manager', 'admin'],
  // ... many more mappings
])
```

**Testing:** Any changes MUST be validated against `apps/web/src/lib/auth/openfga.test.ts`.

---

### 30. Multi-Tenant Isolation Boundaries

**Status:** CRITICAL

**File locations to verify on any tenant-related changes:**
- `apps/web/src/lib/auth/openfga.ts` - Fine-grained authorization
- `services/backend/tenant/middleware.go` - Tenant context extraction
- `services/backend/tenant/repository.go` - Scoped repository
- `supabase/migrations/20260228120000_tenant_rls_policies.sql` - RLS policies

**Risk:** Changes to tenant context propagation can bypass isolation.

---

### 31. Patient Data Access Logging

**Locations:**
- `apps/web/src/lib/abdm/adapter.ts:280-302` - Data access logging with try/catch that prevents failures
- `apps/web/src/lib/compliance/consent/consent-manager.ts:196-216` - Consent audit logging

**Issue:** Audit logging is wrapped in try/catch to prevent failures, but this may silently drop audit events.

---

## Summary Matrix

| Priority | Count | Categories |
|----------|-------|------------|
| 🚨 Critical | 2 | OpenFGA deployment, Mobile credentials |
| ⚠️ Medium | 13 | Security, audit logging, stubs, performance |
| ⚠️ Low | 16 | Code quality, logging, documentation |

---

## Action Items by Owner

### Infrastructure/DevOps
1. Deploy OpenFGA server on DOKS
2. Configure LiveKit Cloud API keys
3. Set up Apple/Google developer accounts for mobile

### Backend Team
1. Implement audit logging across all services
2. Complete idempotency key extraction
3. Implement Opus audio encoding (CGO option)
4. Add JWT replay protection with Redis

### Frontend Team
1. Remove or guard console logging
2. Implement dashboard TODOs
3. Add dedicated api-client unit tests
4. Resolve statistics chart ESLint disables properly

### Security Team
1. Review OpenFGA authorization matrix
2. Validate tenant isolation boundaries
3. Implement nonce-based replay protection
4. Audit SafeMessage pattern usage

---

> **Note:** This document should be reviewed and updated monthly or after significant architectural changes.
