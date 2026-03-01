# EVID-P24-facilities-persona-20260228

**Phase:** 24  
**Subagent:** 02 (Facilities Persona)  
**Persona:** Facilities  
**Date:** 2026-02-28  
**Evidence Status:** Drafted, pending execution validation and reviewer sign-off

---

## 1. Scope

Facilities persona parity evidence covers the stack migration behavior for queue-driven operations in web flows.

In scope:
- Facilities route group behavior under protected web routes (including facilities-specific layout/shell usage).
- Queue and job lifecycle parity for facilities operations: intake, assignment, progress updates, and completion.
- Tenant isolation and role enforcement expectations for facilities actions.
- Regression-sensitive UX continuity for calendar/schedule interactions already wired across persona routes.

Out of scope:
- New product features beyond parity.
- Non-web clients (mobile patient/staff) except where backend constraints are shared.
- Production operations sign-off (requires command execution and environment-backed checks).

---

## 2. Queue and Job Workflows (Parity Target)

### Workflow A: Queue Intake And Visibility
1. Facilities user opens facilities queue view.
2. System returns tenant-scoped queue items only.
3. Queue ordering remains deterministic (priority/time policy) and matches pre-migration behavior.

### Workflow B: Job Assignment / Claim
1. User claims or is assigned a queue item.
2. Role gate permits facilities-authorized actors only.
3. Assignment metadata persists with actor and timestamp semantics.

### Workflow C: In-Progress Execution
1. Assigned job transitions from queued to in-progress.
2. Intermediate status updates remain visible in facilities views.
3. State changes remain auditable and tenant-scoped.

### Workflow D: Completion / Closure
1. Job transitions to completed (or equivalent terminal status).
2. Completion state is reflected in queue/job views without cross-tenant leakage.
3. Audit trail captures actor, time, and action category.

### Workflow E: Error/Retry Handling
1. Failed update paths surface actionable feedback.
2. Retry path preserves idempotent-safe behavior for status mutations.
3. No privileged bypass for unauthorized users.

---

## 3. Implementation Summary

Facilities parity aligns with the existing multi-persona web architecture and recent schedule control wiring.

Implemented/confirmed at migration level:
- Facilities persona remains on dedicated app-shell/navigation pattern (facilities-focused workflow surface).
- Shared schedule controls and view actions are wired for facilities routes alongside other personas.
- Calendar/grid behavior refinements (day/week/month structures and current-time rendering) are available within unified schedule UX patterns.
- No evidence of intentional scope expansion beyond parity requirements.

Backend/contract alignment assumptions retained:
- Tenant-scoped access through Supabase RLS model remains the source of truth.
- API and validation boundaries continue to enforce schema and role expectations for mutation paths.

---

## 4. Safety And RBAC Checks

Required controls for facilities parity:
- Tenant isolation: all reads/writes restricted to tenant context.
- Role enforcement: facilities-only actions blocked for unauthorized roles.
- Server-side validation: mutation payloads validated prior to persistence.
- Auditability: sensitive mutations logged with actor/timestamp.
- Secret handling: no service-role key exposure in client/mobile surfaces.

Control status in this evidence pass:
- Design/control alignment: documented.
- Runtime verification in this pass: pending (commands not executed here).

---

## 5. Known Gaps / Residual Risks

- Facilities-specific end-to-end parity evidence is document-level only in this pass; runtime proof is pending command execution.
- Live distributed rate limiter smoke validation with real multi-instance credentials remains a known advisory from prior status.
- Database security advisories (mutable function search_path hardening follow-up) remain tracked at platform level.
- Leaked-password protection enablement in Supabase Auth remains an open platform advisory.

---

## 6. Validation Commands

All commands below are **PENDING** in this task unless explicitly marked otherwise.

| Command | Purpose | Status | Notes |
|---|---|---|---|
| `bun run --filter @khanect/web typecheck` | Web type safety | PENDING | Not run in this subagent task |
| `bun run --filter @khanect/web test:run` | Web regression suite | PENDING | Not run in this subagent task |
| `bun run --filter @khanect/web build` | Production build verification | PENDING | Not run in this subagent task |
| `bun run lint` | Static analysis/linting | PENDING | Not run in this subagent task |

Execution evidence should be appended with timestamped output excerpts when run.

---

## 7. Sign-Off Block

Prepared by:
- Name: Subagent 02
- Role: Facilities Persona Migration Evidence
- Date: 2026-02-28
- Signature: ______________________

Reviewed by:
- Name: ______________________
- Role: ______________________
- Date: ______________________
- Signature: ______________________

Decision:
- [ ] Approved
- [ ] Approved with advisories
- [ ] Changes required

Reviewer notes:

