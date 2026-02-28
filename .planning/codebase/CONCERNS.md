# Codebase Concerns

**Analysis Date:** 2026-02-28

## Tech Debt

**Missing Service Role Key Fallback:**
- Issue: Multiple audit and compliance modules log warnings when `SUPABASE_SERVICE_ROLE_KEY` is missing but continue operation with user-context client
- Files: `apps/web/src/lib/compliance/audit/audit-logger.ts`, `apps/web/src/lib/compliance/consent/consent-manager.ts`, `apps/web/src/lib/abdm/adapter.ts`
- Impact: Audit logs may be silently denied by RLS policies in production, creating compliance violations and data access gaps that go unnoticed
- Fix approach: Enforce `SUPABASE_SERVICE_ROLE_KEY` requirement at build time for production via environment validation in `apps/web/src/lib/config/env.ts`

**Loose Type Definitions in FHIR/ABDM Code:**
- Issue: FHIR mapping functions return `Record<string, unknown>` instead of properly typed FHIR resource interfaces
- Files: `apps/web/src/lib/abdm/fhir-mapper.ts` (functions `toFhirPatient`, `toFhirEncounter`, `toFhirConsent`, `toFhirConditionFromEncounter`, `toFhirObservationFromEncounter`)
- Impact: Runtime schema violations go undetected; invalid FHIR bundles may be sent to ABDM gateways, causing integration failures
- Fix approach: Create strict TypeScript interfaces for FHIR R4 resources and validate against those interfaces

**Untyped Error Handling in API Routes:**
- Issue: Multiple API routes catch errors but only log to console without classifying error types
- Files: `apps/web/src/app/api/v1/mobile/patients/route.ts` (line 76), `apps/web/src/app/api/v1/mobile/sync/route.ts` (general pattern), `apps/web/src/app/api/v1/abdm/consent/request/route.ts`
- Impact: Errors are opaque to mobile clients; impossible to distinguish authentication, validation, and server errors for proper retry logic
- Fix approach: Implement typed error responses with specific error codes (e.g., `UNAUTHORIZED`, `VALIDATION_ERROR`, `INTERNAL_ERROR`)

**Console.log in Production Code:**
- Issue: 21 instances of `console.log` and `console.warn/error` scattered throughout code for production use
- Files: Multiple locations including `apps/web/src/lib/mobile/rate-limit.ts`, `apps/web/src/lib/compliance/audit/audit-logger.ts`, `apps/web/src/lib/observability/api-telemetry.ts`
- Impact: Sensitive data may be exposed in logs; no structured logging framework means no centralized log aggregation for compliance audits
- Fix approach: Implement structured logging (e.g., Pino, Winston) with log levels and redaction policies; remove console.log calls

## Known Bugs

**Parse Integer Without Bounds Checking:**
- Bug: `parseInt()` called on user input without validation for NaN or Infinity
- Files: `apps/web/src/app/api/v1/mobile/patients/route.ts` (lines 30-31)
- Symptoms: Negative `limit` or `offset` values can cause unexpected pagination behavior or database errors
- Trigger: POST with `limit=-100` or `offset=Infinity`
- Workaround: API returns default values but malformed requests are not rejected early

**Silent Failure in Delta Sync Deleted Records:**
- Bug: Soft-delete table query failure is silently caught and results in empty deleted array
- Files: `apps/web/src/lib/mobile/sync/delta-sync.ts` (lines 73-85)
- Symptoms: Mobile clients never learn about deleted records if the deleted table doesn't exist, causing orphaned data
- Trigger: Deploy with missing `{entity}_deleted` table
- Workaround: None; data remains inconsistent until manual resync

**Incomplete Error Handling in Upload Initialization:**
- Bug: JSON parse errors during file upload initialization only log to console, no structured error response
- Files: `apps/web/src/app/api/v1/mobile/upload/route.ts` (lines 59-66, 100-112)
- Symptoms: Malformed JSON requests fail silently with generic 500 error instead of 400 Bad Request
- Trigger: POST with invalid JSON body
- Workaround: Mobile client gets generic INTERNAL_ERROR instead of specific validation feedback

