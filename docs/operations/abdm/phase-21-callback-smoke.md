# Phase 21 Callback Reachability Smoke

## Status (2026-03-23)

**NOT EXECUTED** -- Blocked on ABDM sandbox credentials.

- The smoke script exists at `scripts/abdm/verify-callback-reachability.mjs` and is ready to run.
- ABDM backend service is implemented (`services/backend/abdm/`) with callback integration tests.
- **Blocker:** `ABDM_CALLBACK_BASE_URL`, `ABDM_CLIENT_ID`, `ABDM_CLIENT_SECRET`, `ABDM_HIP_ID`, and `ABDM_HIU_ID` are not configured for the staging environment. These require ABDM sandbox registration.
- CI workflows (`deploy-staging.yaml`, `deploy-production.yaml`) already reference `ABDM_CLIENT_ID`, `ABDM_CLIENT_SECRET`, and `ABDM_CALLBACK_KEY` in GitHub Secrets for backend infra-config templating.
- **Next step:** Obtain ABDM sandbox credentials, set env vars, run staging smoke test, then production.

## Goal

Capture durable evidence that the public ABDM callback endpoints are reachable and behaving correctly from outside the cluster in staging first and then production.

## Required Environment

- `ABDM_CALLBACK_BASE_URL`
- `ABDM_CLIENT_ID`
- `ABDM_CLIENT_SECRET`
- `ABDM_HIP_ID`
- `ABDM_HIU_ID`

## Commands

### Staging

```bash
node scripts/abdm/verify-callback-reachability.mjs --env staging
```

Archive:
- Timestamp of execution
- Base URL used
- Endpoint responses for HIP consent, HIP data, and HIU notify
- Backend log evidence showing the callback request IDs were observed

### Production

```bash
node scripts/abdm/verify-callback-reachability.mjs --env production
```

Archive:
- Timestamp of execution
- Base URL used
- Endpoint responses for HIP consent, HIP data, and HIU notify
- Backend log evidence showing the callback request IDs were observed

## Evidence Locations

- `.planning/phases/21-abdm-clinical-agent-integration/evidence/staging-callback-smoke.md`
- `.planning/phases/21-abdm-clinical-agent-integration/evidence/production-callback-smoke.md`

## Expected Outcome

- Staging passes before production is attempted.
- Each endpoint returns a non-5xx response with a traceable request ID.
- Stored evidence includes URLs, timestamps, outcomes, and operator notes.

## Phase 04 Automated Verification

**Date:** 2026-04-16

### Automated Test Coverage
The following signature verification paths are now covered by automated Go tests in `services/backend/abdm/security_test.go` and `services/backend/abdm/callback_integration_test.go`:

- Valid HMAC-SHA256 signature (header `X-Signature`)
- Invalid HMAC-SHA256 signature → rejected with `INVALID_SIGNATURE`
- Valid ECDSA P-256 signature (raw R||S, base64)
- Invalid ECDSA signature → rejected with `INVALID_SIGNATURE`
- Missing signature header → rejected with `MISSING_SIGNATURE`
- Malformed base64 signature → rejected with decoding error
- Wrong header name (`X-Other-Signature`) → treated as missing
- Header precedence: `X-Signature` > `X-HIP-Signature` > `X-HIU-Signature`

### Live Sandbox Gap
Live ABDM sandbox callback testing is **blocked on sandbox credentials**. When credentials are received:
1. Run `scripts/abdm/verify-callback-reachability.mjs` manually.
2. Validate that the staging/production callback URLs are reachable from the ABDM sandbox network.
3. Update this runbook with the live smoke test results.

### Files
- `services/backend/abdm/security_test.go`
- `services/backend/abdm/callback_integration_test.go`
