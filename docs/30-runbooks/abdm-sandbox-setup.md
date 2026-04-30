# ABDM Sandbox Setup Runbook

**Purpose:** Configure and verify ABDM (Ayushman Bharat Digital Mission) integration against the government sandbox environment.

**Scope:** Backend service (`services/backend/abdm/`)

---

## Prerequisites

- ABDM sandbox account at `https://sandbox.abdm.gov.in/applications/Home/signup_form`
- Client ID and Client Secret from the sandbox portal
- PEM-encoded ECDSA public key for callback signature verification (provided by NHA)
- Publicly reachable callback URL (ngrok for local dev, production URL for deployed)

---

## Step 1: Obtain Sandbox Credentials

1. Register at [ABDM Sandbox](https://sandbox.abdm.gov.in/applications/Home/signup_form)
2. Complete KYC verification
3. Create a new application/integration
4. Note down:
   - **Client ID**
   - **Client Secret**
   - **HIP ID** (if registering as Health Information Provider)
   - **HIU ID** (if registering as Health Information User)

---

## Step 2: Configure Environment Variables

Set the following environment variables:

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

For production, change:
- `ABDM_GATEWAY_URL` to production gateway
- `ABDM_CM_SUFFIX` to `@abdm`

---

## Step 3: Expose Callback URLs

ABDM sandbox sends callbacks to your registered URL. For local development:

```bash
# Install ngrok
npm install -g ngrok

# Expose local Encore dev server
ngrok http 9400

# Set the HTTPS URL as callback base
export ABDM_CALLBACK_BASE_URL="https://your-ngrok-url.ngrok.io"
```

Callback endpoints (must be reachable from sandbox):
- `POST /abdm/callback/hip/consent` — HIP consent notifications
- `POST /abdm/callback/hip/data` — HIP data requests
- `POST /abdm/callback/hiu/notify` — HIU notifications
- `POST /abdm/callback/gateway/error` — Gateway error callbacks

---

## Step 4: Verify Configuration

### Health Check

```bash
curl https://your-server.com/abdm/health
```

Expected response:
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

### Run E2E Tests

```bash
# Set sandbox credentials
export ABDM_SANDBOX_CLIENT_ID="..."
export ABDM_SANDBOX_CLIENT_SECRET="..."
export ABDM_SANDBOX_CALLBACK_KEY="..."
export ABDM_CALLBACK_BASE_URL="..."

# Run E2E tests
cd services/backend
encore test -tags=e2e_sandbox ./abdm/... -v
```

---

## Step 5: Test Consent Flow

1. **Link ABHA:** Use the patient workspace to link a patient's ABHA number
2. **Request Consent:** Initiate consent request via dashboard
3. **Verify Callback:** Check that ABDM sandbox sends consent notification to your callback URL
4. **Verify Signature:** Ensure callback signature validation passes
5. **Grant Consent:** Approve consent in ABDM sandbox portal
6. **Verify Data Push:** When data is requested, verify encrypted FHIR bundle is generated and pushed

---

## Troubleshooting

| Issue | Cause | Fix |
|-------|-------|-----|
| "signature verification failed" | Wrong callback public key | Verify `ABDM_CALLBACK_KEY` matches NHA-provided key |
| "tenant not found for patient" | Patient not linked | Link patient ABHA before requesting consent |
| "failed to initialize ABDM service" | Missing credentials | Check `ABDM_CLIENT_ID` and `ABDM_CLIENT_SECRET` |
| Callback not received | URL not reachable | Verify ngrok/production URL is accessible |
| "Consent not found" | Consent artifact missing | Ensure consent was requested and stored |

---

## API Versions

| Version | Status | Base URL |
|---------|--------|----------|
| v0.5 | Legacy (deprecated) | `/api/v0.5/` |
| v1.0 | Legacy (deprecated) | `/api/v1/` |
| **V3** | **Current standard** | `/api/hiecm/gateway/v3/` |

All new integrations must target **V3**.

---

## Security Notes

- Never commit sandbox credentials to git
- Use Encore secrets for `ABDMClientID` and `ABDMClientSecret`
- Rotate callback public keys when NHA updates them
- Enable callback verification in production (`ABDM_ENABLE_CALLBACK_VERIFY=true`)
- Mask ABHA numbers in all logs (already implemented in `SanitizeForLogging`)

---

**Last Updated:** 2026-04-30
