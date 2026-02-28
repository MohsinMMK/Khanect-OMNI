# Codebase Concerns

**Analysis Date:** 2026-02-28

## Critical Tech Debt

### AI Service Stub Implementation (CRITICAL - BLOCKS FEATURE)

**Issue:** All AI agents are non-functional stubs returning hardcoded responses instead of using AI reasoning

**Files:**
- `projects/feature-stack-migration/services/ai/agents/base.py` - AgnoAgent, EchoAgent classes are stubs
- `projects/feature-stack-migration/services/ai/agents/triage.py` - placeholder
- `projects/feature-stack-migration/services/ai/agents/booking.py` - uses mock slots
- `projects/feature-stack-migration/services/ai/agents/billing.py` - mock implementation
- `projects/feature-stack-migration/services/ai/agents/clinical.py` - mock implementation
- `projects/feature-stack-migration/services/ai/agents/compliance.py` - placeholder
- `projects/feature-stack-migration/services/ai/app/dependencies.py` - database and cache placeholders
- `projects/feature-stack-migration/services/ai/app/main.py` - endpoints return placeholders

**Impact:**
- AI agents cannot perform any real reasoning or decision-making
- AgnoAgent.process() returns: "AI Response: I understand you're asking about '{query}'... This is a stub implementation."
- Booking agent generates mock appointment slots instead of querying real availability
- Billing agent returns mock invoice data instead of calculating actual costs
- Agents cannot execute real tools (ICD-11 coding, drug interaction checking, GST calculation)
- All endpoints are essentially echo services with hardcoded responses

**Root Causes:**
1. Agno framework not installed - commented out in `requirements.txt`: `# agno==0.1.0`
2. Missing MCP (Model Context Protocol) server implementations
3. No LLM API keys configured (Claude, GPT-4)
4. No tool definitions for specialized domains

**Fix Approach:**
1. Install Agno 2.5.3: `pip install agno>=2.5.3` (see FIXES_NEEDED.md section 3.1)
2. Replace stub Agent classes with real Agno-powered implementations
3. Implement MCP servers: FHIR server + Billing server (see FIXES_NEEDED.md section 3.2)
4. Create domain-specific tools: ICD-11, drug interactions, slot checking, GST calculator (see FIXES_NEEDED.md sections 3.3-3.4)
5. Integrate Retell AI for voice capabilities (see FIXES_NEEDED.md section 3.5)
6. Wire real LLM APIs (Claude Sonnet 4.5, GPT-4.1) with proper error handling and rate limiting

**Estimated Effort:** 4-5 weeks

---

### Monorepo Tooling Mismatch (HIGH - AFFECTS ALL BUILDS)

**Issue:** Repository uses Bun workspaces but target architecture specifies Nx + pnpm

**Files:**
- `bun-workspace.yaml` - exists but should be removed
- `package.json` scripts - all use `bun run` instead of `pnpm run` or `nx run`
- `package.json:12` - `"dev:mobile-patient": "bun run --filter @khanect/mobile-patient start"`
- `apps/mobile-patient/package.json` - Bun-based build
- Build lock file: `bun.lock` (not compatible with pnpm or Nx)

**Impact:**
- Inconsistency with target TECH_STACK.md specification
- Bun lacks mature Nx integration
- Developers must have Bun installed (not all teams use it)
- CI/CD will need rewriting for pnpm
- Monorepo caching/task parallelization limited with Bun

**Risk:** HIGH - affects all local development, CI/CD, build times

**Current Behavior:**
```json
{
  "scripts": {
    "dev": "node scripts/run-web-command.mjs dev",
    "build": "bun run --filter '*' build",
    "lint": "eslint",
    "test": "vitest"
  }
}
```

**Target Behavior:**
```json
{
  "scripts": {
    "dev": "nx dev web",
    "build": "nx run-many --target build",
    "lint": "nx run-many --target lint",
    "test": "nx run-many --target test"
  }
}
```

**Fix Approach:**
1. Install pnpm: `npm install -g pnpm` or via CI/CD
2. Create `pnpm-workspace.yaml` with workspace definitions
3. Run `pnpm import` to convert `bun.lock` → `pnpm-lock.yaml`
4. Install Nx: `pnpm add -D nx @nx/workspace`
5. Create `nx.json` with:
   - Project references for each app
   - Task definitions with caching
   - Dependency graph configuration
