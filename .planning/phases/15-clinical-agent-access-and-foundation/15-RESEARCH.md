# Phase 15: Clinical Agent Access and Foundation - Research

**Researched:** 2026-03-19
**Domain:** Clinical agent access, role gating, provider web workflows, patient self-read clinical surfaces
**Confidence:** HIGH

## User Constraints

### Phase Boundary
Deliver the first concrete clinical-agent phase from the Phase 15+ backlog. This phase establishes clinical-agent access and foundation across the orchestrator, role gating, provider web workflows, and patient self-read clinical surfaces. Billing, compliance, Exotel, and new voice transport work remain outside this phase.

### Locked Decisions
- Phase 15 v1 includes broad clinical actions for provider, nurse, and admin rather than a read-only clinical foundation.
- The mutation set in scope is notes, vitals, and care-plan actions.
- Prescribing, orders, and other provider-only medical authority workflows remain out of scope.
- Patient clinical access remains READ only and is limited to their own records and record-derived summaries.
- Patient READ access may include plain-language summaries of the patient's own records and labs, but not decision-support or recommendation behavior.

- Provider gets a richer clinical toolset than nurse.
- Provider and nurse both get notes, vitals, and care-plan workflows.
- Provider gets richer reference and safety tools plus final review authority.
- Nurse remains clinically active but focused on care execution rather than provider-level decision support.
- The authority for role access is `AGENT-ARCHITECTURE.md` plus `.planning/REQUIREMENTS.md`, even where current code still reflects the older matrix.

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

### Specific Ideas
- This phase is the clinical-first slice of the broader Phase 15+ backlog.
- Broad full-stack scope was explicitly preferred over backend-only planning.
- The clinical copilot should feel attached to the existing provider workflow, not like a disconnected experiment.
- Patient-facing clinical access should feel explanatory and safe, not diagnostic or advisory.

### Deferred Ideas (OUT OF SCOPE)
- Billing-agent rollout and billing UI expansion belong to later concrete phases after this clinical slice.
- Compliance-agent rollout and admin/provider compliance surfaces belong to later concrete phases after this clinical slice.
- Proactive AI prompts, always-visible copilot panels, prescribing, and order-entry workflows are out of scope for this phase.

## Summary

Current repo state is stronger than the phase name suggests: the backend already has a clinical agent type, clinical tools in the catalog, and a `clinical_copilot` runtime route. The missing work is not "build an AI system from scratch"; it is to align the clinical slice across policy, tool exposure, and product surfaces. Right now the clinical route still falls back to deterministic compatibility text when the runtime is not wired, and the backend agent gate only checks feature flags, not OpenFGA.

Plan Phase 15 as a three-part slice. First, tighten clinical access and role splits in the orchestrator and tool catalog so provider, nurse, admin, and patient READ behave intentionally and are testable. Second, attach the provider copilot to the existing provider dashboard and patient/worklist flows through the current right-sidebar seam instead of introducing a new route. Third, replace the patient mobile offline-only records experience with a safe backend-backed read surface that returns explanatory summaries, not decision support.

**Primary recommendation:** plan the phase around one authority chain: orchestrator gate -> tool catalog -> patient-scoped data fetch -> UI surface. Do not let the provider sidebar, mobile records tab, or consent logic invent their own access policy.

<phase_requirements>
## Phase Requirements

Synthesized from the clinical rows in `.planning/REQUIREMENTS.md` and the Phase 15+ backlog.

