# Khanect OMNI Health - Codebase Concerns

**Analysis Date:** 2026-03-16  
**Project:** Multi-tenant hospital management platform for 5-10 hospitals in Hyderabad, India  
**Compliance:** DPDP Act 2023 (India data residency required)

---

## 1. Tech Debt

### 1.1 Redis Password Placeholder (CRITICAL)
- **Location:** `infra/k8s/base/redis.yaml:15`
- **Issue:** `REDIS_PASSWORD: "CHANGEME-use-sealed-secret"`
- **Impact:** Redis authentication bypass risk in staging/production
- **Action:** Generate sealed secret with `kubeseal` or update via `kubectl patch`
- **Related:** Backend config needs sync after password change

### 1.2 Supabase Secrets Placeholders (CRITICAL)
- **Locations:**
  - `infra/k8s/supabase/secrets.yaml:18` - `POSTGRES_PASSWORD: "CHANGEME-use-sealed-secret"`
  - `infra/k8s/supabase/secrets.yaml:20` - `DATABASE_URL` with placeholder password
  - `infra/k8s/supabase/secrets.yaml:34` - `JWT_SECRET: "CHANGEME-generate-jwt-secret"`
  - `infra/k8s/supabase/secrets.yaml:36` - `ANON_KEY: "CHANGEME-generate-anon-jwt"`
  - `infra/k8s/supabase/secrets.yaml:37` - `SERVICE_ROLE_KEY: "CHANGEME-generate-service-role-jwt"`
  - `infra/k8s/supabase/kong.yaml:20-23` - Placeholder API keys
- **Action:** Run `scripts/generate-supabase-jwt.sh` to generate real JWT keys

### 1.3 Database User Passwords (CRITICAL)
- **Locations:**
  - `infra/k8s/supabase/cloudnative-pg.yaml:42` - `encore_backend` role password
  - `infra/k8s/supabase/cloudnative-pg.yaml:54` - `supabase_services` role password
  - `infra/k8s/supabase/cloudnative-pg.yaml:160-171` - Bootstrap SQL with placeholders
- **Action:** Execute ALTER ROLE commands via kubectl exec after cluster bootstrap

