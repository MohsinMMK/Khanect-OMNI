# Phase 41: Backend & Agent Cleanup - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-03-30
**Phase:** 41-backend-agent-cleanup
**Areas discussed:** Compatibility-mode code, Audio fallback stubs, Placeholder business logic

---

## Compatibility-Mode Agent Code

| Option | Description | Selected |
|--------|-------------|----------|
| Remove now | Delete DeterministicQueryRuntime and compat-mode surfaces | |
| Keep until LiveKit deployed | Preserve as fallback until Genkit voice pipeline proven | ✓ |
| Mark deprecated | Keep but add deprecation warnings | |

**Decision:** Keep (D-01 through D-03)
**Rationale:** LiveKit deployment is still blocked on infrastructure and secrets. The compatibility-mode runtime serves as the fallback path. Per Phase 37 audit: "Compatibility-mode agent code cannot be removed until the fully wired runtime proves equivalent coverage."

---

## Audio Encoding Stub/Fallback Layers

| Option | Description | Selected |
|--------|-------------|----------|
| Review for removal | CGO stubs may be removable since production requires CGO | ✓ |
| Keep indefinitely | Preserve fallback for non-CGO builds | |
| Add explicit error | Replace silent drop with loud failure | |

**Decision:** Review for cleanup (D-04)
**Rationale:** Production LiveKit deployment requires CGO. The stub implementations that silently drop audio (`audio_publish_stub.go`, encoder fallbacks) are candidates for removal or replacement with explicit errors.

---

## Placeholder Business Logic

| Option | Description | Selected |
|--------|-------------|----------|
| Mark explicit | Add TODO comments indicating intentional scaffolding | |
| Implement properly | Cross-service calls to populate patient history, etc. | |
| Evaluate per-service | Review billing, reports, patient adapters separately | ✓ |

**Decision:** Evaluate per-service (D-05, D-06)
**Rationale:** Some stubs may be intentional scaffolding for upcoming phases (billing, reports). Others may be oversights (patient adapter `GetPatientHistory`). Each needs individual review.

---

## Feature Flag Scaffolding

| Option | Description | Selected |
|--------|-------------|----------|
| Fold into Phase 41 | Analyze all feature flags for permanent status | |
| Defer to Phase 42 | Requires deeper analysis than current scope | ✓ |

**Decision:** Defer
**Rationale:** Feature flag analysis requires understanding which flags are still actively toggled vs. permanently enabled. This is better suited for Phase 42 final pass or a dedicated phase.

---

## Claude's Discretion

- Specific stub removal ordering within review candidates
- Documentation approach (TODO comments vs removal)
- Whether to add explicit error paths where stubs are removed

## Deferred Ideas

- Feature flag scaffolding cleanup — deferred to Phase 42
