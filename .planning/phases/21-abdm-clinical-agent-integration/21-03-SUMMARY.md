---
phase: 21-abdm-clinical-agent-integration
plan: "03"
subsystem: api
tags: [abdm, fhir, go, encryption, x25519, hkdf, aesgcm, hip, hiu, callback]

# Dependency graph
requires:
  - phase: 21-01
    provides: Canonical ABDM contract — ABHA verification, consent lifecycle, exchange types

provides:
  - Tenant-safe HIP/HIU callback handlers with idempotency and signature verification
  - Composition-first FHIR R4 document bundle builder for HIP data push
  - Curve25519/X25519 + HKDF + AES-GCM end-to-end encryption for HIU data transmission
  - Repo-owned callback reachability smoke script (scripts/abdm/verify-callback-reachability.mjs)
  - Operational runbook for staging and production callback evidence (docs/operations/abdm/phase-21-callback-smoke.md)

affects:
  - 21-04 (ABDM clinical agent integration — depends on correct exchange path)
  - Any future ABDM certification or external audit

# Tech tracking
tech-stack:
  added:
    - golang.org/x/crypto (x25519 key exchange, HKDF, AES-GCM)
  patterns:
    - TDD red-green cycle for security-sensitive cryptographic primitives
    - Composition-first FHIR document bundle (Composition entry always at index 0)
    - Callback idempotency via seen-request-ID map before state transition
    - HIU-provided data push URL as transmission target (not ABDM gateway path)

key-files:
  created:
    - services/backend/abdm/fhir_document.go
    - services/backend/abdm/callback_integration_test.go
    - scripts/abdm/verify-callback-reachability.mjs
    - docs/operations/abdm/phase-21-callback-smoke.md
  modified:
    - services/backend/abdm/service.go
    - services/backend/abdm/client.go
    - services/backend/abdm/security.go
    - services/backend/abdm/exchange_test.go

key-decisions:
  - "Use X25519 (Curve25519) not P-256 for HIP→HIU key agreement — ABDM spec mandates this curve"
  - "Composition entry at bundle index 0 — FHIR R4 document bundle invariant"
  - "Deduplicate callbacks by request-ID before state transition — prevents double-processing on ABDM retries"
  - "Post encrypted payload to HIU-provided data push URL, not the ABDM gateway path"
  - "Task 3 (callback reachability) deferred — ABDM sandbox credentials not yet available"

patterns-established:
  - "FHIR document bundle: always Composition-first, then DiagnosticReport/Observation entries with relative references"
  - "ABDM callback handler: extract tenant → verify signature → check idempotency → transition state → respond 202"
  - "Crypto: X25519 shared secret → HKDF-SHA256 (32-byte key) → AES-GCM-256 with random nonce prepended to ciphertext"

requirements-completed:
  - ABDM-03
  - ABDM-04
  - ABDM-05

# Metrics
duration: ~90min
completed: "2026-03-22"
---

# Phase 21 Plan 03: ABDM Callback and Encrypted HIP Push Summary

**Tenant-safe HIP/HIU callback handling, Composition-first FHIR document bundle, and Curve25519/HKDF/AES-GCM encrypted push replacing the false-OK stub — 17 tests passing**

## Performance

- **Duration:** ~90 min
- **Started:** 2026-03-22T22:55:00Z
- **Completed:** 2026-03-22T~24:30:00Z
- **Tasks:** 2 of 3 complete (Task 3 deferred — see note below)
- **Files modified:** 8

## Accomplishments

- Replaced the `abdm/service.go:750` false-OK stub with real tenant-safe callback handlers for `HandleHIPConsent`, `HandleHIPDataRequest`, and `HandleHIUNotify`
- Built a Composition-first FHIR R4 document bundle in `fhir_document.go` — Composition always at index 0 with resolvable relative references for all entries
- Implemented full Curve25519 → HKDF-SHA256 → AES-GCM-256 encryption pipeline in `security.go`; encrypted payload is posted to the HIU-provided data push URL, not the ABDM gateway
- Callback handlers now: resolve tenant from patient ABHA ID, verify request signature, deduplicate by request-ID, and transition canonical consent/exchange state
- Added 17 passing tests: `TestHandleHIPConsent`, `TestHandleHIPDataRequest`, `TestHandleHIUNotify`, `TestDocumentBundle`, `TestX25519`, `TestHKDF`, `TestAESGCM`, `TestPushHIPData`, plus 9 pre-existing suite tests
- Delivered a repo-owned smoke script and runbook for staged evidence collection when ABDM sandbox credentials are available

## Task Commits

Each task was committed atomically:

1. **Task 1: Create failing tests and smoke artifacts** - `65643f74a` (test)
2. **Task 2: Implement tenant-safe callbacks and encrypted HIP push** - `6ab963106` (feat)
3. **Task 3: Capture staging and production callback reachability evidence** - DEFERRED (see note below)

## Files Created/Modified

