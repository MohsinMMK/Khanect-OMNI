# Phase 03 Plan: ABDM Integration E2E

**Phase:** 03 — ABDM Integration E2E  
**Milestone:** v0.6-op — Production Hardening  
**Created:** 2026-04-30  
**Status:** Ready for execution

---

## Requirements (from ROADMAP.md)

| ID | Requirement | Priority |
|----|-------------|----------|
| ABDM-01 | Sandbox credentials configured and documented | High |
| ABDM-02 | Callback HMAC+ECDSA signature validation verified end-to-end | High |
| ABDM-03 | Patient data push/pull tested with sandbox environment | High |

---

## Web Research Findings

- **ABDM V3 APIs** are the current standard (legacy v0.5/v1.0 deprecated)
- **Sandbox base:** `https://dev.abdm.gov.in/api/hiecm/gateway/v3/`
- **Auth:** Bearer token from client ID/secret via sessions API
- **Encryption:** ECDH Curve25519 + AES-256-GCM
- **Callbacks:** webhook events from ABDM gateway with HMAC/ECDSA signatures

## Task Breakdown

### Task 1: Add ABDM V3 API client support
**Files:** `services/backend/abdm/client.go`
**What:** Add V3 endpoint methods alongside existing v0.5 methods.
**Steps:**
1. Add `CreateABHAV3`, `SearchABHAV3` methods targeting `/v3/` endpoints
2. Add `RequestConsentV3` method with `X-CM-ID: sbx` header
3. Update `ABDMConfig` to include `CMID` field (`sbx` for sandbox, `abdm` for prod)

### Task 2: Create E2E sandbox test script
**Files:**
- New: `services/backend/abdm/e2e_sandbox_test.go`
**What:** Go test that exercises full consent → callback → data push flow.
**Steps:**
1. Skip test if `ABDM_SANDBOX_CLIENT_ID` env var not set
2. Authenticate with sandbox sessions API to get Bearer token
3. Initiate consent request via V3 API
4. Verify callback handler processes mock callback correctly
5. Verify signature validation passes with sandbox public key
6. Verify FHIR document bundle can be built and encrypted

### Task 3: Document sandbox credential setup
**Files:**
- New: `docs/30-runbooks/abdm-sandbox-setup.md`
**What:** Step-by-step runbook for configuring ABDM sandbox.
**Steps:**
1. Document sandbox signup at `https://sandbox.abdm.gov.in`
2. Document required env vars: `ABDM_CLIENT_ID`, `ABDM_CLIENT_SECRET`, `ABDM_CALLBACK_KEY`, `ABDM_CALLBACK_BASE_URL`
3. Document callback URL exposure (ngrok for local, production URL for deployed)
4. Document V3 vs v0.5 endpoint differences

### Task 4: Add ABDM health/discovery endpoint
**Files:** `services/backend/abdm/service.go`
**What:** Encore API endpoint for health check and discovery.
**Steps:**
1. Add `HealthCheck` endpoint at `/abdm/health`
2. Return client configuration status (credentials present, callback URL set)
3. Return security manager status (verification enabled, public key loaded)

---

## Verification Checklist

- [ ] V3 client methods compile and pass unit tests
- [ ] E2E test runs (skipped gracefully if no sandbox credentials)
- [ ] Callback signature verification test passes with sandbox public key
- [ ] ABDM health endpoint returns correct status
- [ ] Backend tests pass (`go test ./abdm/...`)
- [ ] Documentation created and committed