## Security Considerations

**Token Storage on Mobile Without Encryption:**
- Risk: Refresh tokens stored in `expo-secure-store` but access tokens may persist longer than session
- Files: `apps/mobile-patient/src/lib/auth/token-storage.ts`, `apps/mobile-staff/src/lib/auth/token-storage.ts`
- Current mitigation: `expo-secure-store` uses platform secure storage; token expiry buffer of 60 seconds implemented
- Recommendations:
  - Implement token rotation on every API call (short-lived access tokens with refresh token rotation)
  - Add token invalidation on logout across all devices
  - Document secure storage behavior for each platform (iOS Keychain, Android Keystore)

**Rate Limit Fall Back to In-Memory Without Distributed Guarantee:**
- Risk: In-memory rate limiter has no distributed state across server instances; mobile clients can exceed true rate limit
- Files: `apps/web/src/lib/mobile/rate-limit.ts` (lines 171-227)
- Current mitigation: Upstash Redis is primary if configured; warning logged on fallback
- Recommendations:
  - Make Redis connection mandatory in production (no in-memory fallback)
  - Monitor in-memory fallback event rates for attacks
  - Implement per-IP, per-endpoint rate limiting more aggressively

**Data Access Logging Swallows Errors:**
- Risk: Audit logging failures are silently caught and never bubble up; audit trail gaps go undetected
- Files: `apps/web/src/lib/abdm/adapter.ts` (lines 270-304), `apps/web/src/lib/compliance/audit/audit-logger.ts` (lines 78-98)
- Current mitigation: Errors are logged to console
- Recommendations:
  - Fire-and-forget audit logging only for non-critical paths
  - Return 500 error if audit write fails for critical operations (data export, consent grant)
  - Implement audit log write confirmation with retries

**Consent Verification Uses Weight-Based Access Control Without Time Checks:**
- Risk: Consent expiration is checked but revocation timestamp may be stale
- Files: `apps/web/src/lib/compliance/consent/consent-manager.ts` (lines 130-184)
- Current mitigation: `verifyConsent` checks `valid_until` date
- Recommendations:
  - Add check for `revoked_at` < `now()` to reject revoked consents immediately
  - Implement consent revocation event propagation for real-time rejection
  - Cache valid consents with TTL to avoid database load on high-traffic access

**Unvalidated URL in Document References:**
- Risk: File URLs from database are embedded directly in FHIR bundles without validation
- Files: `apps/web/src/lib/abdm/fhir-mapper.ts` (lines 25-34, 228-236)
- Current mitigation: None; URLs are passed through as-is
- Recommendations:
  - Validate URLs match expected storage domain before inclusion
  - Implement presigned URL generation with expiration for file access
  - Log all FHIR bundle access for audit trails

## Performance Bottlenecks

**N+1 Query in Appointment Fetching:**
- Problem: `fetchHealthRecords` fetches appointments without related documents, then iterates to build FHIR entries
- Files: `apps/web/src/lib/abdm/adapter.ts` (lines 134, 193-226, 228-236)
- Cause: Separate queries for `appointments`, then loop to fetch documents; no batch query
- Improvement path:
  - Fetch all related documents in single query with date filtering
  - Use JOIN or composite query to fetch appointments with metadata in one call
  - Implement eager loading for related entities

**In-Memory Rate Limit Bucket Pruning Not Aggressive:**
- Problem: Buckets pruned only when map size exceeds MAX_BUCKETS (10k); memory grows unbounded until threshold
- Files: `apps/web/src/lib/mobile/rate-limit.ts` (lines 55-62)
- Cause: Reactive pruning instead of proactive cleanup
- Improvement path:
  - Implement time-based cleanup every N seconds (e.g., every 60s)
  - Set memory limit and trigger warnings when approaching limit
  - Use LRU cache instead of Map for automatic eviction

