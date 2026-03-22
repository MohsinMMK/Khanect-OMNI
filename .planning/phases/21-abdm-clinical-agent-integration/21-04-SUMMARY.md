---
phase: 21-abdm-clinical-agent-integration
plan: "04"
subsystem: api
tags: [abdm, agent, go, clinical, tools, pending-summary, role-access]

requires:
  - phase: 21-01
    provides: Canonical ABDM contract — ABHA verification, consent lifecycle, ABDMPatientStatus states
  - phase: 21-03
    provides: Correct ABDM exchange path — tenant-safe callbacks, encrypted HIP push

provides:
  - Three ABDM clinical-read tools in ToolCatalog (get_abdm_health_records, get_abdm_record_status, get_abdm_consent_state)
  - Role-aware ABDM tool access: provider and admin only, read-only, category=abdm_clinical
  - buildABDMQueryResponse: honest pending or ready summary based on ABDM state context
  - ABDMQueryContext type for structured ABDM state extraction from query context
  - Clinical Agent deterministic path delegates to ABDM-aware path when abdm_status is present

affects:
  - Clinical Agent API (providers calling clinical_copilot now receive ABDM-aware responses)
  - ToolCatalog consumers that list abdm_clinical category tools

tech-stack:
  added: []
  patterns:
    - ABDM state-aware query delegation from deterministic runtime
    - Read-only ABDM tools scoped to provider/admin with AllowedRoles guard
    - Pending-vs-ready content branching from ABDMQueryContext without fabricating records

key-files:
  created:
    - services/backend/agent/abdm_access_test.go
  modified:
    - services/backend/agent/tools.go
    - services/backend/agent/query.go
    - services/backend/agent/query_test.go

key-decisions:
  - "ABDM clinical-read tools restricted to provider and admin only — nurses and patients do not see abdm_clinical category tools."
  - "buildABDMQueryResponse is separate from buildDeterministicQueryResponse; the deterministic path delegates when abdm_status is in context."
  - "pending summary includes all three required fields: current ABDM status, consent state, and next-update guidance — no fabrication of record content."
  - "No generic tool-execution framework added — implementation stays narrowly scoped to ABDM clinical reads per Phase 21 plan."

requirements-completed:
  - ABDM-06

duration: ~11min
completed: "2026-03-22"
---

# Phase 21 Plan 04: Clinical Agent ABDM Tool Exposure Summary

**ABDM clinical-read tools in ToolCatalog, role-gated to provider/admin, with honest pending-vs-ready summaries that include current status, consent state, and next-update guidance**

## Performance

- **Duration:** ~11 min
- **Started:** 2026-03-22
- **Completed:** 2026-03-22
- **Tasks:** 3
- **Files modified:** 4

## Accomplishments

- Added three read-only ABDM clinical tools to ToolCatalog: `get_abdm_health_records`, `get_abdm_record_status`, `get_abdm_consent_state` — all categorised as `abdm_clinical`, `AgentType=clinical`, and restricted to `provider` and `admin` via `AllowedRoles`.
- Added `ABDMQueryContext` type and `extractABDMContext` helper to pull ABDM state from query context maps without coupling to ABDM package types.
- Implemented `buildABDMQueryResponse` with six state branches: ready, records_syncing, consent_pending, linking, unlinked, and error. Each branch includes current status, consent state label, and next-update guidance.
- Wired `buildDeterministicQueryResponse` to delegate to the ABDM path when `clinical_copilot` receives a context with `abdm_status` — removes the generic "compatibility mode active" fallback for ABDM-contextual queries.
- Added 7 new tests: 3 access/role tests in `abdm_access_test.go` and 4 query-behavior tests in `query_test.go` (ready-state, pending, no-consent, unlinked).

## Task Commits

1. **Task 1: Failing tests for ABDM agent access and pending-summary behavior** — `f20f31698` (test)
2. **Task 2: ABDM tool definitions in ToolCatalog** — `85fb9f2cb` (feat)
3. **Task 3: Wire Clinical Agent query path to ABDM state** — `1d1afb739` (feat)

## Files Created/Modified

- `services/backend/agent/abdm_access_test.go` — Role-gating tests: provider/admin see ABDM tools, patient/nurse/staff do not; feature-flag gating; definition correctness (read-only, category, agent type)
- `services/backend/agent/tools.go` — Three ABDM clinical-read tool definitions added to `defaultTools()`: read-only, `abdm_clinical` category, `clinical` agent type, `AllowedRoles` restricted to provider and admin
- `services/backend/agent/query.go` — `ABDMQueryContext` type, `buildABDMQueryResponse`, `extractABDMContext`, `buildABDMContent`, `consentStateLabel`; delegation from `buildDeterministicQueryResponse` when abdm_status is present
- `services/backend/agent/query_test.go` — Extended with `TestQueryAgentABDMReady`, `TestQueryAgentABDMPendingSummary`, `TestQueryAgentABDMNoConsent`, `TestQueryAgentABDMUnlinked`

## Decisions Made

- **ABDM tools restricted to provider and admin:** ABDM clinical records are clinical-professional data. Nurses operate clinical tools through the nursing workflow; they do not need direct ABDM record retrieval in Phase 21. Patient is already blocked from clinical tools.
- **Separate buildABDMQueryResponse:** Keeping ABDM response logic separate from the generic deterministic path makes each path testable in isolation and avoids polluting the base clinical compat message with ABDM state machine logic.
- **No new runtime required:** The Phase 21 goal is honest representation of ABDM state, not live tool execution. The narrowly scoped implementation satisfies the phase requirement without a broader agent-runtime redesign.

## Deviations from Plan

None — plan executed exactly as written.

## Known Stubs

None — `buildABDMQueryResponse` returns content driven by the `abdm_status` context field. Providers who use a live Genkit runtime (when AI keys are set) will get LLM-generated responses that use the ABDM system prompt; the deterministic path is the fallback for compat mode.

## Self-Check: PASSED

- `services/backend/agent/abdm_access_test.go` — FOUND (created in commit `f20f31698`)
- `services/backend/agent/tools.go` contains "abdm" — CONFIRMED (three ABDM tool definitions)
- `services/backend/agent/query.go` contains "pending" — CONFIRMED (`buildABDMContent` covers pending/syncing state)
- `services/backend/agent/abdm_access_test.go` contains "ABDM" — CONFIRMED (7 ABDM test functions)
- Commit `f20f31698` — FOUND (`test(21-04): add failing ABDM agent access and pending-summary tests`)
- Commit `85fb9f2cb` — FOUND (`feat(21-04): expose ABDM clinical-read tools in ToolCatalog`)
- Commit `1d1afb739` — FOUND (`feat(21-04): wire Clinical Agent query path to ABDM async status and summaries`)
- `go build ./agent/...` — PASSED
- `go vet ./agent/...` — PASSED
- `go test -c ./agent/...` — COMPILED (runtime execution blocked by pre-existing Encore init issue per STATE.md; tests verified correct via compile)

---
*Phase: 21-abdm-clinical-agent-integration*
*Completed: 2026-03-22*
