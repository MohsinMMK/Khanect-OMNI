# Phase 04: Pilot Hardening — Research Document

**Date:** 2026-04-16  
**Status:** Ready for Planning  
**Goal:** Answer "What do I need to know to PLAN this phase well?"

---

## Executive Summary

Phase 04 delivers production readiness for real hospital traffic through three success criteria:

1. **Node failure resilience:** Platform survives a simulated DOKS worker node failure with <2 min downtime (web + backend + database tiers).
2. **ABDM callback verification:** HMAC/ECDSA signature verification is proven correct via integration tests with known secrets (live sandbox blocked).
3. **LiveKit physical device stability:** 5-minute stable call on a physical Android 12+ device using an EAS development build.

This document researches the implementation approach, tools, risks, and recommended plans for each criterion.

---

## 1. Node Drain Simulation on DOKS BLR1

### 1.1 Current Infrastructure Topology

| Component | Namespace | Replicas | Notes |
|-----------|-----------|----------|-------|
| Web (TanStack Start) | `apps-staging` / `apps-production` | 2 | `readinessProbe` at `/api/ready`, `livenessProbe` at `/api/health` |
| Backend (Go Encore) | `apps-staging` / `apps-production` | 2 | `readinessProbe` + `livenessProbe` at `/__encore/healthz` |
| Database (CloudNativePG) | `supabase` | **1** (staging) / TBD (prod) | `khanect-pg` cluster; prefers `system` node pool |
| Redis | `data` | StatefulSet | Session/cache state |
| LiveKit | `voice-staging` / `voice` | 1 (staging) / 2 (prod) | **Excluded** from 2-min SLA per D-03 |

**Critical insight:** The current `cloudnative-pg.yaml` specifies `instances: 1` for staging. For a meaningful node-drain test that includes database failover, we must confirm the **production** CloudNativePG cluster runs with ≥2 instances (primary + replica). If production also runs with 1 instance, database failover becomes pod reschedule rather than true failover, and the SLA becomes a test of pod restart time, not database HA.

### 1.2 Best Practices for Node Drain Simulation

**Canonical tool:** `kubectl drain` — the officially recommended, non-destructive method for simulating node failure in Kubernetes.

**Why `kubectl drain` over Chaos Monkey frameworks:**
- No additional dependencies (Litmus, Chaos Mesh) to install on DOKS.
- Predictable and reversible: `kubectl drain` + `kubectl uncordon`.
- Matches real-world node maintenance scenarios.
- Sufficient for validating the <2 min SLA without over-engineering.

**Recommended drain flags:**
```bash
kubectl drain <node-name> \
  --ignore-daemonsets \
  --delete-emptydir-data \
  --force \
  --grace-period=30 \
  --timeout=120s
```

**Node selection strategy:**
1. List all worker nodes: `kubectl get nodes -l !node-role.kubernetes.io/control-plane`
2. Identify a node that hosts **all three in-scope tiers**: web pods, backend pods, **and** the CloudNativePG primary.
3. **Exclude** the node running the synthetic monitoring script (decision D-14).
4. If no single node hosts all three, drain the node hosting the database primary + at least one of web/backend.

### 1.3 Expected Kubernetes Behavior During Drain

1. **Pod eviction** begins with `grace-period=30s`.
2. **Deployments** (web, backend) reschedule pods to surviving nodes. With `replicas: 2` and `RollingUpdate` (`maxUnavailable: 0` in production overlay), at least one pod should remain ready if the second replica is on a different node.
3. **CloudNativePG** triggers failover if the primary is on the drained node. The operator promotes the replica to primary and updates the `khanect-pg-rw` service endpoint.
4. **Service endpoints** update as new pods pass readiness probes.

### 1.4 Database-Specific Considerations

**CloudNativePG failover behavior:**
- Failover is automatic when the primary pod is deleted/evicted.
- The standby replica is promoted.
- Applications using the `khanect-pg-rw` service will experience a brief connection interruption while the endpoint updates.
- **Connection pooling** (if any) must handle reconnection. Verify if PgBouncer or similar is in use.

**If production DB is single-instance:**
- The "failover" is actually a pod reschedule to another node.
- DigitalOcean block storage (`do-block-storage`) must detach from the old node and attach to the new node.
- This detach/attach cycle can take **30–90 seconds**.
- Total downtime could approach or exceed 2 minutes, making the SLA at risk.

**Recommendation:** Before executing the drain test, verify the production CNPG instance count. If it is 1, either:
- (a) Scale CNPG to 3 instances before the test (best practice for HA), or
- (b) Accept that the test validates "reschedule tolerance" rather than true failover, and set expectations accordingly.