| ID | Description | Research Support |
|----|-------------|------------------|
| CLIN-01 | Clinical agent access must work for provider, nurse, admin, and patient READ with the right role split. | `services/backend/agent/feature_flags.go`, `services/backend/agent/tools.go`, `services/backend/agent/query.go`, `AGENT-ARCHITECTURE.md` |
| CLIN-02 | Clinical mutations are limited to notes, vitals, and care-plan actions; prescribing and orders stay out of scope. | `15-CONTEXT.md`, `services/backend/agent/tools.go`, provider UI affordances |
| CLIN-03 | Provider clinical workflows must attach to existing provider patient/worklist flows and expose an on-demand right-sidebar copilot. | `apps/web/src/app/(provider)/provider/page.tsx`, `apps/web/src/features/dashboard/components/ClinicalWorklistPanel.tsx`, `apps/web/src/features/provider/components/ProviderRightSidebar.tsx`, docs screen specs |
| CLIN-04 | Patient self-read clinical access must stay READ-only and be rendered as explanatory summaries inside the existing records surface. | `apps/mobile-patient/src/app/(tabs)/records.tsx`, `apps/mobile-patient/src/lib/api.ts`, `apps/mobile-patient/src/db/contentRepository.ts`, `apps/web/src/server/trpc/routers/mobile.ts` |
| CLIN-05 | Clinical access needs auditability and consent-aware behavior where the product policy requires it. | `apps/web/src/lib/compliance/consent/consent-manager.ts`, `apps/web/src/lib/auth/openfga.ts`, `apps/web/src/lib/mobile/patients/service.ts` |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Go | 1.24 | Agent orchestrator, clinical runtime, API handlers | Existing backend agent service and tests already use it |
| Encore.go | current repo target | Backend service runtime | Current backend execution model |
| Next.js | 16.2.0 | Provider web app and server routes | Existing web workspace |
| React | 19.2.4 | Provider UI components | Existing UI runtime |
| Expo | 55 | Patient mobile app | Existing mobile runtime |
| React Native | 0.83.2 | Patient mobile UI | Existing mobile runtime |
| tRPC | 11.12.0 | Typed backend-to-web/mobile contracts | Existing transport layer for mobile and web |
| Zod | 4.3.6 | Runtime schema validation | Existing boundary validation approach |
| Supabase/PostgreSQL | current repo stack | Patient data access and policy-backed reads | Existing data source and auth integration |
| OpenFGA | current repo model | Relationship-based authorization | Existing policy layer for patient access |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| Vitest | 4.0.18 | Unit and component tests | Web and mobile service/test files |
| React Testing Library | 16.0.0 | UI behavior assertions | Provider sidebar and patient summary surfaces |
| Playwright | 1.58.2 | E2E checks for provider and patient journeys | When validating workflow attachment and route behavior |
| AsyncStorage | current repo stack | Offline cache for mobile content | Only as cache/fallback, not the source of truth for clinical summaries |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Layered feature flag + role-capability + OpenFGA gating | Per-screen boolean checks | Faster to code, but brittle and hard to audit |
| Backend-backed clinical summary contract | Local-only mobile records cache | Simpler offline UX, but it cannot satisfy safe self-read clinical access |
| Attached provider sidebar | New dedicated clinical route or sheet | Easier to isolate, but it fragments clinical context and conflicts with the phase decision |
| Tool-catalog-driven clinical actions | Direct agent calls from UI components | Faster to prototype, but it bypasses the orchestrator and loses policy control |

**Installation:**
No new packages are required to plan this phase. Reuse the existing workspace dependencies.

## Architecture Patterns

### Recommended Project Structure
```
services/backend/agent/
+-- feature_flags.go        # coarse clinical enablement and access levels
+-- query.go                # clinical_copilot routing and dispatch gate
+-- tools.go                # role-aware clinical tool catalog
+-- genkit.go               # clinical runtime prompt/model routing
+-- prompts/                # versioned prompts as the runtime matures

apps/web/src/server/trpc/routers/
+-- mobile.ts               # patient/provider mobile-facing read and mutation surface

apps/web/src/lib/
+-- auth/openfga.ts         # patient read and role-context authorization
+-- compliance/consent/     # consent/audit helpers
+-- mobile/patients/        # patient read service layer

apps/web/src/features/provider/
+-- components/ProviderRightSidebar.tsx
+-- ...                     # provider clinical attachment points

apps/mobile-patient/src/app/(tabs)/
+-- records.tsx             # patient self-read entry point
```