**Consent Verification on Every Data Access:**
- Problem: Full consent record fetch and verification on every FHIR data access request
- Files: `apps/web/src/lib/abdm/adapter.ts` (lines 98-106), `apps/web/src/lib/compliance/consent/consent-manager.ts` (lines 130-184)
- Cause: No caching; each request re-queries database
- Improvement path:
  - Cache valid consent state in Redis with TTL
  - Implement consent change notifications to invalidate cache on revocation
  - Batch consent checks for multi-resource requests

## Fragile Areas

**Mobile Sync with Soft Delete Tables:**
- Files: `apps/web/src/lib/mobile/sync/delta-sync.ts`
- Why fragile: Assumes `{entity}_deleted` tables exist for all entities; silently falls back to empty array if they don't
- Safe modification:
  - Add migration validation to ensure deleted tables exist before deploy
  - Return explicit error if deleted table is missing in development
  - Document required deleted table schema
- Test coverage: No tests for deleted record sync path

**FHIR Bundle Assembly:**
- Files: `apps/web/src/lib/abdm/fhir-mapper.ts`, `apps/web/src/lib/abdm/adapter.ts` (lines 173-247)
- Why fragile: Hard-coded FHIR structure with conditional resource inclusion; no validation against FHIR schema
- Safe modification:
  - Use FHIR validation library (e.g., @hl7/fhir-tools-js) before returning bundle
  - Test against real ABDM gateway validation
  - Document which FHIR profiles are supported
- Test coverage: Basic mapper unit tests exist but no integration tests with actual FHIR validators

**Tenant Isolation in Query Builders:**
- Files: Multiple API routes including `apps/web/src/app/api/v1/mobile/patients/route.ts`, sync endpoints
- Why fragile: `.eq('tenant_id', userData.tenant_id)` pattern relies on developer remembering to add on every query
- Safe modification:
  - Create a query builder that injects tenant_id automatically
  - Use TypeScript branded types to distinguish user-owned vs system queries
  - Add ESLint rule to catch unconstrained SELECT queries from tables with tenant_id column
- Test coverage: No test for multi-tenant isolation gaps

**Token Refresh Flow in Mobile Apps:**
- Files: `apps/mobile-patient/src/lib/auth/token-storage.ts`, `apps/mobile-staff/src/lib/auth/token-storage.ts`
- Why fragile: Token refresh logic split between `token-storage`, `AuthContext`, and network client; no single source of truth
- Safe modification:
  - Centralize token refresh in a single service
  - Add explicit state machine for token lifecycle (valid -> expiring -> expired)
  - Test offline scenarios where refresh fails
- Test coverage: No token refresh tests in mobile apps

## Scaling Limits

**In-Memory Rate Limit Map:**
- Current capacity: 10,000 concurrent buckets
- Limit: At ~100 bytes per bucket, 1MB memory per 10k buckets; 10k concurrent IPs means ~1MB per minute of traffic
- Scaling path:
  - Deploy Upstash Redis in all production environments to replace in-memory
  - Monitor bucket growth rate and alert if in-memory fallback is used
  - Implement stricter rate limits if distributed backend is unavailable

**Delta Sync Limit Hardcoded to 500 Records:**
- Current capacity: Mobile clients can fetch max 500 records per entity per sync
- Limit: Large tenants (10k+ patients) need many sync rounds; impacts sync duration and bandwidth
- Scaling path:
  - Implement cursor-based pagination with base64-encoded continuation tokens
  - Allow clients to specify cursor for resuming interrupted syncs
  - Optimize query indexes on `updated_at` for faster filtering

**Audit Log Table Growth Without Partitioning:**
- Current capacity: Unbounded table growth; queries on `audit_log` and `consent_audit_log` will slow down
- Limit: After millions of records, query performance degrades unless indexed on (tenant_id, timestamp)
- Scaling path:
  - Implement table partitioning by date range in Supabase
  - Archive old audit logs to cold storage monthly
  - Implement retention policies (e.g., keep 1 year of audit logs)

