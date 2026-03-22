---
phase: 21-abdm-clinical-agent-integration
plan: 01
subsystem: api
tags: [abdm, trpc, go, zod, consent, abha]
requires: []
provides:
  - staged ABDM ABHA linking contract with auth-mode discovery, OTP submission, and final confirmation
  - canonical ABDM patient status projection for linking, consent, and records-sync states
  - typed tRPC procedures for staff-driven linking and consent management
affects: [phase-21-plan-02, phase-21-plan-03, phase-21-plan-04, clinical-agent, patient-detail-ui]
tech-stack:
  added: []
  patterns: [backend-owned-abdm-state, staged-otp-linking, projected-read-model, typed-trpc-contract]
key-files:
  created: [services/backend/abdm/linking.go, services/backend/abdm/read_model.go, apps/web/src/server/trpc/routers/abdm.test.ts]
  modified: [services/backend/abdm/service.go, services/backend/abdm/types.go, services/backend/abdm/service_test.go, apps/web/src/server/trpc/routers/abdm.ts, packages/api-client/src/schemas.ts]
key-decisions:
  - "Represent staged ABHA linking as an explicit transaction contract instead of overloading the one-step LinkABHA path."
  - "Project downstream ABDM UI state from canonical ABHA and consent records instead of keeping a second consent store contract in the router."
  - "Lazy-create the Encore ABDM database handle inside service startup so plain go contract tests can run outside encore."
patterns-established:
  - "Pattern: backend tests define ABDM staged-flow contracts first, then Go types/methods satisfy them."
  - "Pattern: web router returns step-based ABDM states from canonical ABDM tables and typed Zod schemas."
requirements-completed: [ABDM-01, ABDM-02]
duration: 7min
completed: 2026-03-22
---

# Phase 21 Plan 01: ABDM Contract Summary

**Staged ABDM ABHA linking, projected patient-status states, and staff tRPC consent orchestration built on one typed contract**

## Performance

- **Duration:** 7 min
- **Started:** 2026-03-22T21:26:35+05:30
- **Completed:** 2026-03-22T21:33:16+05:30
- **Tasks:** 3
- **Files modified:** 8

## Accomplishments

- Added failing-first coverage for staged OTP linking, canonical ABDM patient states, and the staff tRPC surface.
- Implemented backend linking transaction methods plus a canonical ABDM patient-status read model.
- Replaced the web ABDM router contract with typed linking, status, and consent procedures aligned to canonical ABDM tables.

## Task Commits

Each task was committed atomically:

1. **Task 1: Write the failing contract tests for ABDM OTP linking, canonical state, and staff actions** - `85f726538` (`test`)
2. **Task 2: Implement the ABDM OTP linking backend flow, canonical read model, and normalized consent persistence** - `245de849b` (`feat`)
3. **Task 3: Expose the canonical ABDM linking and consent contract through typed tRPC procedures** - `936b92e2d` (`feat`)

Additional cleanup:

1. **Test formatting after gofmt** - `24e1fc9c5` (`refactor`)

## Files Created/Modified

- `services/backend/abdm/linking.go` - staged auth-mode discovery, OTP initiation/submission, and link confirmation helpers
- `services/backend/abdm/read_model.go` - canonical ABDM patient-status projection
- `services/backend/abdm/service.go` - backend service wiring updated to use the repository contract and lazy DB initialization
- `services/backend/abdm/types.go` - staged linking request/response types and projected state DTOs
- `services/backend/abdm/service_test.go` - contract tests for staged linking and patient-state projection
- `apps/web/src/server/trpc/routers/abdm.ts` - typed linking, status, create/poll/list/revoke consent procedures
- `apps/web/src/server/trpc/routers/abdm.test.ts` - router contract and role-protection coverage
- `packages/api-client/src/schemas.ts` - shared linking, consent, and patient-status schemas

## Decisions Made

- Used explicit staged linking DTOs and transaction IDs so later UI and callback plans can consume the same contract.
- Kept the ABDM patient-status vocabulary to `unlinked`, `linking`, `consent_pending`, `records_syncing`, `ready`, and `error` because later plans depend on stable named states.
- Fixed the package-load panic by moving Encore DB construction out of package init, which keeps local contract tests executable without changing runtime behavior.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Removed package-init Encore DB creation that panicked in plain Go tests**
- **Found during:** Task 2 (backend linking flow implementation)
- **Issue:** `go test ./abdm/...` panicked before tests ran because `sqldb.NewDatabase` executed at package load outside `encore`.
- **Fix:** Moved ABDM DB construction behind service startup and kept the repository contract injectable for tests.
- **Files modified:** `services/backend/abdm/service.go`
- **Verification:** `go test ./abdm/... -run "TestABHALinking|TestABDMReadModel|TestConsent|TestListPatientConsents"`
- **Committed in:** `245de849b`

---

**Total deviations:** 1 auto-fixed (1 blocking)
**Impact on plan:** Necessary to make the planned contract tests executable. No scope creep.

## Issues Encountered

- `@khanect/api-client` exports resolve from `dist/`, so the shared package had to be rebuilt after schema changes before the web router test could import the new contracts.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Plan 21-02 can build intake and patient-detail UX on the new staged linking and status DTOs.
- Plan 21-03 can extend the backend callback/exchange work against the canonical ABDM state model introduced here.

## Self-Check: PASSED

---
*Phase: 21-abdm-clinical-agent-integration*
*Completed: 2026-03-22*