### Pattern 1: Orchestrator-first clinical dispatch
**What:** All clinical requests enter through the existing agent orchestrator, which chooses `clinical_copilot`, checks feature flags, and then executes the runtime or deterministic fallback.
**When to use:** Any provider, nurse, admin, or patient-facing AI action.
**Example:**
```go
// Source: services/backend/agent/feature_flags.go
func (f *FeatureFlags) AgentAccessLevel(agentType string, role CompatRole) AgentAccessLevel {
	switch agentType {
	case "clinical":
		if !f.ClinicalEnabled {
			return AgentAccessNone
		}
		switch role {
		case CompatRolePatient:
			return AgentAccessRead
		case CompatRoleProvider, CompatRoleNurse, CompatRoleAdmin:
			return AgentAccessFull
		default:
			return AgentAccessNone
		}
	default:
		return AgentAccessNone
	}
}
```

### Pattern 2: Patient-scoped read authorization
**What:** Patient reads must carry self/assigned-provider context into `authorizeAccess`, then return only the data shape that the caller is allowed to see.
**When to use:** Any mobile or web read path that can expose PHI or clinical content.
**Example:**
```ts
// Source: apps/web/src/lib/mobile/patients/service.ts
const readDecision = await authorizeAccess({
  action: 'patient.read',
  userId,
  tenantId,
  role,
  patientId,
  isPatientSelf: selfPatientId === patientId,
  isAssignedProvider: assignedProvider,
})
```

### Pattern 3: Attached provider copilot surface
**What:** Keep the provider clinical assistant in the existing provider workspace and open it on demand as a right sidebar that inherits current patient/worklist context.
**When to use:** When the copilot should assist, not replace, the provider dashboard.
**Example:**
```tsx
// Source: apps/web/src/app/(provider)/provider/page.tsx
<ClinicalWorklistPanel patientProfileBasePath="/provider/patients" />
```

### Anti-Patterns to Avoid
- **Separate AI destination:** do not create a new route for the main clinical copilot when the phase decision is to attach it to the provider workspace.
- **Policy in the view:** do not hide or show clinical actions with only component-level booleans.
- **Prescribing creep:** do not let notes/vitals/care-plan work expand into prescribing or order-entry.
- **Offline-only patient clinical data:** do not treat `AsyncStorage` records as the source of truth for safe self-read clinical content.
- **Sub-agent chaining:** do not let sub-agents call each other directly; keep the orchestrator as the only entry point.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Access control | Ad hoc role checks in UI components | `feature_flags.go`, `authorizeAccess`, role capabilities, OpenFGA | One source of truth is easier to audit and test |
| Provider context persistence | New navigation shell for the copilot | Existing `/provider` worklist and right-sidebar seam | Keeps the copilot attached to real clinical work |
| Patient clinical summaries | A client-only summary generator in mobile | A backend read contract in the web/mobile service layer | Safe summaries need server-side policy and audit |
| Consent/audit logging | A custom in-memory log buffer | `consent-manager.ts` + consent audit table | Audit must survive restarts and policy reviews |
| Tool exposure | Hard-coded button lists per screen | `services/backend/agent/tools.go` catalog + role filters | Tool metadata already encodes read-only vs mutating behavior |

**Key insight:** Phase 15 succeeds when it reuses the existing orchestration, auth, and surface seams. The risky part is not making the first clinical response appear; it is making sure the same access rules are enforced everywhere the response can travel.

## Common Pitfalls

### Pitfall 1: Feature flag success without policy success
**What goes wrong:** `AGENT_CLINICAL_ENABLED=true` makes the agent available, but the tool catalog or patient read policy still leaks more than the role should see.
**Why it happens:** The repo already has three layers of gating, and it is easy to wire only the first one.
**How to avoid:** Test feature flags, tool visibility, and patient-scoped reads independently.
**Warning signs:** Provider can query but tool lists are wrong, or patient reads work without self/assigned-provider context.

