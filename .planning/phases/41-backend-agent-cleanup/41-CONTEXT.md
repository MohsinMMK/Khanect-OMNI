# Phase 41: Backend & Agent Cleanup - Context

**Gathered:** 2026-03-30
**Status:** Ready for planning

<domain>
## Phase Boundary

Simplify backend and AI service code by removing stale handlers, adapters, and scaffolding that are no longer part of the supported runtime path — while preserving ABDM, LiveKit voice, and carryover-sensitive surfaces.

**What this phase delivers:**
- Review and cleanup of CGO-conditional audio fallback stubs
- Evaluation of placeholder/stub business logic in backend services
- Documentation of protected carryover surfaces
- Verification that no shipped behavior regresses

**What this phase does NOT deliver:**
- Removal of ABDM integration (protected carryover)
- Removal of LiveKit voice gateway (protected carryover)
- Removal of compatibility-mode agent runtime (blocked by LiveKit carryover)
- New backend features or API changes

</domain>

<decisions>
## Implementation Decisions

### Protected Surfaces (Explicitly Preserved)
- **D-01:** `services/backend/abdm/` — Protected carryover surface. ABDM callback verification is still pending external verification.
- **D-02:** `services/backend/agent/livekit_*.go` and voice gateway files — Protected carryover surface. LiveKit deployment blocked on infrastructure and secrets.
- **D-03:** `services/backend/agent/api.go`, `query.go`, `context.go` — Compatibility-mode runtime preserved. DeterministicQueryRuntime serves as fallback until Genkit voice pipeline is fully deployed and proven.

### Review and Cleanup Candidates
- **D-04:** CGO-conditional audio fallback stubs (`audio_publish_stub.go`, encoder fallback paths) — Review for removal. Production deployment requires CGO for LiveKit audio processing.
- **D-05:** Placeholder business logic in patient adapter (`GetPatientHistory` returns empty slice) — Mark explicitly as intentional scaffolding or implement proper cross-service call.
- **D-06:** Billing and reports service stubs — Evaluate if these are active scaffolding for upcoming phases or safe to mark as TODO-only surfaces.

### Claude's Discretion
- Specific stub removal ordering within the review candidates
- Whether to add explicit TODO comments or remove stub code entirely
- Documentation updates for cleaned surfaces

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase 37 Audit Documentation
- `.planning/codebase/cleanup/sections/backend-agent.md` — Backend and Agent Inventory with evidence tiers and status
- `.planning/codebase/cleanup/VERIFICATION-MATRIX.md` — Phase 41 verification requirements and protected surfaces
- `.planning/codebase/cleanup/MASTER-AUDIT.md` — Cross-phase cleanup summary

### Carryover Documentation
- `docs/operations/abdm/` — ABDM callback verification status
- `docs/operations/voice/` — LiveKit voice deployment status and blockers
- `docs/auth/` — OpenFGA authorization rollout documentation

### Backend Service Documentation
- `services/backend/abdm/README.md` — ABDM integration overview
- `services/backend/AUDIT_LOGGING_IMPLEMENTATION.md` — Backend audit logging (DPDP compliant)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- **Agent Adapters** (`appointments/agent_adapter.go`, `patients/agent_adapter.go`, `jobs/agent_adapter.go`): Provide voice-friendly operations for AI agents. These are active interfaces between agent and domain services.
- **Observability Package** (`observability/agent/`, `observability/auth/`): Structured logging and metrics for compliance auditing.
- **Safety & Circuit Breaker** (`safety.go`, `circuit_breaker.go`): Core agent infrastructure for P0 detection and resilience.

### Established Patterns
- **Encore.go Service Architecture**: Each domain (appointments, patients, billing, etc.) is an Encore service with defined APIs, migrations, and tests.
- **CGO-Conditional Compilation**: Audio encoding uses build tags (`//go:build cgo`) to switch between CGO-enabled and stub implementations.
- **Feature Flag System** (`feature_flags.go`): Runtime toggles for gradual rollout of agent capabilities.
- **Audit Logging**: All domain services implement DPDP-compliant audit logging via `auditlog` package.

### Integration Points
- **Agent → Domain Services**: Through agent adapters in each service package
- **Voice Gateway → LiveKit**: Through `livekit_agent.go`, `voice_gateway.go`, `voice_session.go`
- **ABDM → Patient Services**: Through `abdm/` service with callback handlers
- **Auth → All Services**: Through middleware in `auth/middleware.go` and `rbac/middleware.go`

</code_context>

<specifics>
## Specific Ideas

### Cleanup Targets (from Phase 37 Audit)

**High-signal review areas:**
1. `services/backend/agent/audio/encoder.go` — Stub implementations and silent-drop fallbacks
2. `services/backend/agent/audio_publish_stub.go` — CGO-disabled fallback that drops audio
3. `services/backend/patients/agent_adapter.go:GetPatientHistory()` — Returns empty slice with placeholder comment
4. `services/backend/billing/` — Check for stub invoice/claim implementations
5. `services/backend/reports/` — Check for stub scheduled-report implementations

**Verification commands (from VERIFICATION-MATRIX.md):**
```bash
cd services/backend && go test ./...
rg -n "compat|stub|placeholder|LiveKit|ABDM|OpenFGA" services/backend services/backend/agent
rg -n "ABDM|LiveKit|OpenFGA" docs/operations docs/security docs/auth
```

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

### Reviewed but Not Folded
- Feature flag scaffolding cleanup — Requires deeper analysis of which flags are permanent vs. still in use. Defer to Phase 42 or dedicated auth/agent hardening phase.

</deferred>

---

*Phase: 41-backend-agent-cleanup*
*Context gathered: 2026-03-30*
