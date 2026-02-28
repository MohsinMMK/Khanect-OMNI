# EVID-P04 Bounded Contexts And Cross-Service Rules

> Phase: 04 - Target Architecture ADR Pack  
> Subagent: 1/5  
> Date: 2026-02-27  
> Owner: Owner  
> Status: Final

## Bounded Contexts

| Context | Core Capability | Owner Service | System of Record | Key Interfaces |
|---|---|---|---|---|
| Identity & Access | Auth, session claims, role grants, token lifecycle | Supabase Auth + Encore Auth Gateway | Supabase `auth.users` + canonical `profiles` view/model | `/api/v1/auth/*`, JWT verification middleware |
| Tenant & Org Governance | Tenant lifecycle, facility/org metadata, super-admin governance | Encore `tenant` module | Supabase Postgres (`tenants`, org/facility tables) | `/api/v1/tenants/*`, `/api/v1/facilities/*` |
| Patient Registry | Demographics, identifiers, clinical profile root entity | Encore `patients` module | Supabase Postgres (`patients`, related profile tables) | `/api/v1/patients/*` |
| Scheduling & Care Operations | Appointments, provider allocation, queues, tasks, rounds coordination | Encore `appointments` + `tasks` modules | Supabase Postgres (`appointments`, `tasks`) + Redis locks | `/api/v1/appointments/*`, `/api/v1/tasks/*` |
| Billing & Revenue | Charges, invoices, payments, claim workflow hooks | Encore `billing` module | Supabase Postgres (`billing`, `invoices`, `payments`) | `/api/v1/billing/*` |
| Clinical Docs & Records | Clinical notes, reports, file metadata, record linkage state | Encore `documents` module | Supabase Postgres + Storage metadata | `/api/v1/documents/*` |
| Compliance, Consent & Interop | ABDM consent lifecycle, FHIR mapping, ABDM exchange orchestration | Encore `abdm` module (adapter boundary) | Supabase (`consent_artifacts`, interop audit tables) | `/api/v1/abdm/*` |
| AI Copilot & Agent Orchestration | Triage, booking, billing/clinical copilot reasoning and tool orchestration | FastAPI + Agno AI service | AI service state store (ephemeral) + durable outputs via Encore APIs | `/api/ai/*` |
| Audit & Security Events | Immutable mutation logs, policy denials, access anomalies | Encore `audit` module | Canonical `audit_logs` table | Internal write-only audit interfaces |
| Mobile Sync & Notifications | Delta sync, mutation queue contracts, push registration/dispatch | Encore `mobile` + `notifications` modules | Supabase (`sync_queue`, `push_tokens`) | `/api/v1/mobile/*`, notification webhooks |

## Service Responsibilities

### Encore Backend (Go Modular Monolith)
- Owns all business-domain write paths (`/api/v1/*`) and domain invariants.
- Owns tenant isolation enforcement at request context level before DB access.
- Owns canonical identity projection (`auth.users` -> app `profiles`) and role resolution for authorization.
- Owns canonical audit trail writes for every sensitive mutation and policy denial.
- Owns ABDM adapter integration, callback idempotency, and compliance-grade validation.
- Owns sync contracts used by mobile clients (delta, conflict semantics, retries).

### AI Service (FastAPI + Agno)
- Owns agent orchestration, inference, prompt/tool policy, and AI endpoint contracts (`/api/ai/*`).
- Consumes backend capabilities only through approved tool/API interfaces.
- Must not become source-of-truth for clinical, billing, tenant, or consent data.
- Must emit decision traces and safety metadata, but persists regulated state only through Encore-owned APIs.

### Supabase (Self-Hosted Auth + Postgres + Storage)
- Owns authentication primitives, JWT issuance, and core data/storage infrastructure.
- Enforces RLS on every tenant-scoped table using server-set tenant context.
- Hosts canonical relational data and immutable audit/event artifacts.
- Does not host business logic that bypasses Encore policy controls.

### Web/Mobile Clients
- Own presentation, UX workflows, optimistic UI, offline cache, and retry behavior.
- Must treat backend/AI contracts as authoritative and avoid embedding policy logic client-side.
- Must never use service-role keys or direct privileged DB paths.
- Mobile clients own local queue/cache durability, but server conflict resolution authority remains backend-defined.

## Cross-Service Rules