## Dependencies at Risk

**Base UI Components Pre-Release:**
- Risk: `@base-ui-components/react` at version `1.0.0-rc.0` is pre-release; breaking changes likely before 1.0
- Impact: Major refactoring needed when upgrading to stable release
- Migration plan:
  - Pin version explicitly and document breaking changes as they come
  - Create migration guide for each pre-release upgrade
  - Consider forking or switching to `@base-ui/react` stable version

**Supabase SDK Tight Coupling:**
- Risk: Direct `@supabase/supabase-js` imports throughout codebase; SDK changes break code
- Impact: Major version upgrades require refactoring multiple files
- Migration plan:
  - Create abstraction layer (`lib/supabase/client.ts`, `lib/supabase/server.ts` exist but are thin wrappers)
  - Add repository pattern to isolate data access
  - Plan for migration to alternative if Supabase becomes unreliable

## Missing Critical Features

**No Structured Error Handling Framework:**
- Problem: Error responses vary across endpoints; mobile clients can't reliably parse errors
- Blocks: Client-side error recovery, retry logic, user-friendly error messages
- Fix approach: Create global error handler middleware that normalizes error responses to consistent schema

**No Request/Response Logging Middleware:**
- Problem: Difficult to debug API issues; no centralized request tracing
- Blocks: Production troubleshooting, performance analysis, compliance audits
- Fix approach: Implement structured logging middleware (already started with `api-telemetry` but incomplete)

**No Database Migration Rollback Strategy:**
- Problem: 30+ migrations in `/supabase/migrations/` with no documented rollback procedure
- Blocks: Safe deployment, quick incident recovery
- Fix approach: Document rollback procedures per migration; create down migrations for all up migrations

**No Mobile App Crash Reporting:**
- Problem: Mobile app errors go unnoticed until users report them
- Blocks: Visibility into mobile app stability
- Fix approach: Integrate Sentry or similar crash reporting (already integrated for web app)

## Test Coverage Gaps

**No Tests for Tenant Isolation:**
- What's not tested: Multi-tenant query filtering, RLS policy enforcement
- Files: All API routes using `.eq('tenant_id', userData.tenant_id)`
- Risk: Tenant data leakage could go undetected
- Priority: High

**No Tests for Rate Limiting:**
- What's not tested: Rate limit enforcement, distributed fallback, bucket pruning
- Files: `apps/web/src/lib/mobile/rate-limit.ts`
- Risk: Rate limits silently fail to work
- Priority: High

**No Integration Tests for FHIR Bundle Generation:**
- What's not tested: Full end-to-end FHIR bundle validity against ABDM specification
- Files: `apps/web/src/lib/abdm/fhir-mapper.ts`, `apps/web/src/lib/abdm/adapter.ts`
- Risk: Invalid bundles sent to ABDM gateway cause integration failures
- Priority: High

**No Mobile App Integration Tests:**
- What's not tested: Token refresh flow, offline sync, authentication state management
- Files: `apps/mobile-patient/src/lib/auth/`, `apps/mobile-staff/src/lib/auth/`
- Risk: Mobile app authentication failures go undetected until production
- Priority: Medium

**No Consent Lifecycle Tests:**
- What's not tested: Consent grant, revocation, expiration flow end-to-end
- Files: `apps/web/src/lib/compliance/consent/consent-manager.ts`
- Risk: Compliance violations go undetected
- Priority: High

**No Delta Sync Edge Case Tests:**
- What's not tested: Deleted table missing, cursor pagination, entity validation
- Files: `apps/web/src/lib/mobile/sync/delta-sync.ts`
- Risk: Mobile sync fails silently in edge cases
- Priority: Medium

---

*Concerns audit: 2026-02-28*
