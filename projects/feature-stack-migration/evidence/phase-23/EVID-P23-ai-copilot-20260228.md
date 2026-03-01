# Phase 23 Evidence: AI Copilot Integration (Admin + Provider)

**Phase:** 23 - Web Persona Parity: Admin And Provider  
**Subagent:** 03 - AI Copilot Integration  
**Date:** 2026-02-28  
**Status:** In Progress (integration design + readiness evidence; implementation/tests pending)

---

## Scope
Integrate AI copilot capabilities into admin and provider web surfaces for:
- Triage copilot
- Booking copilot
- Billing copilot
- Clinical copilot
- Compliance copilot

---

## Integration Points

### 1) Surface-to-Copilot Coverage

| Copilot | Persona | Primary Surfaces | UI Integration Point | API Integration Point | Current Status |
|---|---|---|---|---|---|
| Triage | Provider | `/(provider)/provider/patients`, `/(provider)/provider/schedule` | `CopilotPanel` + inline `SuggestionCard` + `ConfidenceBadge` in intake workflow | `POST /api/ai/triage` -> AI service `/v1/ai/triage/analyze` or `/v1/ai/triage/urgency` | Planned |
| Booking | Admin + Provider | `/(dashboard)/schedule`, `/(provider)/provider/schedule` | `CopilotButton` quick assistant + slot recommendation cards | `POST /api/ai/booking` -> AI service `/v1/ai/booking/intent`, `/v1/ai/booking/match`, `/v1/ai/booking/suggest` | Planned |
| Billing | Admin | `/(dashboard)/billing` | Inline coding/claim suggestions with confirmation prompts | `POST /api/ai/billing` -> AI copilot agent path (`/v1/ai/copilot/assist`) with billing task context | Planned |
| Clinical | Provider | `/(provider)/provider/patients` (+ clinical notes workflows) | Contextual assistant panel, drug-check suggestion cards, confidence badges | `POST /api/ai/clinical` -> AI service `/v1/ai/copilot/assist`, `/v1/ai/copilot/drug-check`, `/v1/ai/copilot/summarize` | Planned |
| Compliance | Admin + Provider | `/(dashboard)/documents`, `/(dashboard)/settings`, provider documentation flows | Compliance checklist panel + inline alert cards | `POST /api/ai/compliance` -> AI compliance agent + ABDM/consent audit context | Planned |

### 2) Planned Frontend Wiring Artifacts

| Layer | Planned Path | Purpose | Status |
|---|---|---|---|
| Components | `apps/web/src/components/ai/CopilotPanel.tsx` | Right-side chat/assist panel | Missing |
| Components | `apps/web/src/components/ai/CopilotButton.tsx` | Entry trigger (FAB or context action) | Missing |
| Components | `apps/web/src/components/ai/SuggestionCard.tsx` | Inline next-best actions | Missing |
| Components | `apps/web/src/components/ai/ConfidenceBadge.tsx` | Model confidence display | Missing |
| Hooks | `apps/web/src/hooks/useCopilot.ts` | Shared lifecycle/auth/tenant-aware orchestration | Missing |
| Hooks | `apps/web/src/hooks/useTriage.ts` | Triage-specific request state and thresholds | Missing |
| Hooks | `apps/web/src/hooks/useBookingAI.ts` | Booking-specific intent + slot matching | Missing |
| API | `apps/web/src/lib/api/ai.ts` | Typed AI client/BFF wrapper | Missing |
| Types | `apps/web/src/types/ai.ts` | Shared request/response contracts | Missing |

---

## Safety Controls

| Control | Enforcement Layer | Application in Phase 23 Copilot Flows |
|---|---|---|
| RBAC gate | Web route guard + API auth | Only authorized roles can access each copilot action (provider-only clinical/triage, admin billing controls). |
| Tenant isolation | JWT tenant claim + `X-Tenant-ID` + backend policy checks | Every AI request must remain tenant-scoped; cross-tenant context is blocked. |
| Consent-aware data access | Compliance/ABDM checks before PHI-sensitive prompts | Compliance and clinical copilots require valid consent context for sensitive records. |
| PHI/PII redaction | AI middleware safety filter + logging policy | Request/response logging masks identifiers; sensitive payloads are not written in plain logs. |
| Confidence thresholds | UI + hook logic | Low-confidence outputs are tagged and downgraded to suggestion-only mode. |
| Human confirmation gates | UI action layer | Mutating actions (booking commits, billing operations) require explicit user confirmation. |
| Safety disclaimer | Response rendering | Triage/clinical outputs always display non-diagnostic disclaimer. |
| Audit trail | Request ID + actor + timestamp | Copilot interactions are traceable for review and compliance investigations. |
| Rate limit protection | AI gateway + distributed limiter | 429 handling with backoff and user-visible retry guidance. |

