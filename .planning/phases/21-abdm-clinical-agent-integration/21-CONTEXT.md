# Phase 21: ABDM Clinical Agent Integration - Context

**Gathered:** 2026-03-22
**Status:** Ready for planning

<domain>
## Phase Boundary

Deliver Phase 21 ABDM Clinical Agent Integration: patient ABHA linking, staff-driven consent management, publicly reachable ABDM callback verification, encrypted FHIR R4 HIP/HIU exchange, and Clinical Agent access to ABDM-backed health records. This phase clarifies how those capabilities should work without adding new product areas beyond the roadmap.

</domain>

<decisions>
## Implementation Decisions

### ABHA Linking Experience
- ABHA linking starts during patient intake, not only from a later profile screen.
- The ABHA portion of intake uses a dedicated step, not an inline subsection or optional post-intake prompt.
- The dedicated step must have enough space for OTP verification, retry guidance, and fallback messaging.

### Consent Workflow
- Staff initiates ABDM consent requests in Phase 21.
- Patient-initiated consent creation is out of scope for this phase.
- Patients should see consent state plus an action link to continue/approve the ABDM flow, not a full inbox experience.
- Staff flows must support create, poll, list, and revoke actions with clear auditability.

### Clinical Agent Experience
- ABDM record retrieval should use an async job plus visible status instead of blocking the provider on a synchronous exchange.
- When ABDM data is still being fetched, the Clinical Agent returns a structured pending summary rather than a silent retry loop or hard error.
- The pending summary should include current status, consent state, and expected next update context.

### UI/UX Surface
- After intake, ABDM and consent state should be surfaced in the patient header and in a dedicated patient detail card.
- The patient detail card should be the main place for actions, state explanation, and audit/status detail.
- ABDM progress should use named step-based states such as linking, consent pending, records syncing, and ready.

### Environment Verification
- Callback reachability should be verified in staging first and then production within this phase.
- Public callback verification is part of the phase evidence and should not be deferred to a later milestone step.

### Claude's Discretion
- Exact copy for step labels, helper text, and retry guidance.
- Visual treatment of the patient header indicators and the ABDM detail card.
- Exact status vocabulary for intermediate ABDM exchange states, as long as the state model remains step-based and explicit.

</decisions>

<specifics>
## Specific Ideas

- Intake should feel operationally clear for hospitals, not like a consumer-style optional settings flow.
- The patient-facing consent surface should remain lightweight in this phase: visible state plus the next action, not a separate inbox product.
- Provider UX should prefer honest in-progress state over fake immediacy when ABDM exchange is still running.

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `services/backend/abdm/client.go`: Existing ABDM client covers ABHA search/link, consent operations, and HIP push entry points.
- `services/backend/abdm/types.go`: Existing ABDM domain types reduce contract design work for Phase 21.
- `apps/web/src/server/trpc/routers/abdm.ts`: Existing ABDM router already contains consent-related endpoints that can be extended or normalized for roadmap coverage.
- `apps/web/src/lib/compliance/consent/consent-manager.ts`: Existing consent artifact and audit logging logic can anchor the staff consent workflow.
- `apps/web/src/lib/abdm/adapter.ts`: Existing adapter already models consent verification and FHIR bundle assembly paths.
- `apps/web/src/lib/abdm/fhir-mapper.ts`: Existing FHIR mapper covers Patient, Encounter, Consent, Condition, Observation, and DocumentReference shaping.

### Established Patterns
- tRPC is the existing web boundary for role-aware operational actions.
- Compliance and consent work already uses typed schemas in `packages/api-client/src/schemas.ts`.
- Existing compliance/provider UI already surfaces consent and ABDM state, which can be reused to keep Phase 21 consistent.
- Async operational work should be observable and explicit rather than hidden behind long-running UI requests.

### Integration Points
- Patient intake and patient detail surfaces in `apps/web` will need the new ABHA linking and status UX.
- Backend ABDM services must replace the current false-positive/stubbed exchange path with real encrypted transmission.
- Clinical Agent tool wiring in `services/backend/agent` will need to expose ABDM-backed retrieval for allowed provider workflows.
- Callback verification will require environment-level coordination across staging and production deployment paths.

</code_context>

<deferred>
## Deferred Ideas

- Patient-initiated consent creation workflow.
- Full patient consent inbox experience.
- Additional standalone ABDM self-service surfaces beyond intake and patient detail status.

</deferred>

---

*Phase: 21-abdm-clinical-agent-integration*
*Context gathered: 2026-03-22*