6. Update all package.json scripts from `bun run` to `pnpm run` / `nx run`
7. Remove `bun-workspace.yaml`, `bun.lock`, `.bun/` directory
8. Update CI/CD to use `pnpm` and `nx` instead of `bun`

**Estimated Effort:** 1 week

---

### REST API Instead of Type-Safe tRPC (HIGH - IMPACTS EVERY FEATURE)

**Issue:** Frontend communicates with Go backend via hand-rolled REST clients instead of target tRPC

**Files:**
- `apps/web/src/lib/api/client.ts` (725 lines) - custom HTTP client with manual auth
- `apps/web/src/lib/api/types.ts` (999 lines) - manually typed API responses
- `apps/web/src/lib/api/clients/patients.ts` - hand-rolled patient API client
- `apps/web/src/lib/api/clients/appointments.ts` - hand-rolled appointments
- `apps/web/src/lib/api/clients/billing.ts` - hand-rolled billing
- `apps/web/src/lib/api/clients/inventory.ts` - hand-rolled inventory
- `apps/web/src/lib/api/clients/reports.ts` - hand-rolled reports
- `apps/web/src/lib/api/clients/abdm.ts` - hand-rolled ABDM

**Impact:**
- Zero end-to-end type safety (Go types don't flow to TypeScript)
- Manual type definitions prone to drift from Go backend reality
- Error handling is ad-hoc across different client implementations
- No automatic API documentation generation
- Every API change requires updating TypeScript types manually
- Difficult to add validation or middleware

**Current Architecture:**
```typescript
// apps/web/src/lib/api/client.ts
export const createApiClient = (supabase: SupabaseClient) => {
  return {
    request: async (method, url, options) => {
      // Manual bearer token injection
      // Manual token refresh logic
      // Manual 401 error handling
      // Manual error mapping to types
    }
  }
}
```

**Problem in Practice:**
1. Types declared twice: in Go (`type Patient struct`) and TypeScript (`type Patient interface`)
2. When Go changes, TypeScript types may not match
3. No compile-time type checking across API boundaries
4. Each component must handle different API clients separately

**Target Architecture (tRPC):**
- Single TypeScript interface that validates both request and response
- Automatic type inference from server to client
- Built-in error handling with discriminated unions
- Client-side optimistic updates with mutations
- Type-safe data validation with Zod

**Fix Approach:**
1. Add tRPC packages: `@trpc/server @trpc/client @trpc/react-query @trpc/next`
2. Create Go Encore endpoints matching tRPC router structure
3. Set up tRPC client in `apps/web/src/lib/trpc/`
4. Migrate each domain:
   - Patients API → `router.patient.list()`, `router.patient.get()`, etc.
   - Appointments API → `router.appointment.create()`, etc.
   - Billing API → `router.billing.invoice()`, etc.
5. Update all components using `createPatientsApi()` to use tRPC hooks
6. Remove `apps/web/src/lib/api/clients/` directory entirely
7. Update `next.config.ts` to route `/trpc/*` to tRPC handler
8. Implement automatic type validation with Zod schemas

**Estimated Effort:** 2-3 weeks (one of the largest changes)

---

### Stray TypeScript File in Go Backend (LOW - CLEANUP)

**Issue:** TypeScript file exists in Go backend

**File:** `services/backend/auth/encore.service.ts` (32 lines)

**Impact:** Minimal - build system should ignore, but indicates architectural confusion

**Content:** Encore service definition that's obsolete

**Fix:** Delete `services/backend/auth/encore.service.ts`

---

### Missing Encore Service Annotations (MEDIUM)

**Issue:** Backend services use `//encore:api` but lack proper `//encore:service` declarations

**Files Without Annotations:**
- `services/backend/patients/service.go`
- `services/backend/appointments/service.go`
- `services/backend/billing/service.go`
- `services/backend/inventory/service.go`
- `services/backend/reports/service.go`
- `services/backend/abdm/service.go`
- `services/backend/auth/service.go`

**Impact:** Missing service-level metadata for Encore framework; may affect deployment and monitoring

**Fix:** Add to each service's main file:
```go
//encore:service
type Service struct {
  // service fields
}
```

---

## Infrastructure & Deployment Gaps

### Infrastructure Code Mislocated (MEDIUM)

**Issue:** Terraform and Kubernetes files stored in evidence/project paths instead of dedicated infra/ directory

**Current Location:** `projects/feature-stack-migration/evidence/phase-06/` (in git history)

**Target Structure:**
```
infra/
├── terraform/
│   ├── main.tf
│   ├── doks.tf       (DigitalOcean Kubernetes)
│   ├── spaces.tf     (DO Spaces for backups)
│   ├── redis.tf
│   └── variables.tf
├── k8s/
│   ├── base/
│   │   ├── namespaces.yaml
│   │   ├── deployments.yaml
│   │   ├── network-policies.yaml
│   │   ├── rbac.yaml
│   │   └── resource-quotas.yaml
│   └── overlays/
│       ├── staging/
│       └── production/
└── docker/
    ├── backend.Dockerfile
    ├── ai.Dockerfile
    └── docker-compose.local.yaml
```

**Impact:**
- Unclear where production infrastructure code lives
- Evidence artifacts not separate from production configs
- Terraform state not managed in version control properly
- No automated infrastructure deployment

**Fix:** Create proper directory structure and migrate files

---

### No GitHub Actions CI/CD (CRITICAL - BLOCKS RELEASES)

**Issue:** No `.github/workflows/` directory - zero automated CI/CD

**Missing Workflows:**
1. **ci.yaml** - Lint, test, build all apps + Go backend + Python AI service
2. **deploy-staging.yaml** - Deploy to staging Kubernetes cluster
3. **deploy-production.yaml** - Deploy to production Kubernetes cluster

**Impact:**
- Manual deployments required (high error risk)
- No automated testing on pull requests
- No linting enforcement in CI
- Risk of deploying untested code
- No automated Docker image builds
- No semantic versioning/changelog generation

**Current State:** Developers must run tests and builds locally before committing

**Fix Approach:**
1. Create `.github/workflows/ci.yaml`:
   - Run ESLint for TypeScript
   - Run go lint and go test for backend
   - Run pytest for Python AI service
   - Run vitest for frontend tests
   - Build Docker images
2. Create `.github/workflows/deploy-staging.yaml`:
   - Deploy to staging K8s on PR approval
   - Run E2E tests
   - Generate staging deployment summary
3. Create `.github/workflows/deploy-production.yaml`:
   - Deploy to production K8s on main branch
   - Create GitHub release
   - Generate changelog
   - Update version tags

**Estimated Effort:** 2-3 days

---

### No Production Dockerfiles (MEDIUM)

**Issue:** Missing Dockerfiles for containerization

**Current State:**
- AI service only: `projects/feature-stack-migration/services/ai/Dockerfile`
- Backend: no Dockerfile
- Web: no Dockerfile (relies on Next.js default)
- Mobile staff: no Dockerfile

**Required Dockerfiles:**
1. `infra/docker/backend.Dockerfile` - Multi-stage Go build
   ```dockerfile
   FROM golang:1.23-alpine AS builder
   WORKDIR /app
   COPY go.* ./
   RUN go mod download
   COPY . .
   RUN CGO_ENABLED=0 GOOS=linux go build -o backend ./cmd/main.go

   FROM alpine:latest
   WORKDIR /app
   COPY --from=builder /app/backend .
   EXPOSE 8080
   CMD ["./backend"]
   ```

2. `infra/docker/ai.Dockerfile` - Move from projects/, optimize
3. `infra/docker/docker-compose.local.yaml` - Local development environment

**Impact:** Cannot containerize for Kubernetes deployment

**Fix:** Create multi-stage Dockerfiles optimized for production

---

### Supabase Not Self-Hosted (RISK - COMPLIANCE)

**Issue:** Using Supabase Cloud (hosted) instead of self-hosted on DOKS BLR1

**Impact:**
- Data residency violation: DPDP Act 2023 requires Indian patient data in India
- Higher latency: data not in Bangalore region
- Vendor lock-in risk
- Cannot implement custom policies
- Backup strategy outside of control

**Fix Approach:**
1. Clone Supabase Docker repository
2. Create Kubernetes manifests in `infra/k8s/base/supabase/`
3. Configure for BLR1 region (DigitalOcean Bangalore)
4. Set up PostgreSQL 16, GoTrue Auth, Storage, Realtime
5. Plan data migration:
   - Export Supabase Cloud database
   - Import to self-hosted PostgreSQL
   - Run migrations
   - Validate data integrity
6. Update all environment variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
7. Set up backup pipeline to DO Spaces BLR1

**Risk:** Very high - production data migration

**Estimated Effort:** 2-3 weeks

---

## Mobile & Offline-First Gaps

### WatermelonDB Not Implemented (HIGH - OFFLINE REQUIRED)

**Issue:** Mobile apps lack offline-first database

**Files:**
- `apps/mobile-patient/package.json` - no `@nozbe/watermelondb` dependency
- `apps/mobile-staff/package.json` - no `@nozbe/watermelondb` dependency

**Current State:** AsyncStorage + SecureStore + React Query
- Requires internet connection to function
- Network failures cause lost data
- No background sync capability
- No local-first user experience

**Impact:**
- Users cannot use app offline (critical for healthcare in developing regions)
- Network latency blocks all operations
- No offline-first competitive advantage

**Required Changes:**
1. Install WatermelonDB: `pnpm add @nozbe/watermelondb @nozbe/with-observables`
2. Create database schema in `apps/mobile-patient/src/db/`:
   - Models for patients, appointments, records
   - Sync adapter for `/api/v1/mobile/sync` endpoint
   - Conflict resolution strategies
3. Create model classes mirroring PostgreSQL tables
4. Implement background sync with retry logic
5. Handle network state changes (online/offline transitions)
6. Resolve concurrent edits (last-write-wins, operational transforms)

**Fix Approach:**
1. Design schema: which tables sync locally vs. cloud-only
2. Implement adapter connecting to Go backend `/api/v1/mobile/sync`
3. Replace direct API calls with WatermelonDB queries
4. Add sync manager with offline queue
5. Test offline scenarios: app offline, network intermittent, etc.

**Risk:** High - fundamental app architecture change

**Estimated Effort:** 2 weeks

---

## Database & Migration Concerns

### Duplicate Migration Numbers (MEDIUM)

**Issue:** Migration numbering scheme is inconsistent and ambiguous

**Files:** `supabase/migrations/`

**Problem:**
- `006_core_schema_patients.sql` AND `006_audit_logs.sql` (duplicate number!)
- Mixed numbering: sequential (006, 007, 008) then timestamp-based (20260118195327)
- Unclear execution order

**Impact:**
- Migrations may apply in wrong order
- Database state unpredictable
- Difficult to reproduce state across environments

**Fix:** Standardize to timestamp-based naming:
- `20260201042552_001_tenants.sql` (timestamp_sequence_description)
- All migrations use consistent format
- Clear ordering by timestamp

---

### Audit Logging Not Implemented (MEDIUM - COMPLIANCE GAP)

**Issue:** Multiple service files have unimplemented audit logging

**Files:**
- `services/backend/inventory/service.go:767` - "TODO: Implement audit logging — write to audit_logs table"
- `services/backend/billing/service.go:1271` - Same TODO
- `services/backend/reports/service.go:811` - Same TODO
- `services/backend/appointments/service.go:755` - Same TODO
- `services/backend/patients/service.go:368` - "TODO: Implement audit logging"
- `services/backend/tenant/middleware.go:37` - "TODO: Send to audit service"

**Impact:**
- Zero audit trail for sensitive operations
- Cannot answer: "Who accessed patient X's data?"
- Compliance violation (ABDM, HIPAA require audit logs)
- Incident investigation impossible

**Fix:** Implement comprehensive audit logging:
```go
// For each sensitive operation
auditLog := &AuditLog{
  TenantID: ctx.TenantID,
  UserID: ctx.UserID,
  Action: "patient_data_accessed",
  ResourceType: "patient",
  ResourceID: patientID,
  Changes: serializeChanges(before, after),
  Timestamp: time.Now(),
  IPAddress: ctx.IPAddress,
  UserAgent: ctx.UserAgent,
}
// Write to audit_logs table
```

**Estimated Effort:** 3-5 days

---

### JWT Signing Key Loading (MEDIUM - SECURITY)

**Issue:** JWT signing keys loaded from placeholder locations

**File:** `services/backend/auth/middleware.go:133`

**Code:**
```go
// TODO: Load from secrets/env
```

**Risk:** Hardcoded or missing JWT keys in production

**Fix:** Load from:
1. Environment variable: `JWT_SIGNING_KEY`
2. Secrets manager: HashiCorp Vault, AWS Secrets Manager, or Kubernetes Secrets
3. Key rotation: Support multiple keys (old + new) for gradual rotation

---

### pgboss Job Queue Not Implemented (MEDIUM)

**Issue:** No reliable job queue system for background tasks

**Current:** Custom webhook-based job triggering in `apps/web/src/lib/jobs/trigger.ts`

**Missing Jobs:**
- Appointment reminders
- Invoice PDF generation
- Email notifications
- Data exports

**Impact:**
- No retry mechanism for failed jobs
- No visibility into job status
- Jobs may be lost on server restart
- No job scheduling capability

**Fix:** Implement pgboss:
1. Install pgboss in Go backend
2. Create job types (reminder, pdf_generation, email, export)
3. Implement job handlers
4. Set up retry logic with exponential backoff
5. Add job monitoring/alerting

---

## Code Quality Concerns

### Large Service Files (MEDIUM - MAINTAINABILITY)

**Largest Files:**
- `services/backend/billing/service.go` - 1,289 lines
- `services/backend/reports/service.go` - 836 lines
- `services/backend/abdm/service.go` - 832 lines
- `services/backend/inventory/service.go` - 790 lines
- `services/backend/appointments/service.go` - 773 lines

**Issues:**
- Hard to test individual functions
- Changes to one function may break others
- High cyclomatic complexity
- Difficult to understand scope

**Fix Approach:**
- Split services by sub-domain
- Extract utility functions to dedicated modules
- Use dependency injection (interfaces)
- Add unit tests for each helper function

---

### Large Frontend Files (MEDIUM - TYPE SAFETY)

**Files:**
- `apps/web/src/lib/api/types.ts` - 999 lines (manual types)
- `apps/web/src/lib/auth/client.ts` - 777 lines (auth logic)
- `apps/web/src/lib/auth/store.ts` - 757 lines (auth state)
- `apps/web/src/lib/api/client.ts` - 725 lines (REST client)

**Issue:** Manual type definitions prone to drift

**Solution:** Migrate to tRPC (automatically generates types, solves this problem)

---

### Stub/Mock Implementations in Production Code (HIGH RISK)

**Files:**
- `projects/feature-stack-migration/services/ai/app/main.py:128` - "Get patient count (placeholder)"
- `projects/feature-stack-migration/services/ai/app/main.py:139` - "Get appointment schedule (placeholder)"
- `projects/feature-stack-migration/services/ai/app/dependencies.py:67` - "Database dependency placeholder"
- `projects/feature-stack-migration/services/ai/tools/safety.py:289` - "This is a placeholder"
- `projects/feature-stack-migration/services/ai/agents/booking.py:510` - `_generate_mock_slots()` for demo

**Risk:** Code may be deployed to production with stubs active

**Fix:**
- Replace all placeholders with actual implementations
- Remove `_generate_mock_slots()` from booking agent (or move to tests only)
- Add validation: fail at startup if critical services uninitialized

---

## Security Concerns

### Missing Distributed Replay Protection (MEDIUM)

**File:** `services/backend/auth/security_test.go:41`

**Issue:** Comment "TODO: Implement nonce storage to prevent replay"

**Current State:** In-memory JTI tracking (not distributed)

**Risk:**
- Multi-pod deployments vulnerable to replay attacks
- Token rejected by one pod, accepted by another
- Attackers can reuse tokens across instances

**Fix:** Move JTI tracking to Redis:
1. Store JTI with expiration in Redis
2. Check Redis on every token verification
3. Set Redis key TTL to match JWT expiration

---

### Rate Limiting Without Distributed Guarantee (MEDIUM)

**File:** `apps/web/src/lib/mobile/rate-limit.ts`

**Issue:** In-memory rate limiter has no distributed state

**Risk:**
- Mobile clients can exceed true rate limit by distributing requests across instances
- In-memory set lost on pod restart
- Fallback to in-memory when Redis unavailable

**Fix:**
1. Make Redis connection mandatory in production (no fallback)
2. Implement per-IP, per-endpoint rate limiting
3. Add monitoring for in-memory fallback events
4. Use Redis atomic operations for concurrent updates

---

### Unvalidated Data in Error Responses (MEDIUM)

**Issue:** Error responses may leak sensitive information

**Files:** Multiple API routes don't sanitize error messages

**Risk:** Patient names, IDs, or other PII exposed in error logs/responses

**Fix:** Implement error sanitization middleware:
- Strip sensitive fields from error responses
- Log full errors internally, return generic messages to clients
- Redact PII patterns (patient IDs, names, etc.)

---

## Performance Concerns

### In-Memory Rate Limiter Unbounded Growth (LOW-MEDIUM)

**File:** `apps/web/src/lib/mobile/rate-limit.ts:55-62`

**Issue:** Buckets pruned only when map reaches MAX_BUCKETS (10k)

**Problem:**
- Memory grows unbounded until threshold
- Reactive cleanup instead of proactive
- No TTL on individual buckets

**Improvement:**
- Implement time-based cleanup (every 60s)
- Use LRU cache for automatic eviction
- Set memory limit with warnings

---

### Consent Verification on Every Request (MEDIUM)

**Files:**
- `apps/web/src/lib/abdm/adapter.ts:98-106`
- `apps/web/src/lib/compliance/consent/consent-manager.ts:130-184`

**Issue:** Full consent record fetch and verification on every data access

**Problem:**
- Database query on every request
- No caching, even for short duration
- High load on database

**Improvement:**
- Cache valid consent state in Redis (TTL: 5 minutes)
- Invalidate cache on consent revocation
- Batch consent checks for multi-resource requests

---

## Testing Gaps

### No End-to-End Tests (HIGH RISK)

**Missing Critical Flows:**
- Patient registration → appointment booking → payment
- Billing invoice generation → payment processing
- ABDM health record sharing workflow
- Mobile app: offline sync → online catchup

**Impact:** Regressions reach production undetected

**Fix:** Implement Playwright E2E suite for critical paths

---

### Mobile App Testing Missing (MEDIUM)

**Files:**
- `apps/mobile-patient/package.json` - no test dependencies
- `apps/mobile-staff/package.json` - no test dependencies

**Missing:**
- Unit tests for auth/sync logic
- Integration tests for API communication
- Offline scenario tests

**Fix:**
1. Add Jest + React Native Testing Library
2. Test offline: network offline, app backgrounded
3. Test sync: conflict resolution, partial syncs

---

### AI Agent Tests Don't Exercise Real Logic (MEDIUM)

**Files:** `projects/feature-stack-migration/services/ai/tests/`

**Issue:** Tests pass but agents are stubs, so tests don't validate anything real

**Problem:**
- Mock tests that pass against mock implementations
- No validation that real agent logic works

**Fix (after implementing real agents):**
1. Test each agent against real LLM APIs
2. Test tool execution with safety checks
3. Test error handling and retries
4. Test PII redaction in outputs

---

## Architecture Inconsistencies

### API Response Types Manually Maintained (MEDIUM)

**File:** `apps/web/src/lib/api/types.ts` (999 lines)

**Issue:** All API response types manually defined in TypeScript

**Problems:**
- Drift from Go backend structs
- Duplicated effort (declared in both places)
- Single source of truth missing

**Solution:** Generate TypeScript types from OpenAPI schema, or use tRPC (types flow automatically)

---

### Incomplete RBAC Implementation (MEDIUM)

**Files:**
- `services/backend/rbac/permissions.go` - permission definitions exist
- `services/backend/rbac/middleware.go` - RBAC validation
- `services/backend/rbac/rbac_test.go` - tests exist

**Risk:** Permission checks may not be applied consistently

**Fix:**
1. Audit all endpoints to ensure RBAC middleware applied
2. Add test cases for permission denial
3. Document required permissions per endpoint
4. Add admin dashboard to manage permissions

---

### Multi-Tenancy Enforcement (MEDIUM - SECURITY)

**Files:**
- `supabase/migrations/20260228120000_tenant_rls_policies.sql`
- `services/backend/tenant/middleware.go`
- `services/backend/tenant/security_test.go`

**Risk:** Data leakage between tenants if RLS disabled or misconfigured

**Current Protection:** RLS policies only (single layer)

**Fix:**
1. Add application-level tenant checks (defense-in-depth)
2. Add comprehensive cross-tenant data access tests
3. Regular RLS policy audits
4. Monitor for suspicious cross-tenant queries

---

## Observability Gaps

### No Centralized Logging (HIGH IMPACT)

**Current State:** Console logs only

**Missing:**
- Structured logging aggregation
- Log shipping to ELK or Datadog
- Log retention and archival
- Real-time alerting on patterns

**Fix:** Integrate structured logging framework:
1. Pino or Winston for structured logs
2. Ship logs to Datadog/ELK
3. Set up log-based alerts
4. Create dashboards for log analysis

---

### Limited Distributed Tracing (MEDIUM)

**Missing:**
- Request tracing across services
- Latency analysis per service
- Bottleneck identification

**Fix:** Implement OpenTelemetry:
1. Add tracing to Go backend, AI service, web app
2. Ship traces to Jaeger or cloud provider
3. Create latency dashboards

---

### Missing Service Health Checks (MEDIUM)

**Issue:** Limited readiness/liveness checks for Kubernetes

**Missing:**
- /healthz (liveness) endpoints on all services
- /readyz (readiness) endpoints
- Dependency health checks (database, Redis, external APIs)

**Fix:**
1. Add health check endpoints to all services
2. Check database connectivity
3. Check Redis connectivity
4. Return 503 if dependencies unhealthy

---

## Regulatory Compliance Gaps

### DPDP Act 2023 Data Residency (CRITICAL - LEGAL)

**Issue:** Patient data may be stored outside India (Supabase Cloud)

**Requirement:** DPDP Act 2023 requires Indian patient data remain in India

**Current Risk:** Using Supabase Cloud (may be hosted outside India)

**Fix:** Self-host Supabase on DOKS BLR1 region (see Infrastructure Gap section)

---

### ABDM Compliance Incomplete (MEDIUM)

**Current Implementation:** Basic ABDM service exists but gaps remain

**Missing:**
- Full FHIR IG v6.5 compliance validation
- Consent revocation workflows
- Health ID validation against ABHA registry
- Comprehensive audit trail

**Files:**
- `services/backend/abdm/service.go` - implementation
- `services/backend/abdm/README.md` - documents gaps

**Fix:** Complete ABDM implementation with legal/compliance review

---

### HIPAA Controls Documentation (MEDIUM)

**Missing:**
- Access logs (who accessed which patient records)
- Data encryption at rest policies
- Data encryption in transit (TLS enforcement)
- Incident response procedures
- Business associate agreements (if using cloud services)

**Fix:** Create HIPAA compliance checklist and implement controls

---

### Service Role Key Fallback (EXISTING - SEE PREVIOUS CONCERNS)

**Issue:** Audit and compliance modules fall back to user-context client if service role key missing

**Files:**
- `apps/web/src/lib/compliance/audit/audit-logger.ts`
- `apps/web/src/lib/compliance/consent/consent-manager.ts`
- `apps/web/src/lib/abdm/adapter.ts`

**Impact:** Audit logs may fail silently, creating compliance gaps

**Fix:** Enforce service role key requirement at build time

---

## Summary by Priority

### CRITICAL (Must Fix Before Production)
1. AI Agents Stub Implementation - Cannot use AI features
2. No GitHub Actions CI/CD - No automated testing
3. Supabase Not Self-Hosted - Data residency legal violation
4. DPDP Act 2023 Compliance - Can't operate legally in India

### HIGH (Fix Before Next Release)
1. Monorepo Bun → Nx+pnpm - Affects all builds
2. REST → tRPC Migration - Type safety critical
3. WatermelonDB Not Implemented - Mobile offline required
4. No Centralized Logging - Can't debug production issues

### MEDIUM (Next Sprint)
1. Infrastructure code relocation
2. Audit logging implementation
3. ABDM compliance completion
4. Monitoring & observability setup
5. E2E test suite
6. Mobile app testing framework

### LOW (Technical Debt)
1. Large file refactoring
2. TypeScript file removal from Go backend
3. Encore service annotations
4. Distributed replay protection
5. Rate limiter optimization

---

*Concerns audit: 2026-02-28*