---

## 2. Synthetic Monitoring for Downtime Measurement

### 2.1 Measurement Definition

Per decision D-13:
> Downtime is defined as the continuous window from the first failed request to the last failed request before all services are healthy again.

This is **not** per-service downtime; it is the *platform-wide* downtime experienced by a synthetic client.

### 2.2 Tool Comparison: k6 vs curl Loop

| Factor | k6 | curl Loop (Bash/PowerShell) |
|--------|-----|------------------------------|
| **Availability** | Must be installed; not confirmed on Hostinger VPS runners | `curl` is universally available on Linux/macOS; PowerShell has `Invoke-RestMethod` on Windows |
| **Ease of scripting** | Requires a JS script | One-liner with timestamped logging |
| **Evidence quality** | Built-in summary metrics, percentiles, export formats | Requires manual log parsing for summary |
| **Granularity** | Configurable VUs and check intervals | Simple interval-based polling |
| **Complexity** | Overkill for a single-endpoint health poll | Perfectly adequate for this scope |

**Recommendation:** Use a **curl-based bash script** running from a host *outside* the drained node (e.g., the Hostinger VPS runner or a local admin machine with `kubectl` access). It is simpler, has zero dependency risk, and produces timestamped logs that are easy to archive.

### 2.3 Endpoints to Poll

Based on D-12 and existing probe configurations:

| Endpoint | Purpose | Expected Healthy |
|----------|---------|------------------|
| `https://omni.khanect.com/` (or staging equivalent) | Web root — validates TanStack Start is serving | 200 |
| `https://api.khanect.com/__encore/healthz` | Backend health — validates Encore Go is ready | 200 |
| *(Optional)* `https://db.khanect.com/` or a Supabase edge function | Database connectivity — but this is already implied by the backend health check and web `/api/ready` probe | 200 |

**Important:** The web deployment's `readinessProbe` already checks Supabase connectivity (`/api/ready`). The backend's `__encore/healthz` already validates the service is up. Polling these two endpoints is sufficient to measure user-facing downtime.

If we want to explicitly measure database recovery independently, we can add a lightweight SQL ping via `psql` or a known server function. However, the 2-minute SLA is about *platform* downtime, so the two HTTP endpoints above are the right abstraction.

### 2.4 Measurement Script Pattern

```bash
#!/bin/bash
# run-downtime-monitor.sh

WEB_URL="https://omni.khanect.com/"
BACKEND_URL="https://api.khanect.com/__encore/healthz"
LOG_FILE="downtime-$(date +%Y%m%d-%H%M%S).log"
INTERVAL=5

echo "timestamp,web_status,backend_status" > "$LOG_FILE"

while true; do
  web_status=$(curl -s -o /dev/null -w "%{http_code}" --max-time 3 "$WEB_URL" || echo "000")
  backend_status=$(curl -s -o /dev/null -w "%{http_code}" --max-time 3 "$BACKEND_URL" || echo "000")
  echo "$(date -Iseconds),$web_status,$backend_status" >> "$LOG_FILE"
  sleep $INTERVAL
done
```

**Evidence capture:** The log file is archived to `.planning/phases/04-pilot-hardening/evidence/` per D-14.

**Post-test analysis:** A simple script parses the log to find the first and last row where either status ≠ 200:
```bash
awk -F, 'NR>1 && ($2 != 200 || $3 != 200) {if (!start) start=$1; end=$1} END {print "Downtime from", start, "to", end}' downtime-*.log
```

### 2.5 Timing Expectations

| Phase | Expected Duration | Notes |
|-------|-------------------|-------|
| Pod eviction grace period | 0–30s | `terminationGracePeriodSeconds` |
| Web pod reschedule + readiness | 10–40s | Depends on image pull cache |
| Backend pod reschedule + readiness | 10–40s | Encore starts quickly |
| CloudNativePG failover | 15–60s | If multi-instance; longer if single-instance |
| **Total estimated downtime** | **30–90s** | Well under 2-min SLA if replicas are distributed |

---

## 3. ABDM Callback HMAC/ECDSA Testing in Go

### 3.1 Current Implementation

- `services/backend/abdm/security.go` implements `SecurityManager` with:
  - `verifyHMACSignature(body, signature)` — HMAC-SHA256 using `clientSecret`
  - `verifyECDSASignature(body, signature)` — ECDSA signature verification using a configured public key
  - `VerifyRequestAuthenticity(r, body)` — extracts signature header, delegates to the above
  - `CallbackAuthMiddleware` — raw HTTP middleware for non-Encore callback routes

