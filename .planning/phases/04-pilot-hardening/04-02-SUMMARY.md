---
phase: "04-pilot-hardening"
plan: "02"
subsystem: backend
tags: [abdm, security, hmac, ecdsa, testing]

requires:
  - phase: ""
    provides: ""
provides:
  - Table-driven unit tests for SecurityManager verifying HMAC and ECDSA paths
  - Handler-level integration tests for ABDM callbacks with verification enabled
  - Full ABDM test suite passing under Encore runtime
affects:
  - services/backend/abdm/security_test.go
  - services/backend/abdm/callback_integration_test.go
  - services/backend/abdm/service_test.go

tech-stack:
  added: []
  patterns:
    - "Table-driven tests with t.Run subtests"
    - "ECDSA P-256 raw R||S signature encoding"
    - "Encore test runtime for Go backend tests"

key-files:
  created:
    - services/backend/abdm/security_test.go
  modified:
    - services/backend/abdm/callback_integration_test.go
    - services/backend/abdm/service_test.go

key-decisions:
  - "Removed legacy simple tests from service_test.go to avoid redeclaration with the new comprehensive table-driven test"
  - "Used encodeLegacyHMACSignature helper (double-base64) to match existing verifyHMACSignature implementation"
  - "Tests run via `encore test ./abdm/...` because sqldb.NewDatabase panics outside Encore runtime"

requirements-completed:
  - PILOT-02

duration: 20min
completed: 2026-04-16
---

# Phase 04-02: ABDM Callback Security Tests Summary

**Created comprehensive table-driven security tests covering HMAC valid/invalid, ECDSA valid/invalid, missing signatures, malformed base64, wrong header names, and header precedence — plus handler-level integration tests with verification enabled. All ABDM tests pass.**

## Performance

- **Duration:** ~20 min
- **Started:** 2026-04-16T23:48:00+05:30
- **Completed:** 2026-04-16T23:52:00+05:30
- **Tasks:** 3
- **Files modified/created:** 3

## Accomplishments

- Created `services/backend/abdm/security_test.go` with 8 table-driven cases under `TestSecurityManager_VerifyRequestAuthenticity`.
- Added `TestExtractSignature_HeaderPrecedence` proving `X-Signature` takes priority over `X-HIP-Signature`.
- Appended 3 handler-level tests to `callback_integration_test.go` for valid HMAC, invalid HMAC, and missing signature scenarios.
- Verified full ABDM test suite passes via `encore test ./abdm/...` with zero failures.

## Task Commits

1. **test(04-02):** ABDM callback security tests for HMAC and ECDSA verification — `bfff57745`

## Deviations from Plan

### Deviation 1: Docker required for Encore tests
- **Found during:** Task 3 test execution
- **Issue:** `go test ./abdm/...` panics because `sqldb.NewDatabase` must run inside the Encore runtime.
- **Fix:** Started Docker Desktop and ran `encore test ./abdm/... -v` instead.
- **Result:** All tests passed.

### Deviation 2: Existing test name collision
- **Found during:** First compilation attempt
- **Issue:** `service_test.go` already contained `TestSecurityManager_VerifyRequestAuthenticity` and `TestSecurityManager_DisabledVerification`.
- **Fix:** Removed the older simpler tests from `service_test.go` since the new table-driven test in `security_test.go` covers both cases comprehensively.

## Issues Encountered

- None.

## User Setup Required

None.

## Next Phase Readiness

- Plan 02 complete. Ready to execute Plan 03 (LiveKit Android EAS build) or Plan 04 (Evidence archive).

## Self-Check

- [x] `services/backend/abdm/security_test.go` exists with 8 table cases
- [x] `TestExtractSignature_HeaderPrecedence` exists
- [x] `callback_integration_test.go` has 3 verification-enabled handler tests
- [x] `encore test ./abdm/...` exits 0 with all PASS

## Self-Check: PASSED

---

*Phase: 04-pilot-hardening*  
*Completed: 2026-04-16*
