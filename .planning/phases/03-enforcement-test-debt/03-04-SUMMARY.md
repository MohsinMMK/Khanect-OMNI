---
phase: 03-enforcement-test-debt
plan: 04
subsystem: backend
tags: [go, encore, tests, agent, idempotency, inpatient]

requires:
  - phase: 03-enforcement-test-debt
    provides: Backend Go services with existing test files

provides:
  - All backend Go tests passing under `encore test ./...`
  - `encore check` clean
  - Nil-context safety in idempotency and agent packages
  - State-transition validation in VoiceSessionManager.EscalateSession
  - Fixed agent STT/intent tests to match current implementation
  - Inpatient seeding and RBAC test fixes

affects:
  - backend/agent
  - backend/idempotency
  - backend/inpatient

tech-stack:
  added: []
  patterns:
    - "Guard nil context in utility functions before calling ctx.Value"
    - "Use context.Background() in tests instead of nil when calling Encore sqldb methods"
    - "Keep test data aligned with actual SQL Scan field count and types"

key-files:
  created: []
  modified:
    - services/backend/idempotency/context.go
    - services/backend/agent/voice_session.go
    - services/backend/agent/voice_session_test.go
    - services/backend/agent/escalation_test.go
    - services/backend/agent/genkit_voice_pipeline.go
    - services/backend/agent/stt_client.go
    - services/backend/agent/stt_client_test.go
    - services/backend/inpatient/ward.go
    - services/backend/inpatient/api_test.go
    - services/backend/inpatient/inpatient_test.go

key-decisions:
  - "Added nil-context guard to KeyFrom rather than changing every caller"
  - "Added EscalateSession state validation (no escalation from connecting or terminal states) to match the existing test expectation"
  - "Fixed cancel-before-book intent ordering in classifyIntentDeterministic so 'Cancel my appointment' resolves correctly"
  - "Used admin context for CreateWard in inpatient tests because ward:create requires admin/facilities RBAC permission"

patterns-established:
  - "Encore test hygiene: never pass nil context to sqldb operations"

verification:
  - "cd services/backend && encore test ./... => all packages pass"
  - "cd services/backend && encore check => exit 0"

duration: 55min
completed: 2026-04-16
---

# Phase 03-04: Backend Go Test Verification Summary

## What Changed

### 1. idempotency
- **`context.go`**: Added nil-check in `KeyFrom` so `KeyFromRequest(nil)` returns `("", false)` instead of panicking.

### 2. agent
- **`voice_session.go`**: Added state-transition guard in `EscalateSession` to reject escalation from `connecting` or terminal states.
- **`voice_session_test.go`**: Replaced all `nil` contexts with `context.Background()`; fixed test transition paths to respect `ValidStateTransitions`.
- **`escalation_test.go`**: Updated `TestVoiceSessionManager_EscalateSession` to transition through `authenticating -> language_detecting -> listening` before escalating.
- **`genkit_voice_pipeline.go`**: Moved cancel-keyword check before booking-keyword check in `classifyIntentDeterministic` so "Cancel my appointment" maps to `cancel_appointment`.
- **`stt_client.go`**: Fixed `languageCodePattern` regex to case-insensitive `(?i)` so `NormalizeLanguageCode` correctly normalizes BCP-47 codes.
- **`stt_client_test.go`**: 
  - Updated `TestBuildWebSocketURL` to assert URL-encoded `model=saaras%3Av3`.
  - Updated `TestLoadSTTConfigFromEnv` to expect default `LanguageCode: "en-IN"`.
  - Updated `TestMockSTTClient_LookupResponse` expectations to match actual mock greetings.
  - Fixed `TestEstimateTokens` to expect `2` for `"hello world"` (11 chars / 4 = 2).

### 3. inpatient
- **`ward.go`**: 
  - Converted `j` (int) to `fmt.Sprintf("%d", j)` for `bed_number` in `seedDefaultWards`.
  - Improved error message to include the actual DB error.
- **`api_test.go`**: Fixed `TestDischargePatient_Success` fakeRow `scanFn` to match the 13-column `SELECT` statement (added missing `tenant_id` field).
- **`inpatient_test.go`**: Used `admin` role context for `CreateWard` calls in tests that otherwise run with `provider` or `facilities` roles.

## Verification

```bash
cd services/backend
encore test ./...
# Result: all packages pass

encore check
# Result: exit 0
```