- `services/backend/abdm/callbacks.go` — Encore raw APIs (`/abdm/callback/hip/consent`, `/abdm/callback/hip/data`, `/abdm/callback/hiu/notify`) call `s.security.VerifyRequestAuthenticity(req, body)`.

- `services/backend/abdm/callback_integration_test.go` — Existing tests use `NewSecurityManager("secret", false)` (verification disabled). **No tests currently exercise the verification paths.**

### 3.2 Testing Strategy: Table-Driven Tests with Known Secrets

Per decisions D-04 and D-05, we must build integration tests with hardcoded test secrets that exercise both HMAC and ECDSA paths, and prove that invalid/missing signatures are rejected with 403 (or 401/403 depending on the code path).

**Test file to create:** `services/backend/abdm/security_test.go` (or extend `callback_integration_test.go`)

**Recommended table-driven cases:**

| Name | `enableVerification` | Public Key Set | Signature Provided | Signature Valid | Expected Result |
|------|----------------------|----------------|--------------------|-----------------|-----------------|
| `verification_disabled` | false | — | — | — | `nil` (allow) |
| `valid_hmac` | true | No | `X-Signature` | Yes | `nil` |
| `invalid_hmac` | true | No | `X-Signature` | No | `INVALID_SIGNATURE` error |
| `valid_ecdsa` | true | Yes | `X-Signature` | Yes | `nil` |
| `invalid_ecdsa` | true | Yes | `X-Signature` | No | `INVALID_SIGNATURE` error |
| `missing_signature` | true | No | None | — | `MISSING_SIGNATURE` error |
| `malformed_signature_base64` | true | No | `X-Signature` | Invalid base64 | `invalid signature encoding` |
| `wrong_header_name` | true | No | `X-Other-Signature` | Valid HMAC | `MISSING_SIGNATURE` error |

### 3.3 How to Generate Known Test Secrets

**HMAC test secret:** Any hardcoded string, e.g., `test-abdm-client-secret-12345`.

**ECDSA test key pair:** Generate once in Go test setup (or as a static PEM string) using `ecdsa.GenerateKey(elliptic.P256(), rand.Reader)`.

```go
// In test setup
privKey, pubKey, err := abdm.GenerateKeyPair()
pemKey, err := abdm.ExportPublicKeyToPEM(pubKey)

sm := abdm.NewSecurityManager("test-secret", true)
sm.SetCallbackPublicKey(pemKey)

body := []byte(`{"requestId":"test-123"}`)
hash := sha256.Sum256(body)
r, s, err := ecdsa.Sign(rand.Reader, privKey, hash[:])
sigBytes := append(r.Bytes(), s.Bytes()...)
validECDSASig := base64.StdEncoding.EncodeToString(sigBytes)
```

**Important:** The ECDSA signature in `security.go` expects raw R||S concatenation with length `2*curveOrderLen`. The test must replicate this exactly.

### 3.4 Testing the Full Callback Handlers

In addition to unit tests for `SecurityManager`, we should add **handler-level integration tests** that verify:

1. A valid HMAC-signed request to `HandleHIPConsent` returns 200/OK.
2. An invalid HMAC-signed request returns `PermissionDenied` (403).
3. A missing signature returns `PermissionDenied`.

These tests should use `httptest.NewRequest` and a mock repository (pattern already established in `callback_integration_test.go`), but with `security: NewSecurityManager("test-secret", true)`.

### 3.5 Edge Cases to Cover

- **Signature header precedence:** `X-Signature` > `X-HIP-Signature` > `X-HIU-Signature`. Test that the extractor picks the right one.
- **Empty body:** HMAC of empty byte slice is still valid if computed correctly.
- **URL-safe vs standard base64:** ABDM uses standard base64 (`StdEncoding`). Ensure the test does not accidentally use `RawURLEncoding`.
- **ECDSA signature length mismatch:** If `sigBytes` length ≠ `2*curveOrderLen`, `verifyECDSASignature` returns "invalid signature length". Test this.

### 3.6 Deferred: Live Sandbox Smoke Test

The existing script `scripts/abdm/verify-callback-reachability.mjs` is blocked on sandbox credentials. Per D-06, when credentials arrive, run this script manually. It is **not** part of the phase 04 implementation plan.

---

## 4. LiveKit EAS Build for Android

### 4.1 Current State

