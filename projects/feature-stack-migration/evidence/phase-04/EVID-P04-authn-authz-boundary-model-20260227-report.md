# EVID-P04 Authentication And Authorization Boundary Model

> Phase: 04 - Target Architecture ADR Pack  
> Subagent: 4/5  
> Date: 2026-02-27  
> Owner: Owner  
> Status: Final

## Boundary Responsibility Matrix

| Boundary | Authentication (Authn) Responsibility | Authorization (Authz) Responsibility | Must Not Do | Required Evidence |
|---|---|---|---|---|
| Web/Mobile Clients | Acquire and refresh Supabase user session/token; attach bearer token to API calls. | Render-only gating for UX convenience (hide/show); no source-of-truth policy decisions. | Never hold service-role keys; never trust local role/tenant as authoritative. | Client telemetry for auth failures and token refresh failures (no PHI in logs). |
| API Gateway (Edge/Auth Gateway) | Verify JWT signature, issuer, audience, expiry, not-before, and token type; reject malformed/expired/replayed tokens. | Enforce coarse route policy (`/api/v1/*`, `/api/ai/*`, public vs protected), normalize identity claims, inject signed request context. | Must not accept tenant/user/role from raw client headers; must not bypass validation for internal callers. | 401/403 denial logs with correlation ID, actor ID, route, denial reason. |
| Backend Services (Encore domain modules + workers) | Trust only validated gateway context or independently re-verify JWT for direct calls; validate delegated actor context for async jobs. | Enforce business authorization (RBAC, consent checks, resource ownership, super-admin constraints) before DB writes. | Must not infer tenant from payload; must not write regulated domain data without audit entry. | Domain-level authz decision logs and immutable mutation audit events. |
| AI Service (FastAPI + Agno) | Validate caller identity at `/api/ai/*`; require service identity when invoking backend tools. | Apply tool-use policy only; final domain authorization remains backend-owned. | Must not perform privileged direct DB writes; must not elevate user scopes. | AI decision trace with tool call actor/tenant context and redacted prompts/responses. |
| Database + RLS (Supabase Postgres) | Accept DB session only from trusted runtimes; use DB role separation (`authenticated`, `service_role`) and controlled function execution. | Enforce tenant isolation and deny-by-default row access via RLS on all tenant-scoped tables; restrict service-role writes to controlled paths. | Must not rely on client-submitted tenant columns without RLS checks; must not allow mutable security-definer `search_path`. | Policy test evidence (positive + negative), advisor scan output, and migration history. |

## JWT Strategy

### Token Classes
| Token Class | Issuer | Consumer | Lifetime | Purpose |
|---|---|---|---|---|
| User Access JWT | Supabase Auth | Gateway and protected APIs | Short-lived | User authentication for web/mobile requests. |
| Refresh Token | Supabase Auth | Web/mobile auth client only | Long-lived with rotation | Session continuation; never accepted as API bearer token. |
| Internal Service Token (M2M) | Internal issuer (gateway/platform IAM) | Backend/AI service-to-service calls | Very short-lived | Service identity and scoped internal access. |

### Verification Contract
1. Gateway validates `iss`, `aud`, `sub`, `exp`, `nbf`, signature algorithm, and `kid` against active JWKS.
2. Gateway resolves canonical user profile and tenant membership before building internal auth context.
3. Gateway injects normalized context (`actor_id`, `tenant_id`, `role_slugs`, `is_super_admin`, `session_id`, `correlation_id`) for downstream services.
4. Backend rejects requests with missing or inconsistent context and does not trust raw forwarded client claims.
5. AI-to-backend calls require both service identity and delegated actor context for user-initiated actions.

### Key And Rotation Requirements
- Maintain overlapping verification keys during rotation windows.
- Cache JWKS with short TTL and forced refresh on unknown `kid`.
- Reject unsigned tokens and disallow permissive algorithm fallback.

## Tenant Enforcement

### Tenant Derivation Order
1. Validate authenticated actor (`sub`) from JWT.
2. Resolve actor -> tenant membership from canonical profile/role store.
3. If tenant-switch is supported, require explicit allowlist membership check and audit reason.
4. Set request tenant context once at gateway; treat it as immutable for the request lifecycle.

### API And Service Enforcement
- All protected endpoints derive tenant from validated context, never from request body/query/header.
- Cross-tenant operations are super-admin-only and require explicit policy check + high-signal audit event.
- Background jobs carry actor + tenant context envelopes and fail closed if either is missing.

### Database/RLS Enforcement
- Enable and force RLS on every tenant-scoped table.
- Adopt deny-by-default policies: no tenant context means no data access.
- For service-role execution paths, set tenant context explicitly per transaction and validate it in policy helpers.
- Standardize security-definer functions with explicit `search_path` and least-privilege grants.

## Non-negotiable Rules

1. Service-role keys are forbidden in web/mobile apps.
2. AI service cannot bypass backend authorization or write domain data directly to DB.
3. Tenant context is server-derived and immutable per request.
4. Every sensitive mutation and policy denial must be audit logged with actor, tenant, timestamp, and reason.
5. Consent state is mandatory policy input for ABDM and regulated data exchange workflows.
6. Authorization decisions must fail closed on missing claims, missing tenant, or profile mismatch.
7. RLS must be enforced on every tenant-scoped table with automated negative tests for cross-tenant access.
8. JWT validation must enforce issuer/audience/time/signature checks in gateway and protected service paths.
9. Super-admin actions require explicit route/module boundary, justification metadata, and elevated monitoring.
10. PHI/PII is redacted by default in auth/audit/observability logs.

## ADR Recommendations

| ADR ID | Title | Decision Recommendation | Phase Impact |
|---|---|---|---|
| ADR-04-009 | Gateway Authentication Authority | Make gateway the mandatory token verification point and identity-context normalizer for all protected ingress. | Foundation for Phase 11 JWT gateway implementation. |
| ADR-04-010 | Canonical JWT Claim Profile | Define canonical internal auth context fields and reject unmapped/ambiguous claims. | Prevents auth drift across backend and AI services. |
| ADR-04-011 | Tenant Context Propagation Contract | Standardize immutable tenant context propagation across HTTP, async jobs, and DB transactions. | Enables consistent Phase 12 tenant/RLS enforcement. |
| ADR-04-012 | Delegated AI Authorization Model | Require service identity + delegated actor context for AI tool calls into domain APIs. | Blocks privilege escalation in Phases 19-21 AI rollout. |
| ADR-04-013 | RLS Hardening Baseline | Require FORCE RLS, deny-by-default policies, explicit `search_path`, and CI-gated cross-tenant negative tests. | Aligns with DB hardening and advisory remediation. |
| ADR-04-014 | Key Rotation And Revocation Runbook | Adopt rolling key rotation, JWKS refresh policy, and incident revocation procedure for auth keys. | Reduces auth continuity risk during migration. |
| ADR-04-015 | Break-Glass Access Governance | Define time-bound emergency access with approver workflow, reason codes, and immutable audit trails. | Provides controlled operational escape hatch without policy bypass. |
