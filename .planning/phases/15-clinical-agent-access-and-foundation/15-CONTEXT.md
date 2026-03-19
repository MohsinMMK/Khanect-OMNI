# Phase 15: Clinical Agent Access and Foundation - Context

**Gathered:** 2026-03-19
**Status:** Ready for planning

<domain>
## Phase Boundary

Deliver the first concrete clinical-agent phase from the Phase 15+ backlog. This phase establishes clinical-agent access and foundation across the orchestrator, role gating, provider web workflows, and patient self-read clinical surfaces. Billing, compliance, Exotel, and new voice transport work remain outside this phase.

</domain>

<decisions>
## Implementation Decisions

### Clinical action scope
- Phase 15 v1 includes broad clinical actions for provider, nurse, and admin rather than a read-only clinical foundation.
- The mutation set in scope is notes, vitals, and care-plan actions.
- Prescribing, orders, and other provider-only medical authority workflows remain out of scope.
- Patient clinical access remains READ only and is limited to their own records and record-derived summaries.
- Patient READ access may include plain-language summaries of the patient's own records and labs, but not decision-support or recommendation behavior.

### Role shaping
- Provider gets a richer clinical toolset than nurse.
- Provider and nurse both get notes, vitals, and care-plan workflows.
- Provider gets richer reference and safety tools plus final review authority.
- Nurse remains clinically active but focused on care execution rather than provider-level decision support.
- The authority for role access is `AGENT-ARCHITECTURE.md` plus `.planning/REQUIREMENTS.md`, even where current code still reflects the older matrix.

### Provider workflow surface
- Phase 15 should ship both embedded clinical actions and a secondary copilot surface.
- Existing provider patient and worklist flows are the primary entry point.
- The secondary copilot surface should be a right sidebar panel, not a separate route or temporary sheet.
- The sidebar panel opens on demand and preloads the current patient or worklist context.
- The goal is to extend the current provider workspace rather than replace it with a new AI-only destination.

### Claude's Discretion
- Exact patient mobile clinical presentation inside the existing records surface, so long as it preserves READ-only boundaries.
- Exact empty, loading, and error states for provider and patient clinical surfaces.
- Exact panel layout, spacing, and interaction details for the right sidebar provider copilot.
- The concrete split between reusable backend types, service adapters, and orchestration helpers, provided the orchestrator remains the sole agent entry point.

</decisions>

<specifics>
## Specific Ideas

- This phase is the clinical-first slice of the broader Phase 15+ backlog.
- Broad full-stack scope was explicitly preferred over backend-only planning.
- The clinical copilot should feel attached to the existing provider workflow, not like a disconnected experiment.
- Patient-facing clinical access should feel explanatory and safe, not diagnostic or advisory.

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `services/backend/agent/tools.go`: Existing tool catalog and category filtering already provide a seam for role-aware clinical tool exposure.
- `services/backend/agent/feature_flags.go`: Existing feature-flag logic is the current enforcement seam for agent access and should evolve instead of being bypassed.
- `apps/web/src/app/(provider)/provider/...`: Existing provider workspace and patient/worklist routes can host embedded clinical actions.
- `apps/mobile-patient/src/app/(tabs)/records.tsx`: Existing patient records screen is the natural base for patient clinical READ access.
- `apps/web/src/lib/compliance/consent/consent-manager.ts`: Existing consent utilities can support patient clinical-access consent and audit requirements.

### Established Patterns
- The orchestrator in `services/backend/agent/` remains the only entry point; sub-agents must not call each other directly.
- Role-to-agent access is already documented as a target-vs-current matrix in `.planning/REQUIREMENTS.md`.
- The web app already favors extending existing personas and route shells over introducing isolated standalone tools without navigation context.
- Patient mobile already has a records-first surface, which supports reusing an existing self-service pattern instead of inventing a new clinical destination.

### Integration Points
- Backend integration starts in `services/backend/agent/query.go`, `services/backend/agent/tools.go`, and the adapter layer around patients/appointments plus any new clinical helpers.
- Provider web integration attaches to existing provider patient/worklist screens with an on-demand right sidebar copilot.
- Patient mobile integration attaches to the existing records tab with READ-only summaries layered on the current record experience.

</code_context>

<deferred>
## Deferred Ideas

- Billing-agent rollout and billing UI expansion belong to later concrete phases after this clinical slice.
- Compliance-agent rollout and admin/provider compliance surfaces belong to later concrete phases after this clinical slice.
- Proactive AI prompts, always-visible copilot panels, prescribing, and order-entry workflows are out of scope for this phase.

</deferred>

---

*Phase: 15-clinical-agent-access-and-foundation*
*Context gathered: 2026-03-19*