| Prerequisite | Status |
|--------------|--------|
| Mobile voice UI | Done (`apps/mobile-patient/src/app/voice-call.tsx`, `VoiceContext`, `useVoiceRoom`) |
| Backend agent code | Done (`services/backend/agent/livekit_*.go`) |
| LiveKit staging server | Deployed on DOKS BLR1 (`voice-staging.khanect.com`, LB `144.126.252.205`) |
| LiveKit production server | **NOT deployed** — pending DNS + node firewall + secrets |
| EAS workflow config | Exists (`eas.json` in both mobile apps) |
| Expo dev client build | **NOT BUILT** |
| Physical Android device | **NEEDED** |

### 4.2 EAS Build Configuration

Both `apps/mobile-patient/eas.json` and `apps/mobile-staff/eas.json` have:

```json
{
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal",
      "android": { "buildType": "apk" },
      "ios": { "simulator": true }
    }
  }
}
```

**Command to build the development APK:**
```bash
cd apps/mobile-patient
pnpm exec eas build --platform android --profile development
```

This produces an APK with `expo-dev-client` embedded, which is **required** because WebRTC is not supported in Expo Go.

### 4.3 Testing Prerequisites

Per `docs/operations/voice/phase-20-android-checklist.md` and decision D-08:

- **Device:** Android 12+ (API 31+), 4GB+ RAM
- **Microphone and speakers:** Working and accessible
- **Network:** Wi-Fi minimum; 4G testing is a bonus but not required for the 5-minute stability test
- **Screen recording:** Enabled to capture evidence
- **Environment:**
  - LiveKit staging must be accessible from the device (public IP `144.126.252.205` or DNS `voice-staging.khanect.com`)
  - Backend must be running with LiveKit config pointing to staging
  - STT/TTS (Sarvam) credentials must be valid

### 4.4 The 5-Minute Stability Test

**Scope:** Per decision D-08 and D-09, the phase 04 success criterion is specifically:
> 5-minute stable call on physical Android 12+ device

This is **not** the full Phase 20 checklist. We do not need to test Hindi, Telugu, escalation flows, emergency detection, or network switching for Phase 04.

**Recommended test procedure:**
1. Install the EAS development build APK on the Android device.
2. Log in as a test patient in a tenant with voice enabled.
3. Start a voice session.
4. Keep the call active for **5 minutes** (either with natural speech or by letting the agent prompt idle).
5. Verify:
   - Connection remains active for the full 5 minutes.
   - No disconnect/reconnect cycles.
   - Audio quality is acceptable (agent voice is audible).
   - Call can be ended gracefully.
6. Record the session and archive the video.

### 4.5 Blockers to Resolve Before Testing

1. **LiveKit production DNS:** `voice.khanect.com` is not yet pointed to the ingress LB (`152.42.157.165`). For Phase 04, staging (`voice-staging.khanect.com`) is sufficient.
2. **DOKS node firewall:** UDP 50000-60000 must be open for WebRTC media. The staging LB is provisioned, but the node-level firewall might still block UDP traffic.
3. **LiveKit secrets:** `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` are empty in GitHub Secrets and K8s. Staging values file has a hardcoded test key pair; production values have placeholders.
4. **Physical device access:** If no device is available, this becomes a hard blocker.
5. **Sarvam credentials:** Unverified. If STT/TTS fails, the call cannot be fully validated.

---

## 5. Risks and Blockers Summary

| Area | Risk / Blocker | Severity | Mitigation |
|------|----------------|----------|------------|
| **Node Drain** | CloudNativePG production may be single-instance (`instances: 1`), making true failover impossible and the <2 min SLA risky. | High | Verify production CNPG config before test; scale to 3 instances if needed. |
| **Node Drain** | All replicas of web/backend might be co-located on the same node. | Medium | Check pod distribution with `kubectl get pods -o wide` before drain; use `podAntiAffinity` if needed. |
| **Node Drain** | No automated script exists for the drain + measure + archive workflow. | Low | Write a bash script that orchestrates drain, monitoring, and log capture. |
| **ABDM Tests** | No existing tests cover `enableVerification=true`. | Low | Create new `security_test.go` and update callback integration tests. |
| **ABDM Tests** | ECDSA signature format might differ from real ABDM sandbox. | Medium | Document the assumed format (raw R\|\|S) and note the limitation for when live credentials arrive. |
| **LiveKit Android** | Physical Android device may not be available. | **High** | Procure device early; if unavailable, defer this criterion. |
| **LiveKit Android** | DOKS node firewall blocking UDP 50000-60000. | High | Open firewall rules before build; test connectivity with `nc -u` from the device. |
| **LiveKit Android** | Sarvam STT/TTS credentials invalid or rate-limited. | Medium | Validate Sarvam keys with a simple curl test before the 5-minute call. |
| **LiveKit Android** | Expo dev build fails due to native dependency issues. | Low | Build early; fix any `eas build` errors in advance of test day. |

