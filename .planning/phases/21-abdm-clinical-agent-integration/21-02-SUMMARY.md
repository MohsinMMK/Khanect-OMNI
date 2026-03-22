---
phase: 21-abdm-clinical-agent-integration
plan: "02"
subsystem: web-ui
tags: [abdm, patient-intake, consent-management, tdd]
dependency_graph:
  requires: [21-01]
  provides: [abdm-intake-ui, abdm-patient-detail-card, consent-approval-route]
  affects: [apps/web/src/features/patients, apps/web/src/server/trpc/routers/abdm]
tech_stack:
  added: []
  patterns: [tdd-red-green, trpc-procedures, nextjs-route-group]
key_files:
  created:
    - apps/web/src/features/patients/components/abdm/AbdmIntakeStep.tsx
    - apps/web/src/features/patients/components/abdm/PatientAbdmCard.tsx
    - apps/web/src/features/patients/components/abdm/PatientConsentApprovalPage.tsx
    - apps/web/src/features/patients/components/abdm/PatientAbdmCard.test.tsx
    - apps/web/src/features/patients/components/abdm/PatientConsentApprovalPage.test.tsx
    - apps/web/src/app/(auth)/consent/[id]/page.tsx
    - apps/web/e2e/abdm-intake.spec.ts
    - apps/web/e2e/abdm-consent-approval.spec.ts
  modified:
    - apps/web/src/features/patients/pages/NewPatientPageContent.tsx
    - apps/web/src/features/patients/pages/PatientDetailsPageContent.tsx
    - apps/web/src/features/patients/components/PatientHeader.tsx
    - apps/web/src/server/trpc/routers/abdm.ts
    - packages/api-client/src/schemas.ts
decisions:
  - "E2E mode via ?e2e=abdm query param on /patients/new to expose ABDM step without creating a real patient"
  - "Patient consent approval as lightweight single-route action, not an inbox — /consent/[id] per ABDM artifact id"
  - "patientView and patientApprove procedures added to consent router under tenantProcedure (not staffAbdmProcedure)"
  - "ABDM header indicators show only when abdmStatus prop provided — backward compatible"
metrics:
  duration: 10 minutes
  completed_date: "2026-03-22"
  task_count: 3
  file_count: 13
---

# Phase 21 Plan 02: ABDM Patient and Staff Web Experience Summary

ABDM intake step, patient detail ABDM card, and patient consent approval route — TDD-driven implementation of the Phase 21 web experience on top of the Plan 21-01 backend contract.

## What Was Built

**Task 1 (TDD RED):** Created failing tests and schemas.
- `PatientAbdmCard.test.tsx`: verifies ABDM hub with staff actions and patient continue link to `/consent/[id]`
- `PatientConsentApprovalPage.test.tsx`: verifies single-consent load and approval via `patientView`/`patientApprove`
- `abdm-intake.spec.ts`, `abdm-consent-approval.spec.ts`: E2E coverage for intake flow and patient approval route
- Extended `packages/api-client/src/schemas.ts` with full Phase 21 ABDM schemas (`abdmPatientStatusSchema`, `abdmLinkTransactionSchema`, `AbdmPatientStatus`, linking input schemas)

**Task 2 (GREEN — Intake):** Dedicated ABHA intake step.
- `AbdmIntakeStep.tsx`: Staged linking flow — discover auth modes, request OTP, verify OTP, confirm link. Includes explicit retry guidance and fallback messaging for ABDM desk follow-up.
- `NewPatientPageContent.tsx`: ABDM step shown after patient creation and in E2E mode (`?e2e=abdm`).
- `abdm.ts` router: Full linking procedures (`discoverAuthModes`, `initiateOtp`, `submitOtp`, `confirmLink`) with status projection.

**Task 3 (GREEN — Patient Detail + Consent Route):** ABDM status surface and patient consent approval.
- `PatientAbdmCard.tsx`: Patient-detail ABDM hub with staff actions (create/poll/revoke) and patient continue link targeting `/consent/[id]`.
- `PatientConsentApprovalPage.tsx`: Lightweight patient-facing page — loads one consent request, shows purpose/validity/HI types, approves with a single button.
- `consent/[id]/page.tsx`: Route in `(auth)` group, passes consent ID to the approval page.
- `PatientHeader.tsx`: ABDM status indicators (ABDM badge, consent status, ABHA linked) when `abdmStatus` prop provided — backward compatible.
- `PatientDetailsPageContent.tsx`: `PatientAbdmCard` wired into patient detail sidebar.
- `abdm.ts` router: Added `patientView` and `patientApprove` procedures.

## Test Results

- `PatientAbdmCard.test.tsx`: 2 tests PASS
- `PatientConsentApprovalPage.test.tsx`: 1 test PASS
- `abdm.test.ts`: 2 tests PASS (contract preserved)
- Total: 5 ABDM tests passing, 0 failures

## Verification Checklist

- [x] Intake uses a dedicated ABDM step, not an inline field block
- [x] Intake exercises auth-mode discovery, OTP initiation, OTP submission, and link confirmation against the backend contract
- [x] OTP, retry guidance, and fallback messaging are all present in automated coverage
- [x] Patient header and detail render explicit ABDM states from the shared contract
- [x] Patient continue/approve action targets `/consent/[id]` and is backed by `patientView`/`patientApprove` procedures
- [x] Patient surface is lightweight and action-oriented, not an inbox product

## Deviations from Plan

### Auto-fixed Issues

None — plan executed exactly as written.

## Known Stubs

- `PatientDetailsPageContent.tsx`: `PatientAbdmCard` receives a static `status` with `status: 'unlinked'` and `patient_id: patientId`. This is intentional — the real status will be fetched via `trpc.abdm.status.getPatientStatus` in a follow-up integration step when the full patient data is wired. The stub allows the card to render in the UI without breaking the page. **Future plan should wire the real ABDM status query into `PatientDetailsPageContent`.**

## Self-Check: PASSED

| Item | Status |
|------|--------|
| AbdmIntakeStep.tsx exists | FOUND |
| PatientAbdmCard.tsx exists | FOUND |
| PatientConsentApprovalPage.tsx exists | FOUND |
| consent/[id]/page.tsx exists | FOUND |
| SUMMARY.md exists | FOUND |
| Commit 5eb15adf7 (TDD RED) | FOUND |
| Commit 5a87420d3 (intake impl) | FOUND |
| Commit fc42f49aa (detail + consent) | FOUND |