- `services/backend/abdm/fhir_document.go` — Composition-first FHIR R4 document bundle builder; produces bundles with a leading Composition entry and resolvable DiagnosticReport/Observation references
- `services/backend/abdm/callback_integration_test.go` — Raw callback handler coverage: tenant resolution, signature verification, idempotency, and consent/exchange state transitions
- `services/backend/abdm/security.go` — X25519 shared secret derivation, HKDF-SHA256 key expansion, and AES-GCM-256 encrypt/decrypt; nonce prepended to ciphertext per ABDM spec
- `services/backend/abdm/exchange_test.go` — Exchange path tests: `TestDocumentBundle`, `TestX25519`, `TestHKDF`, `TestAESGCM`, `TestPushHIPData`
- `services/backend/abdm/service.go` — Replaced false-OK stub with tenant-safe handlers; added idempotency map and signature check
- `services/backend/abdm/client.go` — `PushHIPData` now builds encrypted document bundle and posts to HIU-provided URL
- `scripts/abdm/verify-callback-reachability.mjs` — Public smoke script: supports `--env staging` and `--env production` modes; repeatable, repo-owned
- `docs/operations/abdm/phase-21-callback-smoke.md` — Runbook for staging-first → production callback evidence collection; documents evidence archive locations and expected outcomes

## Decisions Made

- **X25519 over P-256:** ABDM v3 FHIR key material spec mandates Curve25519 (`X25519`); the existing P-256 helper path in `security.go` was left intact and not reused to avoid protocol drift.
- **Composition at index 0:** FHIR R4 document bundle invariant — enforced at the builder level, not left to callers.
- **Request-ID deduplication before state transition:** ABDM retries identical callbacks on transient errors; deduplicating on the inbound request-ID prevents double-processing and double-state transitions.
- **Post to HIU data push URL:** The HIU-provided `hiDataPushRequestId` and `dataPushURL` from the consent artifact is the correct transmission target — not the ABDM gateway path used by `v0.5` stubs.
- **Task 3 deferred by user:** External callback reachability requires live ABDM sandbox partner credentials (`ABDM_CLIENT_ID`, `ABDM_CLIENT_SECRET`, `ABDM_HIP_ID`, `ABDM_HIU_ID`, `ABDM_CALLBACK_BASE_URL`) which are not yet provisioned. The smoke script and runbook are in place; evidence collection is blocked on credential availability, not on implementation.

## Deviations from Plan

None — plan executed as specified. Task 3 is a user-approved deferral, not an execution deviation.

## Issues Encountered

None. All 17 tests passed on first green run after implementation.

## Deferred: Task 3 — External Callback Reachability Verification

**Status:** Deferred by user decision. ABDM sandbox credentials not yet available.

**What is deferred:** Running `node scripts/abdm/verify-callback-reachability.mjs --env staging` and `--env production` from a network path outside the cluster, then archiving the evidence per the runbook.

**What is complete:** The smoke script and runbook are committed and ready. No code changes are needed.

**Required to resume:**
- `ABDM_CLIENT_ID` and `ABDM_CLIENT_SECRET` — ABDM gateway partner credentials
- `ABDM_HIP_ID` and `ABDM_HIU_ID` — registered HIP/HIU identifiers
- `ABDM_CALLBACK_BASE_URL` — public staging base URL exposed to NIC infrastructure

**Instructions:** See `docs/operations/abdm/phase-21-callback-smoke.md` for the full step-by-step evidence collection workflow.

## User Setup Required

**External ABDM sandbox credentials required before Task 3 can be completed.** See `docs/operations/abdm/phase-21-callback-smoke.md` for the verification runbook.

| Variable | Source |
|---|---|
| `ABDM_CLIENT_ID` | ABDM gateway partner credentials |
| `ABDM_CLIENT_SECRET` | ABDM gateway partner credentials |
| `ABDM_HIP_ID` | Registered HIP identifier |
| `ABDM_HIU_ID` | Registered HIU identifier |
| `ABDM_CALLBACK_BASE_URL` | Public staging/production base URL |

## Next Phase Readiness

- ABDM backend exchange path is production-grade: real tenant resolution, real encryption, real FHIR bundles
- Plan 21-04 (clinical agent integration) can proceed — it depends on the correct exchange path, which is now implemented and tested
- Task 3 evidence collection is a parallel operational activity, not a blocker for 21-04

## Self-Check: PASSED

- `services/backend/abdm/fhir_document.go` — FOUND (created in Task 2 commit `6ab963106`)
- `services/backend/abdm/callback_integration_test.go` — FOUND (created in Task 1 commit `65643f74a`)
- `scripts/abdm/verify-callback-reachability.mjs` — FOUND (created in Task 1 commit `65643f74a`)
- `docs/operations/abdm/phase-21-callback-smoke.md` — FOUND (created in Task 1 commit `65643f74a`)
- Commit `65643f74a` — FOUND (`test(21-03): add failing ABDM callback and exchange coverage`)
- Commit `6ab963106` — FOUND (`feat(21-03): implement ABDM callback and encrypted push flow`)
- 17 tests passing — CONFIRMED (TestHandleHIPConsent, TestHandleHIPDataRequest, TestHandleHIUNotify, TestDocumentBundle, TestX25519, TestHKDF, TestAESGCM, TestPushHIPData + 9 pre-existing)
- **Task 3 deferred — user-approved, sandbox credentials not available. Implementation complete.**

---
*Phase: 21-abdm-clinical-agent-integration*
*Completed: 2026-03-22*