### Pitfall 2: Patient self-read turns into decision support
**What goes wrong:** The mobile records surface starts presenting diagnosis or recommendation language.
**Why it happens:** The patient phase is read-only, but the same clinical data can be tempting to summarize too aggressively.
**How to avoid:** Whitelist plain-language summary fields and forbid recommendation verbs in the patient-facing contract.
**Warning signs:** Phrases like "you should" or "likely diagnosis" appear in patient output.

### Pitfall 3: Provider sidebar stays schedule-first
**What goes wrong:** The sidebar still behaves like a calendar widget and the clinical copilot feels bolted on.
**Why it happens:** `ProviderRightSidebar.tsx` already exists as a schedule surface, and the design docs still describe it that way.
**How to avoid:** Reframe the sidebar around patient/worklist context and update the screen specs alongside the UI.
**Warning signs:** Clinical actions live in a separate route or require extra navigation to reach.

### Pitfall 4: Consent is treated as a blocker instead of an audit trail
**What goes wrong:** A consent utility failure stops safe clinical reads entirely, or audit logging is skipped because it is "non-critical".
**Why it happens:** The current consent manager logs errors but does not yet participate in patient clinical reads.
**How to avoid:** Decide explicitly whether consent is a hard gate or an audited policy step, then test that decision.
**Warning signs:** Access control depends on console output, or patient reads happen with no traceability.

### Pitfall 5: Mobile test harness assumptions are wrong
**What goes wrong:** A new records-screen test is added but never runs because the mobile Vitest config only includes `src/**/*.test.ts` and uses a node environment.
**Why it happens:** The mobile app currently has no React component test harness in the scanned files.
**How to avoid:** Either keep the first validation at service level or widen the mobile test config deliberately.
**Warning signs:** Test files exist but the runner never discovers them.

## Code Examples

Verified patterns from local repo sources:

### Clinical access level
```go
// Source: services/backend/agent/feature_flags.go
switch role {
case CompatRolePatient:
	return AgentAccessRead
case CompatRoleProvider, CompatRoleNurse, CompatRoleAdmin:
	return AgentAccessFull
default:
	return AgentAccessNone
}
```

### Patient read authorization context
```ts
// Source: apps/web/src/lib/mobile/patients/service.ts
const readDecision = await authorizeAccess({
  action: 'patient.read',
  userId,
  tenantId,
  role,
  patientId,
  isPatientSelf: selfPatientId === patientId,
  isAssignedProvider: assignedProvider,
})
```

### Provider workspace attachment
```tsx
// Source: apps/web/src/app/(provider)/provider/page.tsx
<ClinicalWorklistPanel patientProfileBasePath="/provider/patients" />
```

