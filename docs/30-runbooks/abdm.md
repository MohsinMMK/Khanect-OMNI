# ABDM Operations & Sandbox Setup

> ABDM (Ayushman Bharat Digital Mission) callback smoke tests, milestones, compliance, and sandbox setup runbook.
>
> **Current status:** Implementation exists (`services/backend/abdm/`) — **blocked on ABDM sandbox credentials**.

---

## Sandbox Setup

### Prerequisites

- ABDM sandbox account at `https://sandbox.abdm.gov.in/applications/Home/signup_form`
- Client ID and Client Secret from the sandbox portal
- PEM-encoded ECDSA public key for callback signature verification (provided by NHA)
- Publicly reachable callback URL (ngrok for local dev, production URL for deployed)

### Step 1: Obtain Sandbox Credentials

1. Register at [ABDM Sandbox](https://sandbox.abdm.gov.in/applications/Home/signup_form)
2. Complete KYC verification
3. Create a new application/integration
4. Note down: **Client ID**, **Client Secret**, **HIP ID** (if HIP), **HIU ID** (if HIU)

### Step 2: Configure Environment Variables

```bash
# Required
export ABDM_CLIENT_ID="your-sandbox-client-id"
export ABDM_CLIENT_SECRET="your-sandbox-client-secret"
export ABDM_CALLBACK_BASE_URL="https://your-ngrok-or-production-url.com"

# Optional but recommended
export ABDM_HIP_ID="your-hip-id"
export ABDM_HIU_ID="your-hiu-id"
export ABDM_CALLBACK_KEY="-----BEGIN PUBLIC KEY-----\n...\n-----END PUBLIC KEY-----"

# Optional overrides
export ABDM_GATEWAY_URL="https://dev.abdm.gov.in/api/hiecm/gateway/v3/"
export ABDM_CM_SUFFIX="@sbx"
```

For production: `ABDM_GATEWAY_URL` → production gateway, `ABDM_CM_SUFFIX` → `@abdm`.

### Step 3: Expose Callback URLs

ABDM sandbox sends callbacks to your registered URL. For local dev:

```bash
npm install -g ngrok
ngrok http 9400   # expose local Encore dev server
export ABDM_CALLBACK_BASE_URL="https://your-ngrok-url.ngrok.io"
```

Callback endpoints (must be reachable from sandbox):
- `POST /abdm/callback/hip/consent` — HIP consent notifications
- `POST /abdm/callback/hip/data` — HIP data requests
- `POST /abdm/callback/hiu/notify` — HIU notifications
- `POST /abdm/callback/gateway/error` — Gateway error callbacks

### Step 4: Verify Configuration

```bash
curl https://your-server.com/abdm/health
```

Expected:

```json
{
  "status": "healthy",
  "gateway_url": "https://dev.abdm.gov.in/api/hiecm/gateway/v3/",
  "callback_verify": true,
  "callback_public_key_set": true,
  "hip_id": "your-hip-id",
  "hiu_id": "your-hiu-id",
  "callback_base_url": "https://your-ngrok-url.ngrok.io"
}
```

Run E2E tests:

```bash
cd services/backend
encore test -tags=e2e_sandbox ./abdm/... -v
```

### Step 5: Test Consent Flow

1. **Link ABHA** via patient workspace
2. **Request Consent** via dashboard
3. **Verify Callback** received from sandbox
4. **Verify Signature** validation passes
5. **Grant Consent** in sandbox portal
6. **Verify Data Push** — encrypted FHIR bundle generated + pushed

### Troubleshooting

| Issue | Cause | Fix |
|-------|-------|-----|
| "signature verification failed" | Wrong callback public key | Verify `ABDM_CALLBACK_KEY` matches NHA-provided key |
| "tenant not found for patient" | Patient not linked | Link patient ABHA before requesting consent |
| "failed to initialize ABDM service" | Missing credentials | Check `ABDM_CLIENT_ID` / `ABDM_CLIENT_SECRET` |
| Callback not received | URL not reachable | Verify ngrok/production URL accessible |
| "Consent not found" | Consent artifact missing | Ensure consent was requested and stored |

### API Versions

| Version | Status | Base URL |
|---------|--------|----------|
| v0.5 | Legacy (deprecated) | `/api/v0.5/` |
| v1.0 | Legacy (deprecated) | `/api/v1.0/` |
| **V3** | **Current standard** | `/api/hiecm/gateway/v3/` |

All new integrations target **V3**.

### Security Notes

- Never commit sandbox credentials to git
- Use Encore secrets for `ABDMClientID` / `ABDMClientSecret`
- Rotate callback public keys when NHA updates them
- Enable callback verification in production (`ABDM_ENABLE_CALLBACK_VERIFY=true`)
- Mask ABHA numbers in all logs (`SanitizeForLogging` already implemented)

---

## Callback Reachability Smoke (Phase 21)

**Status (2026-03-23): NOT EXECUTED** — blocked on sandbox credentials.

- Smoke script: `scripts/abdm/verify-callback-reachability.mjs` (ready to run)
- Backend: `services/backend/abdm/` with callback integration tests
- CI workflows (`deploy-staging.yaml`, `deploy-production.yaml`) reference `ABDM_CLIENT_ID`, `ABDM_CLIENT_SECRET`, `ABDM_CALLBACK_KEY` in GitHub Secrets
- **Next step:** Obtain credentials → set env vars → run staging smoke → production

### Required Environment

`ABDM_CALLBACK_BASE_URL`, `ABDM_CLIENT_ID`, `ABDM_CLIENT_SECRET`, `ABDM_HIP_ID`, `ABDM_HIU_ID`

### Commands

```bash
# Staging
node scripts/abdm/verify-callback-reachability.mjs --env staging
# Production (after staging passes)
node scripts/abdm/verify-callback-reachability.mjs --env production
```

Archive per run: timestamp, base URL, endpoint responses (HIP consent, HIP data, HIU notify), backend log request IDs, operator sign-off. Store under `docs/30-runbooks/evidence/abdm/`.

### Expected Outcome

- Staging passes before production
- Each endpoint returns non-5xx with traceable request ID
- Stored evidence includes URLs, timestamps, outcomes, operator notes

## Phase 04 Automated Verification (2026-04-16)

Signature verification paths covered by Go tests in `services/backend/abdm/security_test.go` and `callback_integration_test.go`:

- Valid HMAC-SHA256 signature (`X-Signature`)
- Invalid HMAC-SHA256 → rejected `INVALID_SIGNATURE`
- Valid ECDSA P-256 signature (raw R||S, base64)
- Invalid ECDSA → rejected `INVALID_SIGNATURE`
- Missing signature header → `MISSING_SIGNATURE`
- Malformed base64 → decoding error
- Wrong header name (`X-Other-Signature`) → treated as missing
- Header precedence: `X-Signature` > `X-HIP-Signature` > `X-HIU-Signature`

**Live sandbox gap:** blocked on credentials. When received: run `verify-callback-reachability.mjs`, validate staging/prod reachability, update this runbook with results.

---

## ABDM Milestones & Compliance

### M1 — Healthcare Professionals Registry (HPR)

Verify/register healthcare professionals against the national registry.

- Link medical council numbers and professional credentials
- Verify practitioner eligibility
- Maintain authorized clinical user roster

**Misconception:** M1 is *not* ABHA ID creation. ABHA is foundational across all milestones.

### M2 — Health Facility Registry (HFR)

Register facilities in HFR, obtain unique HFR ID per facility.

- Register hospitals, clinics, labs, diagnostic centers
- Obtain + persist unique HFR ID
- Map facility details to national standards

**Misconception:** M2 is *not* acting as HIP. HIP capabilities are part of M3.

### M3 — Health Records Exchange

Implements **both** HIP (provider) and HIU (consumer) — consent-based sharing/consumption of FHIR-compliant records.

- ABHA ID verification and linking
- Consent request and management
- FHIR bundle creation
- Bidirectional exchange (share via HIP, fetch via HIU)

**Misconception:** M3 is *not* just HIU. Requires full bidirectional exchange incl. HIP provisioning.

### ABHA Integration & Authentication

- **API auth:** OAuth 2.0 (session JWTs for ABDM Gateway API calls)
- **Patient ABHA verification:** Mobile OTP, Aadhaar OTP, QR Scan & Share
- OAuth 2.0 is for API auth, *not* patient identity verification

### Scan & Share Workflow

1. Facility generates QR code with HIP ID + counter ID
2. Patient scans via PHR app (ABHA app, Aarogya Setu, etc.)
3. Patient reviews + consents to share profile
4. ABDM Gateway routes profile to facility callback URL
5. Facility staff: select shared profile → verify identity → complete registration → link ABHA to local record (requires additional auth)

**Not automatic.** Requires staff intervention + additional authentication.

### Required Standards

| Standard | Purpose |
|----------|---------|
| **SNOMED CT** | Clinical terminology (diagnoses, procedures) |
| **LOINC** | Lab observations, test results |
| **Fidelius** | Encryption for secure data exchange |
| **FHIR R4** | Health data exchange format |

Required for both sandbox testing and production certification.

### Sandbox Exit Process

1. **Functional testing** by NHA-empaneled agencies
2. **Security testing** by STQC / CERT-IN
3. Obtain **"Safe-to-Host" certificate**

Current: implementation exists, verification blocked pending sandbox credentials.

---

## Reference Quick Links

- NRCES FHIR IG: `https://nrces.in/ndhm/fhir/r4/`
- ABDM Sandbox: `https://sandbox.abdm.gov.in/`
- Backend: `services/backend/abdm/callbacks.go`, `security.go`