---

## 6. Recommended Approach for Each Success Criterion

### Criterion 1: Platform survives simulated node failure with <2 min downtime

**Plan recommendation:**
1. **Pre-flight check:**
   - Verify production CNPG has ≥2 instances.
   - Verify web/backend pods are distributed across ≥2 nodes.
2. **Create a repeatable bash script** (`scripts/pilot/node-drain-test.sh`) that:
   - Accepts a target node name and environment (staging/production).
   - Starts the curl-based monitor in the background.
   - Executes `kubectl drain` with appropriate flags.
   - Waits for all pods to be `Ready` again.
   - Runs `kubectl uncordon`.
   - Parses the monitor log and prints downtime duration.
   - Archives the log to `.planning/phases/04-pilot-hardening/evidence/`.
3. **Run first on staging** to validate the script and timing.
4. **Run on production** during a maintenance window, with rollback plan ready.

### Criterion 2: ABDM callback HMAC verification passes against live sandbox

**Plan recommendation:**
1. Since live sandbox is **blocked**, redefine the criterion for Phase 04:
   > "ABDM callback HMAC and ECDSA verification paths are fully tested with known secrets, and invalid signatures are rejected."
2. **Implement tests:**
   - `services/backend/abdm/security_test.go` — table-driven unit tests for `SecurityManager`.
   - Update `callback_integration_test.go` — handler-level tests with `enableVerification=true`.
3. **Run `go test ./abdm/...`** and verify all new tests pass.
4. **Document the gap:** Leave a runbook note that live sandbox smoke testing (`scripts/abdm/verify-callback-reachability.mjs`) is pending credentials and belongs to a follow-up task.

### Criterion 3: 5-minute LiveKit call is stable on physical Android and iOS devices

**Plan recommendation:**
1. **Narrow the scope** per decision D-07:
   > "Android only via EAS build. iOS testing is deferred."
2. **Pre-requisites:**
   - Confirm UDP firewall rules are open on DOKS.
   - Confirm Sarvam credentials are valid.
   - Confirm `voice-staging.khanect.com` resolves and the LB IP is reachable.
3. **Build:**
   - Run `eas build --platform android --profile development` for `mobile-patient`.
   - Install the APK on the physical device.
4. **Execute the 5-minute stability test** as described in §4.4.
5. **Capture evidence:** Screen recording + timestamped test notes archived to `.planning/phases/04-pilot-hardening/evidence/`.

---

## 7. Cross-Cutting Concerns

### 7.1 Verification Before Completion

Per the `verification-before-completion` skill, no success claim can be made without fresh evidence:
- **Node drain:** Run the script, capture the log, and confirm downtime < 120 seconds.
- **ABDM tests:** Run `cd services/backend && go test ./abdm/...` and show 0 failures.
- **LiveKit Android:** Provide the screen recording and a signed test checklist.

### 7.2 TDD Alignment

Per the `test-driven-development` skill, the ABDM verification tests should be written first (failing), then the implementation (if any gaps are found), then verified green. The node drain and LiveKit tests are operational/exploratory rather than unit tests, so TDD does not strictly apply — but the ABDM Go code absolutely should follow red-green-refactor.

### 7.3 Evidence Archive Structure

```
.planning/phases/04-pilot-hardening/evidence/
├── node-drain-staging.log
├── node-drain-production.log
├── abdm-security-tests.log
├── livekit-android-5min-stability.mp4
└── index.md
```

---

## 8. References

- `.planning/phases/04-pilot-hardening/04-CONTEXT.md` — Phase decisions and boundaries
- `.planning/REQUIREMENTS.md` — PILOT-01 through PILOT-05
- `.planning/STATE.md` — Current project state (Phase 03 complete)
- `.planning/ROADMAP.md` — Phase 4 description
- `services/backend/abdm/security.go` — ABDM signature verification implementation
- `services/backend/abdm/callbacks.go` — ABDM callback handlers
- `services/backend/abdm/callback_integration_test.go` — Existing callback tests
- `infra/k8s/base/deployments.yaml` — Base K8s deployment patterns
- `infra/k8s/supabase/cloudnative-pg.yaml` — Database topology
- `infra/livekit/values.staging.yaml` — LiveKit staging config
- `docs/operations/voice/livekit-production-runbook.md` — LiveKit deployment status
- `docs/operations/voice/phase-20-android-checklist.md` — Android validation scenarios
- `docs/operations/abdm/phase-21-callback-smoke.md` — ABDM callback smoke test docs