---

## Fallback Behavior

| Failure Mode | Expected Behavior | User Experience |
|---|---|---|
| AI timeout / model unavailable | Abort at timeout budget, return structured fallback | Show "Assistant unavailable" state; keep manual workflow enabled. |
| 429 rate limit | Retry after server hint, then stop | Show cooldown countdown and retry CTA; no blocked page actions. |
| Low confidence output | Suppress actionable recommendations | Render informational summary + "review manually" note. |
| Consent check failure | Block sensitive response path | Show compliance-required message; route user to consent workflow. |
| Upstream transport/API error | Circuit-breaker path in client | Show non-destructive error toast; preserve form state. |
| Partial stream interruption | Switch from stream to single-response retry (once) | Continue with non-streamed response or manual fallback prompt. |

---

## Latency Targets

Baseline references: Phase 20 evidence targets (`triage <2s`, `booking <5s`).

| Copilot Flow | P50 Target | P95 Target | Client Timeout Budget | Degrade Strategy |
|---|---|---|---|---|
| Triage | <= 900 ms | <= 2.0 s | 3.0 s | Return urgency-only + manual escalation guidance |
| Booking | <= 1.8 s | <= 5.0 s | 6.0 s | Return top 1-3 deterministic slot options |
| Billing | <= 1.5 s | <= 4.0 s | 5.0 s | Show static coding checklist and manual claim path |
| Clinical | <= 1.4 s | <= 4.5 s | 5.5 s | Switch to read-only summary mode |
| Compliance | <= 1.2 s | <= 3.5 s | 4.5 s | Show rules checklist + direct audit/consent links |

---

## Interaction Examples (Planned)

1. Provider opens patient intake, enters symptoms, receives triage urgency + red flags + confidence badge.
2. Admin asks booking copilot for "earliest cardiology slot this week", receives ranked slots + conflict resolution hints.
3. Admin drafts invoice, billing copilot suggests coding/claim completeness checks before submit.
4. Provider drafts clinical note, clinical copilot suggests summary + drug interaction warning references.
5. Admin/provider runs compliance check before document finalization, receives consent/audit readiness verdict.

---

## Known Gaps

1. Core AI UI artifacts (`components/ai/*`) are not yet present in `apps/web/src`.
2. Copilot hooks and typed API client (`useCopilot`, `useTriage`, `useBookingAI`, `lib/api/ai.ts`) are not yet implemented.
3. Dedicated web BFF endpoints (`/api/ai/triage|booking|billing|clinical|compliance`) are not yet wired.
4. AI E2E coverage (`apps/web/src/test/e2e/ai-copilot.spec.ts`) is pending creation and execution.
5. Latency baselines are validated for triage/booking (Phase 20), but billing/clinical/compliance latency needs runtime measurement in web flows.
6. Final sign-off depends on Subagent 01/02 surface completion and Subagent 04 QA validation pass.

---

## Validation Commands

Status: **Pending (not run in this task shell)**

```bash
bun run --filter @khanect/web typecheck
bun run --filter @khanect/web test:run -- --grep "copilot"
bun run test:e2e -- --grep "ai-copilot"
bun run build:web
```

---

## Sign-off Block

| Gate | Owner | Status | Notes |
|---|---|---|---|
| Integration points documented | Subagent 03 | Complete | This document |
| Safety controls documented | Subagent 03 | Complete | This document |
| Fallback behavior documented | Subagent 03 | Complete | This document |
| Latency targets documented | Subagent 03 | Complete | This document |
| Copilot implementation complete | Subagent 03 | Pending | Awaiting code integration |
| QA/E2E validation complete | Subagent 04 | Pending | Awaiting test execution |
| Security/compliance review | Security + Compliance | Pending | Awaiting review |
| Phase 23 AI copilot sign-off | Orchestrator | Pending | Awaiting all gates |

**Prepared by:** Subagent 03 (AI Copilot Integration)  
**Prepared on:** 2026-02-28  
**Reviewer:** ____________________  
**Reviewer Date:** ____________________