### Patient-safe tool split
```ts
// Source: services/backend/agent/tools.go
{
  Name: "record_care_note",
  Description: "Record a non-prescribing clinical care note",
  AgentType: "clinical",
  AllowedRoles: []CompatRole{CompatRoleNurse, CompatRoleProvider, CompatRoleAdmin},
  ReadOnly: false,
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Deterministic compatibility text for `clinical_copilot` | Genkit clinical runtime route with a clinical system prompt | Already in code, but runtime wiring is still incomplete | Phase 15 should finish the wiring instead of introducing a new agent entry point |
| Schedule-only provider right sidebar | On-demand clinical copilot attached to the provider workspace | Phase 15 decision | Keeps the copilot in the clinical workflow |
| Offline-only patient records list | Backend-backed read-only clinical summary surface | Phase 15 decision | Lets patient self-read be safe, auditable, and current |
| Single-layer gating | Feature flag + role capability + OpenFGA alignment | Already partially implemented | Reduces accidental overexposure of clinical actions |

**Deprecated/outdated:**
- A provider copilot that lives as a separate route or permanent panel.
- Any patient-facing clinical flow that depends only on `AsyncStorage` records.
- Any clinical action path that bypasses the orchestrator or invents direct sub-agent communication.

## Open Questions

1. **Should patient clinical read be a new action or reuse `patient.read`?**
   - What we know: `openfga.ts` currently has `patient.read` and `patient.edit_clinical`, but no dedicated `patient.read_clinical`.
   - What's unclear: whether a separate action is needed to keep summaries distinct from profile reads.
   - Recommendation: decide this before implementation, because it affects policy, tests, and API naming.

2. **Should clinical agent dispatch also consult OpenFGA?**
   - What we know: `services/backend/agent/query.go` gates restricted agents with feature flags, while the web app uses OpenFGA for patient reads.
   - What's unclear: whether Phase 15 should add agent-specific OpenFGA relations in Go or keep gating at feature-flag/tool level for now.
   - Recommendation: plan the policy boundary explicitly and do not leave it implicit.

3. **What is the canonical patient-safe summary shape?**
   - What we know: the phase allows plain-language summaries of the patient's own records and labs, but not decision support.
   - What's unclear: whether the surface should include meds, appointments, tasks, or only narrative summaries.
   - Recommendation: define a minimal schema with a strict allow-list of fields.

4. **Is consent a hard requirement for patient clinical summaries?**
   - What we know: consent utilities and audit logging already exist, but they are not wired into patient clinical reads.
   - What's unclear: whether the product policy requires active consent or only auditability for self-read access.
   - Recommendation: decide now, because it changes the service contract and test plan.

5. **Should the provider copilot land on `/provider` only or also on patient detail pages?**
   - What we know: the provider dashboard and patient detail screens already exist, and the phase wants the copilot attached to existing provider patient/worklist flows.
   - What's unclear: the exact host screens for the sidebar.
   - Recommendation: scope the phase to the existing provider dashboard plus patient detail entry points that already share the provider persona.

## Validation Architecture

### Test Framework
| Layer | Framework | Config file | Quick run command |
|------|-----------|-------------|-------------------|
| Backend agent access | Go `testing` | `services/backend` stdlib tests | `cd services/backend && go test ./agent/... -run 'Test(IsAgentEnabled_Clinical|AgentAccessLevel|ToolCatalogFiltersByRole|QueryAgentBlocksUnauthorizedRestrictedAgent)' -count=1` |
| Web provider + auth | Vitest + React Testing Library | `apps/web/vitest.config.ts` | `pnpm --filter @khanect/web exec vitest run src/lib/auth/openfga.test.ts src/lib/mobile/openfga-caller-context.test.ts src/features/dashboard/components/ClinicalWorklistPanel.test.tsx src/app/(provider)/provider/page.test.tsx` |
| Mobile patient summary | Vitest (node) | `apps/mobile-patient/vitest.config.ts` | After the summary service is added, run a focused service-level test file; update the config if React component tests are needed |
| E2E smoke | Playwright | `apps/web/playwright.config.ts` | Use once the provider sidebar is interactive and the patient summary flow exists |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| CLIN-01 | Clinical access enabled for provider/nurse/admin and read-only for patient | unit | `cd services/backend && go test ./agent/... -run 'TestIsAgentEnabled_Clinical|TestAgentAccessLevel' -count=1` | ? |
| CLIN-02 | Notes, vitals, and care-plan tooling is exposed; prescribing/orders stay blocked | unit | `cd services/backend && go test ./agent/... -run 'TestToolCatalogFiltersByRole' -count=1` | ? partial coverage; no order-entry feature yet |
| CLIN-03 | Provider dashboard keeps the clinical worklist and can open an attached copilot sidebar | component | `pnpm --filter @khanect/web exec vitest run src/features/dashboard/components/ClinicalWorklistPanel.test.tsx src/app/(provider)/provider/page.test.tsx` | ? current worklist coverage; ? no clinical-sidebar test yet |
| CLIN-04 | Patient self-read summary is read-only and policy-aware | service/unit | `pnpm --filter @khanect/web exec vitest run src/lib/auth/openfga.test.ts src/lib/mobile/openfga-caller-context.test.ts` | ? policy-context coverage; ? no patient-summary test yet |
| CLIN-05 | Consent/audit behavior is non-blocking and traceable | unit | `pnpm --filter @khanect/web exec vitest run src/lib/compliance/consent/consent-manager.test.ts` | ? no consent tests found |
| CLIN-06 | Mobile records UI renders the clinical summary and preserves read-only boundaries | mobile service/component | `pnpm --filter @khanect/mobile-patient exec vitest run` after adding the test file or config update | ? no mobile clinical test file found |

### Sampling Rate
- Per task commit: run the focused backend or web command that covers the files touched.
- Per wave merge: run the backend and web quick commands together, plus any mobile tests added in that wave.
- Phase gate: run the repo-wide verification baseline from `AGENTS.md` before `/gsd:verify-work`.

### Wave 0 Gaps
- `apps/web/src/lib/compliance/consent/consent-manager.test.ts` - needed to lock down non-blocking audit and verification behavior.
- `apps/web/src/features/provider/components/ProviderRightSidebar` clinical test coverage - needed after the sidebar is repurposed from schedule to copilot.
- `apps/mobile-patient` clinical summary test file - needed once the mobile summary contract exists.
- `apps/mobile-patient/vitest.config.ts` - currently node-only and `src/**/*.test.ts`; update if the phase needs React component tests for `records.tsx`.

## Sources

### Primary (HIGH confidence)
- `AGENT-ARCHITECTURE.md` - clinical role intent, access model, tool and orchestrator expectations.
- `.planning/phases/15-clinical-agent-access-and-foundation/15-CONTEXT.md` - locked phase scope and out-of-scope items.
- `.planning/REQUIREMENTS.md` - role-to-agent access matrix and Phase 15+ backlog.
- `.planning/STATE.md` - milestone position and current implementation status.
- `services/backend/agent/feature_flags.go` - clinical access levels and feature flags.
- `services/backend/agent/query.go` - `clinical_copilot` routing and deterministic fallback.
- `services/backend/agent/tools.go` - clinical tool catalog and role filtering.
- `services/backend/agent/genkit.go` - clinical runtime route and system prompt.
- `config/openfga/authorization-model.fga` - current policy model and missing clinical agent relations.
- `apps/web/src/lib/auth/openfga.ts` - patient read and patient clinical edit authorization path.
- `apps/web/src/lib/mobile/patients/service.ts` - patient read service and self/assigned-provider context.
- `apps/web/src/lib/compliance/consent/consent-manager.ts` - consent request, verification, and audit logging.
- `apps/web/src/app/(provider)/provider/page.tsx` - provider dashboard entry point.
- `apps/web/src/features/dashboard/components/ClinicalWorklistPanel.tsx` - provider master-detail worklist seam.
- `apps/web/src/features/provider/components/ProviderRightSidebar.tsx` - current right-sidebar seam to repurpose.
- `apps/mobile-patient/src/app/(tabs)/records.tsx` - patient records tab entry point.
- `apps/mobile-patient/src/lib/api.ts` - current offline records fetch path.
- `apps/mobile-patient/src/db/contentRepository.ts` - current offline records data source.
- `apps/web/src/server/trpc/routers/mobile.ts` - mobile-facing patient read and role procedures.
- `docs/reference/screen-specs/provider/dashboard.md` and `docs/reference/screen-specs/provider/README.md` - current provider sidebar/docs mismatch.
- `services/backend/agent/feature_flags_test.go`, `services/backend/agent/tools_test.go`, `services/backend/agent/query_api_test.go`, `apps/web/src/lib/auth/openfga.test.ts`, `apps/web/src/lib/mobile/openfga-caller-context.test.ts`, `apps/web/src/features/dashboard/components/ClinicalWorklistPanel.test.tsx`, `apps/web/src/app/(provider)/provider/page.test.tsx` - existing validation seams.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - repo docs and current code agree on the versions and runtime stack.
- Architecture: HIGH - the orchestrator, provider sidebar, patient mobile, and OpenFGA seams are all present in the repo.
- Pitfalls: HIGH - backed by concrete mismatches between docs, code, and current tests.

**Research date:** 2026-03-19
**Valid until:** 2026-04-18