1. **API Boundary Rule:** `/api/v1/*` is reserved for Encore domain APIs; `/api/ai/*` is reserved for AI service APIs.
2. **Single Write Authority Rule:** Domain writes to patient, schedule, billing, consent, and audit data must flow through Encore.
3. **AI Tooling Rule:** AI service can read/write domain data only via explicitly approved Encore APIs/tools; direct privileged DB writes are prohibited.
4. **Identity Canonicalization Rule:** Supabase `auth.users` is authentication source; Encore-maintained `profiles` is authorization/application identity source.
5. **Audit Canonicalization Rule:** Standardize on `audit_logs` as the sole immutable audit table; deprecate parallel audit table variants.
6. **Tenant Context Rule:** Tenant/hospital context is derived from verified token + server-side mapping, never trusted from raw client payload.
7. **RLS Enforcement Rule:** Every tenant-scoped query runs with server-set session context (for example `app.current_hospital_id`) and tested deny-by-default policies.
8. **Service-Key Confinement Rule:** Supabase service-role credentials are allowed only in trusted backend runtime; forbidden in web/mobile and disallowed in AI except narrowly scoped break-glass paths.
9. **Async Responsibility Rule:** Redis handles ephemeral state (locks, cache, rate-limit); durable workflow state belongs to Postgres + workflow engine (Temporal/pgboss), never Redis alone.
10. **Idempotency Rule:** All external callback and retried mutation endpoints (ABDM, payments, notifications) require idempotency keys and replay-safe handlers.
11. **Super-Admin Boundary Rule:** Super-admin is a privileged capability boundary with dedicated policy checks and explicit route/module strategy, not ad-hoc role leakage across regular tenant routes.
12. **Observability Rule:** Every inter-service request carries correlation ID, actor ID, tenant ID, and redaction policy; PHI/PII must be masked in logs by default.
13. **Contract Governance Rule:** Cross-service schemas are contract-first, versioned, and CI-gated; no breaking changes without ADR + consumer sign-off.
14. **Consent Gate Rule:** Any ABDM record exchange or AI-assisted sharing action involving regulated data requires verifiable consent state from the compliance context.

## ADR Recommendations

| ADR ID | Title | Decision Recommendation | Why Now (Phase 04) |
|---|---|---|---|
| ADR-04-001 | Canonical Identity Model | Adopt `auth.users` (authn) + `profiles` (authz/app identity) with enforced sync contract; retire ambiguous `users` runtime model. | Resolves Phase 03 identity drift before Phase 05 contracts. |
| ADR-04-002 | Canonical Audit Store | Standardize on single immutable `audit_logs` schema and migration path from `audit_log`. | Removes compliance/reporting ambiguity and enables uniform controls. |
| ADR-04-003 | AI Data Access Boundary | Mandate AI service access through Encore APIs/tools only; prohibit direct privileged Supabase writes. | Prevents policy bypass and contains PHI exposure risk. |
| ADR-04-004 | Tenant Enforcement Contract | Define mandatory tenant-context propagation + server-side derivation + RLS deny-by-default test suite. | Locks trust boundary before service migration phases. |
| ADR-04-005 | Super-Admin Route/Policy Strategy | Define explicit super-admin route/module model and policy gates, separate from tenant persona routes. | Closes known gap from Phase 03 web-route inventory. |
| ADR-04-006 | Async Runtime Split | Redis for ephemeral coordination; Temporal (or interim pgboss) for durable multi-step workflows with idempotency guarantees. | Prevents implicit durability assumptions and recovery gaps. |
| ADR-04-007 | Contract Versioning And Change Control | Enforce contract package semver, compatibility windows, and CI contract checks for `/api/v1` and `/api/ai`. | Prerequisite for Phase 05 contract-first setup. |
| ADR-04-008 | Consent-As-Policy Enforcement | Treat consent state as mandatory policy input for ABDM and relevant AI-assisted data operations. | Ensures compliance boundaries are architectural, not procedural. |

## Immediate Follow-Through

- Map each bounded context to concrete Encore modules and owning engineering roles in `03-execute/program-tracker.md`.
- Draft trust-boundary and data-flow diagrams using these rules for Phase 04 acceptance.
- Open ADR stubs for `ADR-04-001` through `ADR-04-008` using Phase 01 ADR governance fields.