### 1.4 Web Container Redeploy Required
- **Issue:** Web container needs rebuild with new Supabase build args
- **Location:** `infra/docker/web.Dockerfile:36-37`
- **Current:** Uses placeholder values for `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- **Action:** Rebuild `khanect-web` container on VPS with real credentials

### 1.5 Mobile EAS Credentials Pending (BLOCKED)
- **Status:** Cannot submit to app stores without Apple Developer and Google Play Console accounts
- **Impact:** Mobile distribution blocked
- **Action Required:** 
  - Apple Developer Program enrollment ($99/year)
  - Google Play Console registration ($25 one-time)
  - EAS credentials configuration in `apps/mobile-patient/` and `apps/mobile-staff/`

### 1.6 OpenFGA Enforce Staging Blocked
- **Status:** Staging rehearsal blocked pending external operator
- **Location:** `docs/security/openfga-enforce-staging-runbook.md`
- **Current Mode:** `shadow` (logs denials but allows)
- **Blockers:**
  - OpenFGA model publish to production store
  - Tuple synchronization verification
  - External operator sign-off required
- **Impact:** Authorization not fully enforced in production

### 1.7 TODO Comments Requiring Attention
- **Backend Audit Logging (INCOMPLETE):**
  - `services/backend/tenant/middleware.go:40` - "Send to audit service"
  - `services/backend/reports/service.go:833` - "Implement audit logging"
  - `services/backend/patients/service.go:384` - "Implement audit logging"
  - `services/backend/inventory/service.go:778` - "Implement audit logging"
  - `services/backend/billing/service.go:1282` - "Implement audit logging"
  - `services/backend/appointments/service.go:769` - "Implement audit logging"
  
- **Auth Implementation Gaps:**
  - `services/backend/auth/security_test.go:41` - "Implement nonce storage to prevent replay"
  - `services/backend/auth/middleware.go:142` - "Load from secrets/env" (JWT config hardcoded fallback)
  
- **ABDM Integration (INCOMPLETE):**
  - `services/backend/abdm/service.go:750` - Production implementation notes
  
- **Frontend Placeholder Implementations:**
  - `apps/web/src/features/provider/components/ProviderRightSidebar.tsx:121` - New appointment modal
  - `apps/web/src/features/provider/components/ProviderRightSidebar.tsx:127` - Calendar view navigation
  - `apps/web/src/features/dashboard/hooks/useTimelineEvents.ts:18` - Real data API integration
  - `apps/web/src/features/dashboard/components/RightSidebar.tsx:20,26,34` - Multiple TODOs for dashboard features

---

## 2. Known Issues

### 2.1 Race Conditions & Concurrency
- **Location:** `services/backend/agent/` - Voice session handling
- **Risk:** Concurrent voice session state mutations
- **Evidence:** `sync.Mutex` usage in `agent/api.go`, `agent/query.go`
- **Mitigation:** Circuit breaker pattern implemented but needs load testing

### 2.2 Async Operation Gaps
- **Mobile Sync:** WatermelonDB sync worker replay logic may have race conditions during concurrent syncs
- **File Upload:** `mobile.upload.init` and `mobile.upload.status` lack OpenFGA backing
- **AI Agent:** Genkit flows may have unhandled promise rejections in edge cases

### 2.3 Webhook Handler Vulnerabilities
- **Status:** No explicit webhook handlers found in web app
- **Risk:** If added without signature verification, could allow replay attacks
- **Action:** Implement webhook signature verification before deploying any webhook endpoints

### 2.4 Middleware Chain Order Sensitivity
- **Current Order:** JWT parsing -> tRPC context -> Role gating -> OpenFGA authorization
- **Risk:** Incorrect ordering could bypass authorization
- **Location:** `apps/web/src/server/trpc/trpc.ts`, `services/backend/auth/middleware.go`, `services/backend/tenant/middleware.go`

---

## 3. Security Considerations

### 3.1 DPDP Act 2023 Compliance (CRITICAL)
- **Requirement:** All patient data must stay in India
- **Current State:** BLR1 (Bangalore) region configured
- **Verification:** DigitalOcean DOKS cluster in BLR1 ✓
- **Risk:** Cloudflare or CDN configuration could cache data outside India
- **Action:** Audit all CDN/cache configurations for geo-restriction

### 3.2 Tenant Isolation (HIGH)
- **RLS Policies:** Implemented in `supabase/migrations/004_rls_policies.sql`
- **Middleware:** `services/backend/tenant/middleware.go` enforces tenant context
- **Risk Areas:**
  - Direct database queries bypassing RLS
  - Admin queries without tenant filtering
  - Cross-tenant appointment lookups
- **Verification:** All queries must include `tenant_id` filter

### 3.3 JWT Validation Gaps (HIGH)
- **Location:** `services/backend/auth/middleware.go:142-144`
- **Issue:** Hardcoded fallback values for `SupabaseURL` and `JWTSecret`
- **Risk:** JWT validation may fail or use weak secrets
- **Action:** Ensure env vars `SUPABASE_URL` and `JWT_SECRET` are always set

### 3.4 OpenFGA Authorization Gaps (HIGH)
- **Current Mode:** `shadow` (not enforcing)
- **Excluded Routes (Intentional but tracked):**
  - `mobile.upload.status` - Not OpenFGA-backed
  - `mobile.schedule.events.list` - Not OpenFGA-backed
  - `schedule.events.list` - Not OpenFGA-backed
  - Patient self-read/edit - Outside active rollout surface
- **Risk:** Unauthorized access possible until `enforce` mode enabled

### 3.5 Secret Management (MEDIUM)
- **Good:** Kubernetes secrets used, no secrets in code
- **Concern:** Some secrets still use placeholder values in manifests
- **Locations:** See Tech Debt section 1.1-1.3
- **Action:** Implement sealed-secrets or external-secrets operator

### 3.6 API Key Exposure Risk (MEDIUM)
- **Location:** `apps/web/src/lib/config/env.ts:19`
- **Issue:** Fallback placeholder key for build time
- **Risk:** Accidental deployment with placeholder key
- **Mitigation:** Build-time validation in `scripts/preflight-web-runtime.mjs`

### 3.7 File Upload Validation (MEDIUM)
- **Location:** Mobile upload functionality
- **Status:** Basic validation implemented
- **Risk:** Malicious file uploads if MIME type validation bypassed
- **Action:** Implement server-side file type verification

### 3.8 SQL Injection Prevention (LOW)
- **Status:** Parameterized queries via Supabase client
- **Risk:** Low - ORM/Query builder usage
- **Audit Locations:**
  - `apps/web/src/lib/schedule/service.ts`
  - `apps/web/src/lib/patients/service.ts`

### 3.9 XSS Prevention (LOW)
- **Status:** React's built-in escaping + CSP headers
- **Risk:** Low but verify all `dangerouslySetInnerHTML` usages
- **Locations to Audit:**
  - `apps/web/src/features/documents/` - Document rendering
  - `apps/web/src/features/statistics/` - Chart tooltips

### 3.10 Replay Attack Prevention (MEDIUM)
- **Location:** `services/backend/auth/security_test.go:41`
- **Issue:** Nonce storage not implemented
- **Risk:** JWT replay attacks possible within token expiry window
- **Mitigation:** Short token expiry (5 min buffer configured)

---

## 4. Performance Bottlenecks

### 4.1 Database N+1 Queries (HIGH)
- **Locations:**
  - `apps/web/src/lib/schedule/service.ts` - Appointment list with patient details
  - `apps/web/src/lib/patients/service.ts` - Patient list with related records
- **Risk:** O(n) queries for n records
- **Solution:** Implement data loader pattern or JOIN queries
- **Connection Pool:** Currently 10 per service (see `infra-config.staging.json`)

### 4.2 tRPC Batching (MEDIUM)
- **Current:** Individual tRPC procedures
- **Opportunity:** Batch related queries (dashboard data, patient lists)
- **Implementation:** Use `@trpc/client` batching or create composite procedures

### 4.3 Mobile Sync Performance (MEDIUM)
- **Technology:** WatermelonDB with sync worker
- **Risk:** Large sync payloads on initial app load
- **Optimization:** Implement pagination and incremental sync

### 4.4 AI Agent Latency (HIGH)
- **Location:** `services/backend/agent/`
- **Components:**
  - Voice gateway handling
  - STT/TTS clients
  - Genkit flows
- **Risk:** >3s response times for voice interactions
- **SLA Target:** <100ms for adapter DB calls, <500ms for AI responses

### 4.5 Dashboard Waterfall Loading (MEDIUM)
- **Location:** `apps/web/src/features/dashboard/`
- **Issue:** Sequential data fetching for timeline, stats, appointments
- **Solution:** Parallel data fetching with `Promise.all()` or React Query parallel queries
- **Current:** Some components use `useTimelineEvents` with 300ms simulated delay

### 4.6 Bundle Sizes (MEDIUM)
- **Web:** Next.js 16 with Turbopack
- **Concerns:**
  - Recharts library for statistics (tree-shakeable)
  - Framer Motion for animations
  - AI SDK for chat features
- **Monitoring:** No bundle analyzer configured
- **Action:** Add `@next/bundle-analyzer` to build pipeline

### 4.7 Redis Memory Limit (LOW)
- **Current:** 2Gi PVC for Redis (`infra/k8s/base/redis.yaml`)
- **Usage:** JWT blacklist, session state
- **Risk:** Cache eviction under high load
- **Monitor:** Redis memory usage alerts needed

---

## 5. Fragile Areas

### 5.1 Middleware Chain Order (CRITICAL)
- **Chain:** Edge Middleware → tRPC Context → Role Procedure → OpenFGA
- **File:** `apps/web/src/server/trpc/trpc.ts`
- **Risk:** Reordering could bypass authorization checks
- **Test:** `apps/web/src/lib/auth/openfga.test.ts`

### 5.2 tRPC Context Construction (HIGH)
- **Location:** `apps/web/src/server/trpc/context.ts`
- **Provides:** `supabase`, `userId`, `tenantId`, `role`, `patientId`
- **Risk:** Context corruption if JWT parsing fails silently
- **Validation:** Must verify all required fields present

### 5.3 Migration Dependencies (HIGH)
- **Shared Migrations:** `supabase/migrations/` (28 files)
- **Per-Service Migrations:** `services/backend/*/migrations/`
- **Risk:** Migration ordering conflicts between Encore and Supabase
- **Critical Files:**
  - `004_rls_policies.sql` - Must run after RBAC setup
  - `010_audit_logging.sql` - Depends on core schema

### 5.4 Feature Flag System (MEDIUM)
- **Locations:**
  - `apps/web/src/lib/features/feature-flags.tsx`
  - `apps/web/src/components/config/FeatureFlagPanel.tsx`
- **Risk:** Feature flags cached in localStorage may cause stale UI state
- **Validation:** Ensure server-side flag evaluation for security-sensitive features

### 5.5 OpenFGA Tuple Synchronization (HIGH)
- **Model:** `config/openfga/authorization-model.fga`
- **Risk:** Tuples out of sync with actual user roles
- **Manual Steps Required:**
  1. Publish model to OpenFGA store
  2. Sync user-tenant tuples
  3. Verify with `preflight:release`

### 5.6 Mobile Sync Worker (MEDIUM)
- **Technology:** WatermelonDB
- **Risk:** Sync conflicts during concurrent edits
- **Files:**
  - `apps/mobile-patient/src/sync/` (if exists)
  - `apps/mobile-staff/src/sync/` (if exists)

### 5.7 Voice Gateway Circuit Breaker (MEDIUM)
- **Location:** `services/backend/agent/voice_gateway.go`
- **Risk:** Circuit breaker may trip prematurely under load
- **Files:** `services/backend/agent/voice_gateway_test.go`

---

## 6. Scaling Limits

### 6.1 DOKS Node Configuration
- **System Node:** s-2vcpu-4gb (1-1 auto-scale)
- **App Node:** s-4vcpu-8gb (1-2 auto-scale)
- **Limits:**
  - Max 2 app nodes = 16GB RAM, 8 vCPU
  - Suitable for 5-10 hospitals (current target)
- **Bottleneck:** Single PG instance (no read replicas)

### 6.2 Database Connection Limits
- **PostgreSQL:** `max_connections: 100` (`cloudnative-pg.yaml:121`)
- **Per-Service Pools:** 10 connections each (`infra-config.staging.json`)
  - 9 services × 10 = 90 connections reserved
  - 10 connections remaining for ad-hoc queries
- **Risk:** Connection exhaustion under load
- **Action:** Implement connection pool monitoring

### 6.3 Redis Limits
- **Memory:** 2Gi (`redis.yaml:82`)
- **Usage:** JWT blacklist, session state
- **Eviction Policy:** Not explicitly configured (defaults to `noeviction`)
- **Risk:** OOM errors if cache fills

### 6.4 Supabase Service Limits (Self-Hosted)
- **GoTrue:** Single instance, no horizontal scaling configured
- **PostgREST:** Connection pool through PgBouncer (not configured)
- **Realtime:** Single instance, may become bottleneck

### 6.5 Encore Backend Limits
- **Architecture:** Encore.go handles auto-scaling
- **Constraint:** Database connection pool limits (see 6.2)
- **API Rate Limits:** Not configured

### 6.6 Storage Limits
- **PG Data:** 10Gi (`cloudnative-pg.yaml:90`)
- **PG WAL:** 2Gi (`cloudnative-pg.yaml:95`)
- **Redis:** 2Gi (`redis.yaml:82`)
- **Growth Projection:** 10Gi supports ~2-3 years at 5-10 hospitals

---

## 7. Dependencies at Risk

### 7.1 Expo 55 (HIGH)
- **Current:** `~55.0.5`
- **Risk:** Expo SDK updates may break native modules
- **Watch:**
  - `@nozbe/watermelondb` - Native SQLite bindings
  - `expo-av` - Audio for voice features
  - `react-native-reanimated` - Animation library

### 7.2 React 19.2.4 (MEDIUM)
- **Status:** Latest stable
- **Risk:** React Compiler (`babel-plugin-react-compiler`) is beta
- **Issue:** `cacheComponents` disabled due to Date.now()/new Date() issues
- **File:** `apps/web/next.config.ts:11`

### 7.3 Genkit v1.4.0 (MEDIUM)
- **Location:** `services/backend/agent/`
- **Risk:** Google's Genkit is evolving rapidly
- **Files:** `services/backend/agent/genkit.go`
- **Action:** Pin version and test before updates

### 7.4 Tailwind v4 (MEDIUM)
- **Current:** `^4.2.1`
- **Risk:** Breaking changes from v3
- **NativeWind:** v4.1.0 may have peer dependency warnings with Tailwind v4
- **Files:** `apps/mobile-patient/package.json:44`

### 7.5 Encore.go v1.52.1 (LOW)
- **Status:** Stable
- **Risk:** Platform updates may require migration
- **Action:** Monitor Encore changelog

### 7.6 tRPC v11.12.0 (LOW)
- **Current:** `^11.12.0`
- **Status:** Recently upgraded from v10
- **Risk:** Breaking changes in v11 (already handled)

---

## 8. Test Coverage Gaps

### 8.1 Backend Integration Tests (CRITICAL)
- **Coverage:** Unit tests exist (16 test files)
- **Gap:** No end-to-end backend integration tests
- **Missing:**
  - Full auth flow (GoTrue → JWT → API)
  - Multi-tenant data isolation verification
  - Database migration rollback testing

### 8.2 E2E Critical Flows (HIGH)
- **Current:** 3 Playwright tests (`apps/web/e2e/`)
  - `auth.spec.ts` - Basic auth page visibility
  - `critical-paths.spec.ts` - Not examined
  - `navigation.spec.ts` - Not examined
- **Missing:**
  - Patient registration flow
  - Appointment booking flow
  - Billing workflow
  - Report upload/download
  - Cross-browser testing

### 8.3 Mobile UI Tests (HIGH)
- **Current:** 6 test files across mobile apps
- **Gap:** No automated UI/E2E tests for mobile
- **Missing:**
  - Detox or Maestro E2E tests
  - Sync worker reliability tests
  - Offline mode tests

### 8.4 ABDM Integration Tests (CRITICAL)
- **Location:** `services/backend/abdm/`
- **Status:** Partially implemented with placeholder
- **File:** `services/backend/abdm/service.go:750` - Production TODO
- **Missing:**
  - ABHA ID verification flow
  - Consent management flow
  - FHIR R4 data exchange tests

### 8.5 AI Agent Tests (MEDIUM)
- **Current:** 14 test files in `services/backend/agent/`
- **Coverage:** Unit tests for audio, gateway, queries
- **Gap:** 
  - Voice session end-to-end tests
  - Load testing for concurrent sessions
  - STT/TTS integration mocks

### 8.6 OpenFGA Authorization Tests (MEDIUM)
- **Current:** `apps/web/src/lib/auth/openfga.test.ts`
- **Gap:** Shadow mode testing (no deny enforcement)
- **Missing:**
  - Full matrix of role-action-permission tests
  - Performance tests for authorization checks

---

## 9. Missing Features

### 9.1 Production Cluster (CRITICAL)
- **Status:** Staging only (`khanect-omni-staging`)
- **Missing:**
  - `DOKS_CLUSTER_ID_PROD` secret not configured
  - `deploy-production.yaml` workflow exists but blocked
- **Action:** Provision production DOKS cluster in BLR1

### 9.2 Mobile App Store Submissions (CRITICAL)
- **Status:** EAS builds configured, submissions blocked
- **Blockers:**
  - Apple Developer account
  - Google Play Console account
  - App store listing assets

### 9.3 OpenFGA Full Enforcement (HIGH)
- **Current Mode:** `shadow`
- **Target Mode:** `enforce`
- **Blockers:** See section 1.5

### 9.4 Backup Verification (HIGH)
- **Current:** CloudNativePG automated backups configured
- **Missing:**
  - Regular restore testing
  - Backup integrity verification
  - Documented RTO/RPO targets

### 9.5 Disaster Recovery (HIGH)
- **Status:** Not documented
- **Missing:**
  - Runbook for complete cluster recovery
  - Cross-region backup strategy (for metadata only - data stays in India)
  - Database PITR testing

### 9.6 Performance Alerting (MEDIUM)
- **Current:** Prometheus + Grafana configured
- **Missing:**
  - Alertmanager configuration
  - PagerDuty/OpsGenie integration
  - SLO/SLA definitions

### 9.7 Audit Log Aggregation (MEDIUM)
- **Status:** TODO comments in multiple services (see section 1.7)
- **Missing:**
  - Centralized audit log storage
  - Audit log querying interface
  - Tamper-proof audit trail

### 9.8 Rate Limiting (MEDIUM)
- **Status:** Not implemented
- **Risk:** API abuse, brute force attacks
- **Locations to Protect:**
  - `/api/trpc` - tRPC procedures
  - `/api/ai/*` - AI agent endpoints
  - Auth endpoints

### 9.9 WebSocket Scaling (MEDIUM)
- **Usage:** Real-time notifications, voice sessions
- **Current:** Single instance
- **Risk:** WebSocket connections limited by node resources

### 9.10 CDN Configuration (LOW)
- **Status:** Not configured
- **Impact:** Higher latency for static assets outside India
- **Constraint:** Must use India-only CDN edge nodes (DPDP compliance)

---

## 10. Operational Concerns

### 10.1 Documentation Drift
- **Risk:** Multiple doc locations may become inconsistent
- **Locations:**
  - `CLAUDE.md` - Project overview
  - `AGENTS.md` - Agent instructions
  - `.planning/codebase/` - Architecture docs
  - `docs/reference/` - UI/design docs
  - `docs/security/` - Security runbooks
- **Action:** Quarterly doc audit

### 10.2 CI/CD Environment Sensitivity
- **Issue:** Verification commands may fail in restricted environments
- **Symptoms:** `spawn EPERM`, child process spawn restrictions
- **Mitigation:** Document environment requirements

### 10.3 Secret Rotation Process
- **Status:** Not documented
- **Critical Secrets Requiring Rotation:**
  - JWT signing keys
  - Database passwords
  - API keys (ABDM, etc.)
- **Action:** Create secret rotation runbook

---

## Appendix A: File Locations Quick Reference

### Critical Security Files
```
apps/web/src/server/trpc/context.ts	services/backend/auth/middleware.go
apps/web/src/lib/auth/openfga.ts		config/openfga/authorization-model.fga
apps/web/src/lib/auth/role-capabilities.ts	services/backend/tenant/middleware.go
```

### Infrastructure Files
```
infra/k8s/base/redis.yaml			infra/k8s/supabase/secrets.yaml
infra/k8s/supabase/cloudnative-pg.yaml		infra/docker/web.Dockerfile
services/backend/infra-config.staging.json
```

### Test Files
```
apps/web/e2e/*.spec.ts				services/backend/*/*_test.go
apps/web/src/**/*.test.ts*			apps/mobile-*/src/**/*.test.ts*
```

### Migration Files
```
supabase/migrations/				services/backend/*/migrations/
```

---

**Next Review Date:** 2026-03-30  
**Owner:** Platform Team  
**Distribution:** All Engineers
