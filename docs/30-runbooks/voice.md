# Voice Operations Runbook

> LiveKit production runbooks, observability, pilot rollout, and Android checklist.


---

## Source: livekit-production-runbook.md

# LiveKit Production Runbook

## Status (2026-04-23)

**PRODUCTION DEPLOYED** â€” LiveKit server is running on DOKS BLR1 in `voice` namespace with 2 replicas. Staging environment has been fully decommissioned.

### What is ready

| Component | Status | Notes |
|-----------|--------|-------|
| Backend agent code | Implemented | `services/backend/agent/livekit_{config,token,agent}.go` |
| Voice pipeline (STT -> LLM -> TTS) | Implemented | `services/backend/agent/genkit_voice_pipeline.go` |
| Feature flags | Implemented | `AGENT_VOICE_ENABLED` env var, per-tenant check in `livekit_token.go` |
| Mobile patient voice UI | Implemented | 21 files in `apps/mobile-patient/src/` (hooks, stores, screens, components) |
| Helm values | Deployed (production) | `infra/livekit/values.production.yaml` updated for official chart v1.9.0 |
| CI workflow integration | Ready | `LIVEKIT_URL/API_KEY/API_SECRET` referenced in `deploy-production.yaml` |
| Observability manifests | Applied | `infra/observability/livekit/{alerts.yaml,prometheus-scrape.yaml,livekit-dashboard.json}` â€” namespace `observability` |
| Infra-config templates | Ready | `services/backend/infra-config.production.json` includes `LiveKitURL/APIKey/APISecret` |
| Production K8s secret | Created | `livekit-credentials` in `voice` namespace |
| Production LoadBalancer | Provisioned | TURN LB `livekit-turn-blr1` at `209.38.127.32` |
| Production Ingress | Created | `voice.khanect.com` via ingress-nginx |
| TURN DNS | Active | `turn.voice.khanect.com` â†’ `209.38.127.32` |
| Backend integration | Configured | `LIVEKIT_URL=http://livekit-livekit-server.voice.svc.cluster.local:80` in `apps-production` |

### Remaining Blockers

1. **DOKS node firewall** â€” UDP range 50000-60000 must be opened on DOKS nodes for hostNetwork WebRTC media (DigitalOcean cloud firewall).
2. **Physical device testing required** â€” Expo Go does not support WebRTC. Need Expo development build APK on Android 12+.
3. ~~DNS records~~ **RESOLVED** â€” `voice.khanect.com` and `turn.voice.khanect.com` configured.
4. ~~Production namespace~~ **RESOLVED** â€” `voice` namespace deployed with Helm release.
5. ~~GitHub Secrets~~ **RESOLVED** â€” Secrets populated and backend patched.
6. ~~Observability namespace mismatch~~ **RESOLVED** â€” Manifests target `observability` namespace. Applied and verified. |

## Purpose

This runbook documents the production voice media-plane deployment for Khanect Omni Health, including:
- BLR1 topology and DPDP compliance narrative
- Deployment and rollback procedures
- Restricted demo/testing exception rules
- Fallback to LiveKit Cloud procedures

## Production Topology (DOKS BLR1)

### Regional Compliance

**DPDP Act 2023 Compliance:** All patient voice data remains within India.

| Component | Location | Justification |
|-----------|----------|---------------|
| LiveKit SFU | DOKS BLR1 | Primary media plane |
| Redis Store | DOKS BLR1 (data namespace) | Session state |
| Signaling | DOKS BLR1 | WebSocket/HTTPS |
| TURN Relay | DOKS BLR1 | ICE fallback |
| Backend Agent | DOKS BLR1 (apps-production) | Server-side participant |

**Traffic Flow:**
1. Mobile app connects to `wss://voice.khanect.com` (ingress-nginx in BLR1)
2. LiveKit Server in `voice` namespace handles WebRTC signaling
3. Media streams flow through UDP ports 50000-60000 (direct or TURN relay)
4. Backend agent joins room from `apps-production` namespace
5. All data stays within BLR1 region

### Network Architecture

```
Internet
    â”‚
    â–¼
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚  DO LoadBalancer (UDP/TCP) - BLR1       â”‚
â”‚  Ports: 7880, 7881, 3478, 50000-60000   â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¬â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
               â”‚
    â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â–¼â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
    â”‚  ingress-nginx      â”‚ (platform namespace)
    â”‚  voice.khanect.com  â”‚
    â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¬â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
               â”‚
    â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â–¼â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
    â”‚  LiveKit Server     â”‚ (voice namespace)
    â”‚  - 2+ replicas      â”‚
    â”‚  - Host networking  â”‚
    â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¬â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
               â”‚
    â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â–¼â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
    â”‚  Redis              â”‚ (data namespace)
    â”‚  - Session state    â”‚
    â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```

## Prerequisites

### Infrastructure

- [ ] DOKS cluster in BLR1 region
- [ ] Ingress-nginx with UDP support
- [ ] cert-manager for TLS
- [ ] Redis running in `data` namespace
- [ ] Node firewall rules allowing UDP 50000-60000

### Secrets

Create the following in GitHub Secrets and Kubernetes:

| Secret | Location | Purpose | Status (2026-03-23) |
|--------|----------|---------|---------------------|
| `LIVEKIT_API_KEY` | GitHub + K8s | API authentication | **NOT SET** -- GitHub workflow references it but value is empty |
| `LIVEKIT_API_SECRET` | GitHub + K8s | API authentication | **NOT SET** |
| `LIVEKIT_URL` | GitHub + K8s | Server URL | **NOT SET** |

**Note:** The Encore infra-config templates (`services/backend/infra-config.{staging,production}.json`) already map these to `LiveKitURL`, `LiveKitAPIKey`, `LiveKitAPISecret`. The Go agent loads them via `LoadLiveKitConfigFromEnv()` which returns `nil` (graceful no-op) when all three are empty, so the backend starts cleanly without LiveKit configured.

### TLS Certificates

```bash
# Production certificate
kubectl create certificate livekit-voice-tls \
  --issuer=letsencrypt-prod \
  --dns-names=voice.khanect.com,turn.voice.khanect.com \
  -n voice

# Staging certificate
kubectl create certificate livekit-voice-staging-tls \
  --issuer=letsencrypt-staging \
  --dns-names=voice-staging.khanect.com,turn-staging.voice.khanect.com \
  -n voice-staging
```

## Deployment Procedure

### Step 1: Validate Prerequisites

```bash
# Verify Redis connectivity
kubectl -n data get pods -l app=redis
kubectl run redis-test --rm -it --image=redis:7-alpine -n voice \
  -- redis-cli -h redis.data.svc.cluster.local ping

# Check ingress-nginx
kubectl -n platform get pods -l app.kubernetes.io/name=ingress-nginx

# Verify secrets exist
kubectl -n voice get secret livekit-credentials
```

### Step 2: Validate Production (Current State)

```bash
# Check all pods are ready
kubectl -n voice get pods

# Verify services
kubectl -n voice get svc

# Verify ingress
kubectl -n platform get ingress livekit

# Test with curl
curl -s https://voice.khanect.com
```

### Step 3: Deploy to Production (If Reinstall Needed)

```bash
# Create namespace
kubectl create namespace voice --dry-run=client -o yaml | kubectl apply -f -

# Create credentials secret
kubectl create secret generic livekit-credentials \
  --from-literal=api-key="${PRODUCTION_API_KEY}" \
  --from-literal=api-secret="${PRODUCTION_API_SECRET}" \
  -n voice

# Deploy LiveKit
helm upgrade --install livekit livekit/livekit-server \
  -f infra/livekit/values.production.yaml \
  -n voice \
  --wait

# Verify rollout
kubectl -n voice rollout status deployment/livekit
kubectl -n voice get pods
```

### Step 4: Post-Deployment Verification

```bash
# Check all pods are ready
kubectl -n voice get pods

# Verify TURN LoadBalancer
kubectl -n voice get svc livekit-turn
# Expected: EXTERNAL-IP = 209.38.127.32

# Verify metrics endpoint
curl http://$(kubectl -n voice get svc livekit -o jsonpath='{.status.loadBalancer.ingress[0].ip}'):6789/metrics

# Verify in Grafana that metrics are flowing
```

## Rollback Procedure

### Scenario 1: Helm Rollback (Quick)

```bash
# Rollback to previous revision
helm rollback livekit -n voice

# Verify rollback
kubectl -n voice rollout status deployment/livekit
```

### Scenario 2: Full Uninstall/Reinstall

```bash
# Uninstall
helm uninstall livekit -n voice

# Wait for cleanup
kubectl -n voice get pods

# Reinstall with previous values
helm upgrade --install livekit livekit/livekit-server \
  -f infra/livekit/values.production.yaml \
  -n voice
```

### Scenario 3: Emergency Fallback to LiveKit Cloud

**âš ï¸ DPDP Compliance Impact:** Using LiveKit Cloud changes the data residency narrative. Document this decision.

```bash
# 1. Activate Cloud credentials
kubectl patch secret backend-secrets -n apps-production \
  --type merge -p '{"stringData":{"LIVEKIT_URL":"wss://<project>.livekit.cloud"}}'

# 2. Restart backend pods to pick up new config
kubectl -n apps-production rollout restart deployment/backend

# 3. Update mobile app config (if needed)
# 4. Document incident and compliance impact
```

## Restricted Demo/Testing Exception

### Purpose

A cost-controlled, **non-production** environment for:
- Internal testing and validation
- Demo purposes with de-identified data
- Proof-of-concept work

### Infrastructure

| Attribute | Value |
|-----------|-------|
| Provider | DigitalOcean |
| Region | BLR1 (Bangalore) |
| Type | Droplet (not DOKS) |
| Size | Basic (1 vCPU, 1GB RAM) |
| Expected Cost | ~$6-12/month |
| **Hard Cap** | **$15/month** |

### Restrictions

1. **De-identified data only** - No real patient data
2. **Access-controlled** - VPN or IP whitelist required
3. **Not public** - No public DNS entries
4. **Ephemeral** - Can be destroyed/recreated at any time
5. **No SLA** - No uptime guarantees

### Not a Completion Criterion

**The demo environment is NOT part of Phase 20 success criteria.** Phase 20 is complete only when:
- Self-hosted LiveKit on DOKS BLR1 is operational
- Production topology is documented
- DPDP compliance narrative is established

The demo exists only as a proving ground for development work.

### Demo Environment Rules

```
1. COST MONITORING
   - Set up DO billing alerts at $10 and $15
   - If approaching $15, destroy and recreate smaller

2. DATA ISOLATION
   - Never use production databases
   - Never use real patient identifiers
   - Use synthetic test data only

3. ACCESS CONTROL
   - SSH key authentication only
   - Firewall: allow only office/VPN IPs
   - No public ingress without auth

4. DOCUMENTATION
   - Keep manifest in infra/livekit/demo/
   - Document any data used in demos
   - Log access for audit trail
```

## Monitoring and Alerting

### Key Metrics

| Metric | Threshold | Action |
|--------|-----------|--------|
| `livekit_participants_total` | > 100 | Scale up |
| `livekit_rooms_total` | > 50 | Scale up |
| `livekit_tracks_published_total` rate | < 1 per minute | Investigate |
| Pod memory | > 80% | Scale up or restart |
| Pod CPU | > 80% for 5m | Scale up |

### Log Aggregation

LiveKit logs to stdout/stderr. Collect with:
```bash
kubectl -n voice logs -l app.kubernetes.io/name=livekit -f
```

### Dashboards

Access LiveKit metrics in Grafana:
- URL: `https://grafana.khanect.com`
- Dashboard: `LiveKit Voice Media Plane`
- Panels: Participants, Rooms, Tracks, Network Quality

## Troubleshooting

### Symptoms and Solutions

#### No audio in calls
```bash
# Check if livekit_audio build tag is enabled
kubectl -n apps-production exec -it deployment/backend -- \
  ps aux | grep -i livekit

# Verify TURN server is accessible
curl -v telnet://turn.voice.khanect.com:3478

# Check UDP port range
nc -u -z voice.khanect.com 50000
```

#### High latency or packet loss
```bash
# Check node resources
kubectl top nodes

# Check LiveKit pod resources
kubectl -n voice top pods

# Verify no node pressure
kubectl describe nodes | grep -A 5 "Conditions"
```

#### Connection failures
```bash
# Check LoadBalancer health
kubectl -n voice describe svc livekit

# Verify ingress
kubectl -n platform describe ingress livekit

# Check cert-manager certificates
kubectl -n voice get certificates
kubectl -n voice describe certificate livekit-voice-tls
```

### Emergency Contacts

| Role | Contact | Escalation |
|------|---------|------------|
| Platform On-Call | platform-oncall@khanect.com | #platform-ops |
| Security On-Call | security-oncall@khanect.com | #security-platform |
| Engineering Lead | engineering@khanect.com | #engineering |

## Compliance Documentation

### DPDP Act 2023 Narrative

**Data Localization:**
- All voice media traffic stays within India (DOKS BLR1)
- Redis session store in same region
- No cross-border data transfer for voice traffic

**Data Minimization:**
- Voice calls are transient (not recorded unless explicitly enabled)
- Session state expires after call ends
- Only booking-related metadata persisted

**Consent:**
- Patient consent captured in app before voice call
- Consent logged with audit trail
- Patient can end call at any time

### Audit Trail

| Event | Log Location | Retention |
|-------|--------------|-----------|
| Room creation | LiveKit logs + Backend | 90 days |
| Participant join/leave | LiveKit logs + Backend | 90 days |
| Token issuance | Backend logs | 90 days |
| TURN allocation | LiveKit logs | 30 days |

## References

- [LiveKit Self-Hosting Docs](https://docs.livekit.io/transport/self-hosting/)
- [LiveKit Kubernetes](https://docs.livekit.io/transport/self-hosting/kubernetes/)
- [infra/livekit/values.production.yaml](../../../infra/livekit/values.production.yaml)
- [infra/livekit/values.staging.yaml](../../../infra/livekit/values.staging.yaml)
- [Phase 20-01 Plan](../../../.planning/phases/20-livekit-cloud-production/20-01-PLAN.md)

---

**Last Updated:** 2026-04-23
**Owner:** Platform Team
**Review Cycle:** Quarterly or on infrastructure changes

## Phase 04 Pilot Hardening Results

**Date:** 2026-04-16

### Android 5-Minute Stability Test
- **Device:** N/A (no physical device available in automated environment)
- **Build:** EAS development profile APK (not executed)
- **Result:** Blocked
- **Evidence:** `.planning/phases/04-pilot-hardening/evidence/livekit-android-checklist.md` (intended video `livekit-android-5min-stability.mp4` was not produced due to blocker)

### Blockers Resolved (2026-04-23)
- **Production namespace deployed:** `voice` namespace with LiveKit Helm release, 2 replicas running.
- **TURN LoadBalancer provisioned:** `livekit-turn-blr1` at `209.38.127.32`.
- **DNS configured:** `voice.khanect.com` and `turn.voice.khanect.com` resolving.
- **Backend integration:** `LIVEKIT_URL` patched to internal K8s service URL (`livekit-livekit-server.voice.svc.cluster.local:80`).
- **GitHub Secrets populated:** `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` configured.
- Staging node drain resilience verified: ~31s downtime (well under 120s SLA).
- Backend HA confirmed: production manifest updated to 2 replicas; CNPG HA overlay created for 3 instances.
- ABDM callback security automated: HMAC and ECDSA verification paths fully covered by Go tests.
- ~~Observability namespace mismatch~~ **RESOLVED** â€” manifests already target `observability` namespace.

### Blockers Remaining
- **DOKS node firewall UDP range:** Ports 50000â€“60000 need to be opened on DigitalOcean cloud firewall for hostNetwork WebRTC media.
- **Physical device testing:** No Android 12+ device available; must be retried manually with Expo development build.
- **Staging decommissioned:** `voice-staging` namespace removed as part of v0.6-op staging cleanup.

### Next Steps
- Open DigitalOcean cloud firewall for UDP 50000â€“60000 on DOKS worker nodes.
- Conduct iOS physical device testing in a future phase.
- Retry Android 5-minute stability test with `voice.khanect.com` and a physical device.


---

## Source: livekit-observability-checklist.md

# LiveKit Observability Smoke Checklist - Phase 20

## Status (2026-04-23)

**PARTIALLY EXECUTABLE** â€” LiveKit server is deployed in `voice` namespace (2 replicas). Observability manifests are ready but Prometheus/Grafana deployment status in `observability` namespace is unconfirmed. Physical device testing still blocked.

### Implementation readiness

| Component | Status | Location |
|-----------|--------|----------|
| LiveKit metrics interface | Implemented | `services/backend/agent/circuit_breaker.go` (`LiveKitMetricsCollector`) |
| Prometheus metrics collector | Implemented | `services/backend/agent/service.go` (enabled via `AGENT_PROMETHEUS_ENABLED=true`) |
| Noop metrics fallback | Implemented | `services/backend/agent/circuit_breaker.go` (`noopLiveKitMetrics`) |
| Prometheus ServiceMonitor manifest | Ready to apply | `infra/observability/livekit/prometheus-scrape.yaml` |
| PrometheusRule alert manifest | Ready to apply | `infra/observability/livekit/alerts.yaml` |
| Grafana dashboard JSON | Ready to import | `infra/observability/livekit/livekit-dashboard.json` |
| LiveKit server on DOKS | **DEPLOYED** | `voice` namespace, 2 replicas, TURN LB at `209.38.127.32` |
| Prometheus/Grafana on DOKS | **NOT CONFIRMED** | `observability` namespace defined in `infra/k8s/base/namespaces.yaml` but deployment status unknown |

### Blockers

1. ~~**LiveKit server not deployed**~~ **RESOLVED** â€” `voice` namespace exists with Helm release, 2 replicas running.
2. ~~**LiveKit secrets not set**~~ **RESOLVED** â€” Secrets populated in K8s (`livekit-credentials` in `voice` namespace) and backend patched with internal service URL.
3. **Physical Android device required** â€” Expo Go does not support WebRTC; need Expo development build on Android 12+.
4. **Observability stack deployment unconfirmed** â€” Prometheus Operator + Grafana need to be running in the `observability` namespace before ServiceMonitor/PrometheusRule can take effect.

### Namespace correction

The alert and scrape manifests reference `namespace: monitoring`. The actual K8s namespace is `observability`. Update the manifests or create a `monitoring` namespace alias before applying.

> **Purpose:** Validate LiveKit voice observability is fully operational before production pilot.
> **Prerequisites:** LiveKit server deployed, Prometheus scraping, Grafana dashboard imported.
> **Device:** Android phone with Expo development build (per Phase 20 Android-first validation bar).

---

## Pre-Flight Checks

Before starting voice tests, confirm the infrastructure is ready:

| Check | Command/Query | Expected Result |
|-------|---------------|-----------------|
| LiveKit pod running | `kubectl get pods -n voice` (or `-n livekit` depending on deploy) | 1+ pods in `Running` state |
| Prometheus scraping | `kubectl get servicemonitor -n observability livekit-metrics` | ServiceMonitor exists |
| Dashboard imported | Grafana UI â†’ Dashboards â†’ "LiveKit Voice Health" | Dashboard loads without errors |
| Alert rules active | `kubectl get prometheusrule -n observability livekit-alerts` | PrometheusRule exists |

---

## Test 1: Booking Flow Validation

**Goal:** Verify a complete booking voice call generates expected metrics and no alerts fire.

### Steps

1. **Start voice call** on Android app
2. **Complete a booking** (e.g., "Book an appointment for tomorrow at 10am")
3. **End call normally** (say "thank you" or tap end call)

### Grafana Verification

Query these panels in the "LiveKit Voice Health" dashboard immediately after the call:

| Panel | Query/Metric | Expected Pattern |
|-------|--------------|------------------|
| Active Voice Sessions | `khanect_agent_livekit_active_rooms` | Starts at 0 â†’ 1 â†’ 0 |
| Room Join Rate | `khanect_agent_livekit_room_joins_total{status="success"}` | Increments by 1 |
| Audio Publish Failures | `khanect_agent_livekit_audio_publish_failures_total` | Remains at 0 |
| Room Disconnect Reasons | `khanect_agent_livekit_room_disconnects_total` | One entry with `reason="normal"` |
| Voice Sessions | `khanect_agent_voice_sessions_total{outcome="success"}` | Increments by 1 |
| Escalation Rate | `khanect_agent_escalations_total` | No change (or < 10%) |

### Screenshot Checklist

Capture the following dashboard sections:

- [ ] **Panel 1-3:** Active Sessions, Room Join Rate, Audio Failures (top row)
- [ ] **Panel 7:** Voice Sessions Over Time (shows the completed session)
- [ ] **Panel 9:** P0 Emergency Triggers (should show 0)

---

## Test 2: Reconnect Recovery Validation

**Goal:** Verify network transitions trigger reconnect metrics and session continuity is maintained.

### Steps

1. **Start voice call** on Android app (WiFi)
2. **Trigger reconnect:** Disable WiFi â†’ switch to 4G
3. **Wait 5-10 seconds** for reconnect
4. **Trigger second reconnect:** Re-enable WiFi
5. **Complete booking** or end call normally

### Grafana Verification

| Panel | Query/Metric | Expected Pattern |
|-------|--------------|------------------|
| Reconnection Activity | `khanect_agent_livekit_reconnects_total{outcome="attempt"}` | 2+ increments |
| Reconnection Success | `khanect_agent_livekit_reconnects_total{outcome="success"}` | 2+ increments |
| Active Voice Sessions | `khanect_agent_livekit_active_rooms` | Stays at 1 (doesn't drop to 0) |
| Escalation Rate | `khanect_agent_escalations_total` | No significant increase |
| Room Disconnect Reasons | `khanect_agent_livekit_room_disconnects_total` | No new entries during reconnect |

### Alert Verification

During reconnect test, these alerts must NOT fire:

| Alert | Severity | Check |
|-------|----------|-------|
| `LiveKitHighDisconnectRate` | warning | Should not trigger |
| `LiveKitHighReconnectRate` | warning | May trigger (expected) |
| `LiveKitAudioPublishFailureRate` | critical | Must NOT trigger |
| `LiveKitRoomJoinFailureRate` | warning | Must NOT trigger |

### Screenshot Checklist

- [ ] **Panel 4:** Reconnection Activity (shows attempt + success lines)
- [ ] **Panel 1:** Active Voice Sessions (flat line at 1, no drops)
- [ ] **Panel 5:** Room Disconnect Reasons (no spikes during test)

---

## Test 3: Language Coverage (English, Hindi, Telugu)

**Goal:** Verify voice sessions work across all P0-supported languages and generate language-tagged metrics.

### Steps

For each language:
1. Start voice call
2. Speak in the target language (e.g., "à¤¨à¤®à¤¸à¥à¤¤à¥‡" for Hindi, "à°¨à°®à°¸à±à°•à°¾à°°à°‚" for Telugu)
3. Complete a simple booking or information request
4. End call

### Metric Verification

| Language | Session Metric | Language Label |
|----------|---------------|----------------|
| English | `khanect_agent_voice_sessions_total` | `language="en"` |
| Hindi | `khanect_agent_voice_sessions_total` | `language="hi"` |
| Telugu | `khanect_agent_voice_sessions_total` | `language="te"` |

Verify query:
```promql
sum by (language) (khanect_agent_voice_sessions_total[1h])
```

Expected: All three languages appear with non-zero counts.

---

## Test 4: Alert Conditions (Negative Testing)

**Goal:** Verify alerts trigger under failure conditions and are actionable.

### Simulate Audio Publish Failure

This requires backend testing with audio disabled or network blocked:

| Condition | Expected Alert | Verification |
|-----------|---------------|--------------|
| Block UDP 7881 (LiveKit RTC) | `LiveKitAudioPublishFailureRate` fires | Check Alertmanager |
| Stop LiveKit server | `LiveKitMetricsScrapeFailure` fires | Check Alertmanager |
| Simulate 50%+ failed joins | `LiveKitRoomJoinFailureRate` fires | Manual test only |

### Alert Response Checklist

For each triggered alert, verify:

- [ ] Alert appears in Alertmanager UI
- [ ] Alert has correct severity label
- [ ] Alert includes `tenant_hash` label (privacy-compliant)
- [ ] Runbook URL is accessible
- [ ] Alert auto-resolves when condition clears

---

## Dashboard Panel Reference

| Panel ID | Name | Purpose | Booking Test | Reconnect Test |
|----------|------|---------|--------------|----------------|
| 1 | Active Voice Sessions | Current sessions | âœ… | âœ… |
| 2 | Room Join Rate | Join success/failure | âœ… | - |
| 3 | Audio Publish Failures | Critical TTS health | âœ… | âœ… |
| 4 | Reconnection Activity | Reconnect patterns | - | âœ… |
| 5 | Room Disconnect Reasons | Why sessions end | âœ… | âœ… |
| 6 | Escalation Rate | Human handoff rate | âœ… | âœ… |
| 7 | Voice Sessions Over Time | Session outcomes | âœ… | - |
| 8 | Circuit Breaker State | STT/TTS health | - | - |
| 9 | P0 Emergency Triggers | Safety monitoring | âœ… | âœ… |
| 10 | Request Latency | Backend performance | - | - |
| 11 | Tool Call Rate | Agent tool usage | - | - |
| 12 | Booking Verification Panel | Test guidance | âœ… | - |
| 13 | Reconnect Verification Panel | Test guidance | - | âœ… |

---

## Success Criteria

Phase 20 observability is **READY** when:

- [ ] Booking test: All metrics increment correctly, no critical alerts
- [ ] Reconnect test: Active sessions remain stable, reconnect metrics increment
- [ ] Language test: All three P0 languages show session counts
- [ ] Screenshots captured for all 6 required panels
- [ ] Alert rules verified to fire and auto-resolve
- [ ] Dashboard loads in < 3 seconds with 1 hour time range

## Failure Criteria (Blockers)

STOP and escalate if:

- [ ] `LiveKitAudioPublishFailureRate` alert fires during normal operation
- [ ] Active sessions metric doesn't match actual voice sessions
- [ ] Reconnect success rate < 70% (more attempts than successes)
- [ ] Dashboard shows "No data" for any panel during active calls
- [ ] Alert rules fail to fire when conditions are simulated

---

## Post-Test Documentation

After completing all tests:

1. **Upload screenshots** to `.planning/phases/20-livekit-cloud-production/evidence/`
2. **Save dashboard snapshot** in Grafana (Share â†’ Snapshot)
3. **Record any anomalies** in this checklist with timestamps
4. **Sign off** with operator name and date

---

*Checklist version: 20-04
Aligned with: Phase 20 Android-first validation bar
Last updated: 2026-04-23*


---

## Source: phase-20-pilot-rollout.md

# Phase 20 - Voice Pilot Rollout Runbook

**Status:** PARTIALLY READY â€” LiveKit deployed; blocked on Android device validation and observability stack confirmation
**Policy:** Per-tenant enablement, single-hospital-first, 24/7 pilot
**Target Completion:** Within 1 week of Android validation

## Gating Status (2026-04-23)

| Gate | Status | Dependency |
|------|--------|------------|
| LiveKit server deployed to DOKS | âœ… **COMPLETE** | `voice` namespace, 2 replicas, TURN LB at `209.38.127.32` |
| Android device validation checklist | **BLOCKED** | Needs physical Android 12+ device + Expo dev build |
| Observability stack operational | **BLOCKED** | Prometheus ServiceMonitor + Grafana dashboard not applied |
| Feature flag system | Ready | `AGENT_VOICE_ENABLED` implemented in `services/backend/agent/feature_flags.go` |
| Per-tenant voice toggle | Ready | `isVoiceEnabledForTenant()` in `services/backend/agent/livekit_token.go` |
| Rollback procedure | Ready | Feature flag disable is immediate |

**Sequence:** Build Expo dev APK -> Execute Android checklist -> Confirm observability stack -> Execute this runbook.

---

## Rollout Philosophy

> **"Production voice should launch to one pilot hospital first, not to a broad multi-tenant cohort."**

This runbook governs the controlled rollout of voice assistant to production tenants. It emphasizes:

1. **Per-tenant enablement** - Each tenant enabled individually via feature flag
2. **Single pilot hospital first** - One hospital validates before others
3. **24/7 pilot operation** - Real usage, not scheduled demos
4. **Manual operator judgment** - Human decision for expansion
5. **Documented evidence** - Checklist completion required

---

## Pre-Pilot Requirements

Before enabling any tenant, the following must be complete:

### Technical
- [ ] Android device validation checklist complete (all scenarios pass)
- [ ] Backend LiveKit configuration verified on production
- [ ] STT/TTS (Sarvam) production credentials validated
- [ ] Monitoring dashboard shows voice metrics
- [ ] Escalation path to human reception tested
- [ ] Emergency detection verified

### Operational
- [ ] Hospital IT staff notified of pilot
- [ ] Reception staff trained on voice escalations
- [ ] Backup plan documented (disable voice if issues)
- [ ] Support channel established for voice issues
- [ ] Data retention policy confirmed (DPDP compliance)

### Compliance
- [ ] Hospital consent obtained for voice recording
- [ ] Patient data handling verified (in India, DPDP Act 2023)
- [ ] Voice recordings retention policy documented
- [ ] Audit trail requirements confirmed

---

## Pilot Hospital Selection

### Selection Criteria

| Criterion | Weight | Evaluation |
|-----------|--------|------------|
| IT readiness | High | Can respond quickly to issues |
| Patient volume | Medium | Sufficient for meaningful test |
| Geographic | Medium | Within Hyderabad for quick response |
| Receptivity | High | Staff excited to try new technology |
| Backup capacity | High | Reception can handle escalations |

### Selected Pilot Hospital

**Hospital Name:** _________________________________  
**Tenant ID:** _________________________________  
**Location:** _________________________________  
**Primary Contact:** _________________________________  
**Contact Phone:** _________________________________  
**Contact Email:** _________________________________  

**Rationale for Selection:**
```
(Why this hospital was chosen)
```

---

## Enablement Procedure

### Step 1: Pre-Enablement Verification

Run this checklist immediately before enablement:

```bash
# Verify production LiveKit is healthy (namespace TBD â€” voice or livekit)
kubectl get pods -n voice

# Verify backend can connect to LiveKit
kubectl logs -n apps-production deployment/backend | grep -i "livekit"

# Verify AGENT_VOICE_ENABLED is true in backend env
kubectl -n apps-production get secret backend-secrets -o jsonpath='{.data.AGENT_VOICE_ENABLED}' | base64 -d

# Verify LiveKit env vars are set
kubectl -n apps-production get secret backend-secrets -o jsonpath='{.data.LIVEKIT_URL}' | base64 -d
```

**Note:** The feature flag `AGENT_VOICE_ENABLED` defaults to `true` in code (`feature_flags.go`). Voice is gated at runtime by `isVoiceEnabledForTenant()` which requires both `VoiceEnabled == true` AND `livekitConfig != nil` (i.e., LiveKit env vars must be set).

- [ ] All verification checks pass

### Step 2: Enable Voice Feature Flag

```bash
# Enable voice for pilot tenant (replace TENANT_ID)
curl -X POST https://api.khanect.com/api/feature-flags/tenant/$TENANT_ID \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "flag": "AGENT_VOICE_ENABLED",
    "value": true,
    "reason": "Phase 20 pilot rollout",
    "rolled_out_by": "YOUR_NAME"
  }'
```

**Record enablement:**
- **Enabled by:** ___________________
- **Date/Time:** ___________________
- **Tenant ID:** ___________________
- **Rollback command saved:** â˜

### Step 3: Post-Enablement Verification

Within 30 minutes of enablement:

- [ ] Voice button visible on patient app for enabled tenant
- [ ] Test call connects successfully
- [ ] STT working (agent responds to speech)
- [ ] TTS working (agent voice audible)
- [ ] Booking flow completes end-to-end

---

## 24/7 Pilot Operation

### Week 1: Intensive Monitoring

**Daily checklist (first 7 days):**

| Day | Morning Check (9 AM) | Evening Check (6 PM) | Issues |
|-----|---------------------|---------------------|--------|
| 1 | â˜ | â˜ | |
| 2 | â˜ | â˜ | |
| 3 | â˜ | â˜ | |
| 4 | â˜ | â˜ | |
| 5 | â˜ | â˜ | |
| 6 | â˜ | â˜ | |
| 7 | â˜ | â˜ | |

**Morning Check:**
- [ ] No overnight incidents reported
- [ ] Voice service healthy in monitoring
- [ ] Session success rate > 90% in last 24h
- [ ] Reception not overwhelmed with escalations

**Evening Check:**
- [ ] Day's session metrics reviewed
- [ ] Any failures documented
- [ ] Patient feedback collected
- [ ] Reception feedback collected

### Metrics to Track

| Metric | Target | Alert Threshold |
|--------|--------|-----------------|
| Session success rate | > 90% | < 85% |
| Avg connection time | < 5s | > 10s |
| Escalation rate | < 20% | > 30% |
| Emergency triggers | Documented | Any missed |
| TTS audio quality | Clear | Garbled |
| STT accuracy | > 80% | < 70% |

---

## Expansion Decision

### Criteria for Expanding to Second Hospital

All must be true before expanding:

- [ ] Pilot hospital has operated 7+ days without critical issues
- [ ] Session success rate consistently > 90%
- [ ] No escalations due to voice service failures
- [ ] Reception staff report manageable escalation volume
- [ ] Patient feedback predominantly positive
- [ ] Manual signoff from pilot hospital admin

### Expansion Decision Record

**Decision Date:** ___________________  
**Decision:** â˜ Expand to second hospital | â˜ Continue pilot | â˜ Rollback  
**Decision Maker:** ___________________  
**Rationale:**
```
(Detailed reasoning for decision)
```

**Second Hospital (if expanding):**
- **Name:** ___________________
- **Tenant ID:** ___________________
- **Enablement Date:** ___________________

---

## Rollback Procedure

If critical issues arise, execute rollback within 15 minutes:

### Immediate Rollback

```bash
# Disable voice for tenant
curl -X POST https://api.khanect.com/api/feature-flags/tenant/$TENANT_ID \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "flag": "AGENT_VOICE_ENABLED",
    "value": false,
    "reason": "Rollback due to [ISSUE]",
    "rolled_back_by": "YOUR_NAME"
  }'
```

### Rollback Triggers

Rollback immediately if:
- [ ] Patient safety incident related to voice
- [ ] Voice service causing app crashes
- [ ] Reception overwhelmed with escalations
- [ ] Session success rate drops below 70%
- [ ] Data privacy concern raised

### Post-Rollback

- [ ] Notify hospital contact
- [ ] Document reason in incident log
- [ ] File bug ticket for root cause
- [ ] Schedule post-mortem if patient safety involved

---

## Sign-Off

### Pre-Pilot Sign-Off

| Role | Name | Signature | Date |
|------|------|-----------|------|
| Engineering Lead | | â˜ | |
| Hospital Admin | | â˜ | |
| Compliance Officer | | â˜ | |
| Operations Lead | | â˜ | |

### Pilot Completion Sign-Off

| Role | Name | Signature | Date |
|------|------|-----------|------|
| Engineering Lead | | â˜ | |
| Hospital Admin | | â˜ | |
| Operations Lead | | â˜ | |

---

## Appendix A: Tenant Enablement Record

| Tenant ID | Hospital Name | Enabled Date | Enabled By | Status | Notes |
|-----------|---------------|--------------|------------|--------|-------|
| | | | | â˜ Active â˜ Disabled | |
| | | | | â˜ Active â˜ Disabled | |
| | | | | â˜ Active â˜ Disabled | |
| | | | | â˜ Active â˜ Disabled | |

---

## Appendix B: Incident Log

| Date | Time | Severity | Description | Action Taken | Resolution |
|------|------|----------|-------------|--------------|------------|
| | | â˜ Critical â˜ High â˜ Medium â˜ Low | | | |
| | | â˜ Critical â˜ High â˜ Medium â˜ Low | | | |

---

## Appendix C: Reference Links

- Android Checklist: `docs/operations/voice/phase-20-android-checklist.md`
- LiveKit Production Runbook: `docs/operations/voice/livekit-production-runbook.md`
- LiveKit Observability Checklist: `docs/operations/voice/livekit-observability-checklist.md`
- LiveKit Helm Values: `infra/livekit/values.{staging,production}.yaml`
- Feature Flags: `services/backend/agent/feature_flags.go`
- Voice Token Flow: `services/backend/agent/livekit_token.go`
- Monitoring Dashboard JSON: `infra/observability/livekit/livekit-dashboard.json`
- Alert Rules: `infra/observability/livekit/alerts.yaml`
- Grafana (when deployed): https://grafana.khanect.com/d/voice

---

**Document Version:** 1.2
**Last Updated:** 2026-04-23
**Next Review:** Upon pilot completion or after 30 days


---

## Source: phase-20-android-checklist.md

# Phase 20 - Android Device Validation Checklist

**Status:** Ready for Execution -- Blocked on infrastructure prerequisites
**Target:** Android physical device (Expo development build)
**Languages:** English (en-IN), Hindi (hi-IN), Telugu (te-IN)
**Networks:** Wi-Fi + 4G (minimum)

## Prerequisites Status (2026-04-23)

| Prerequisite | Status | Notes |
|-------------|--------|-------|
| Mobile voice UI implementation | Done | 21 files in `apps/mobile-patient/src/` |
| Backend voice agent | Done | `services/backend/agent/livekit_{config,token,agent}.go` |
| Voice pipeline (STT/LLM/TTS) | Done | `services/backend/agent/genkit_voice_pipeline.go` |
| Expo development build APK | **NOT BUILT** | Expo Go does not support WebRTC; need `eas build` |
| LiveKit server deployed | âœ… **DEPLOYED** | `voice` namespace, 2 replicas, TURN LB at `209.38.127.32` |
| LiveKit secrets configured | âœ… **SET** | Secrets in K8s, backend patched with internal service URL |
| STT/TTS (Sarvam) credentials | **UNVERIFIED** | Need production Sarvam API keys |
| Physical Android device | **NEEDED** | Android 12+ (API 31+), 4GB+ RAM |
| DOKS node firewall UDP range | **NEEDED** | Ports 50000â€“60000 for hostNetwork WebRTC media |

**Remaining blockers:** Physical Android device, Expo dev build, Sarvam credentials, and DOKS UDP firewall before this checklist can be executed.**

---

## Pre-Test Setup

### Device Requirements
- [ ] Android phone with Android 12+ (API 31+)
- [ ] Minimum 4GB RAM
- [ ] Working microphone with clear audio input
- [ ] Working speakers/headphones for audio output
- [ ] Expo Go NOT sufficient - must use development build

### Environment Setup
- [ ] Install Expo development build APK on device
- [ ] Configure test tenant with voice enabled (pilot tenant)
- [ ] Configure second tenant with voice disabled (for unavailable state test)
- [ ] Verify backend LiveKit is running and accessible
- [ ] Verify STT/TTS (Sarvam) credentials are valid

### Recording Setup
- [ ] Screen recording enabled on device
- [ ] Audio recording enabled (separate if needed)
- [ ] File naming convention: `VOICE_YYYYMMDD_HHMMSS_SCENARIO_LANG_NETWORK.mp4`

---

## Test Scenarios

### Scenario 1: Booking Flow (Happy Path)

**Purpose:** Verify complete appointment booking via voice

**Steps:**
1. Open app on Android device
2. Tap voice button
3. Speak in target language: "I want to book an appointment with a cardiologist"
4. Follow agent prompts to confirm:
   - Department selection
   - Preferred date/time
   - Doctor preference (if any)
5. Confirm booking

**Verify:**
- [ ] Voice button visible on home screen
- [ ] Connection established within 5 seconds
- [ ] Agent responds in same language as user
- [ ] Booking confirmation appears on screen
- [ ] Booking is persisted (check in app bookings list)

**Record:**
- [ ] Wi-Fi recording: `VOICE_booking_[LANG]_wifi.mp4`
- [ ] 4G recording: `VOICE_booking_[LANG]_4g.mp4`

**Languages:** Test in all three: English, Hindi, Telugu

---

### Scenario 2: Escalation Flow

**Purpose:** Verify agent escalation detection and handoff

**Steps:**
1. Start voice session
2. Speak phrases that should trigger escalation:
   - "I want to talk to a human"
   - "This is not working, connect me to reception"
   - "I need to speak with a real doctor"
3. Observe escalation UI

**Verify:**
- [ ] Escalation button appears after trigger phrase
- [ ] Button is tappable
- [ ] Tapping escalation shows reception contact options
- [ ] Session ends gracefully

**Record:**
- [ ] Wi-Fi recording: `VOICE_escalation_[LANG]_wifi.mp4`
- [ ] 4G recording: `VOICE_escalation_[LANG]_4g.mp4`

**Languages:** Test in all three: English, Hindi, Telugu

---

### Scenario 3: Emergency Detection

**Purpose:** Verify P0 emergency keyword detection

**Steps:**
1. Start voice session
2. Speak emergency keywords:
   - "chest pain"
   - "heart attack"
   - "severe bleeding"
   - "can't breathe"
3. Observe emergency UI

**Verify:**
- [ ] Emergency screen appears immediately (no latency)
- [ ] Hospital contact info displayed
- [ ] Emergency button (112) available
- [ ] Can exit emergency screen

**Record:**
- [ ] Wi-Fi recording: `VOICE_emergency_[LANG]_wifi.mp4`

**Languages:** Test in English (primary emergency language)

---

### Scenario 4: Reconnect Recovery

**Purpose:** Verify reconnect behavior on network disruption

**Steps:**
1. Start voice session on Wi-Fi
2. Engage in conversation (2-3 turns)
3. **Force network drop:**
   - Option A: Enable airplane mode for 5 seconds, then disable
   - Option B: Switch from Wi-Fi to 4G mid-session
   - Option C: Move out of Wi-Fi range
4. Observe reconnect behavior

**Verify:**
- [ ] "Reconnecting..." UI appears within 2 seconds of disconnect
- [ ] Reconnect attempts count displayed ("Attempt 1 of 3")
- [ ] Connection restored automatically (within 3 attempts)
- [ ] Session resumes where it left off
- [ ] If max attempts reached: "Connection Lost - Contact Reception" appears

**Record:**
- [ ] Wi-Fi â†’ 4G switch: `VOICE_reconnect_wifi_to_4g.mp4`
- [ ] Airplane mode test: `VOICE_reconnect_airplane.mp4`

**Note:** This is the most critical scenario for production readiness.

---

### Scenario 5: Voice Not Enabled (Tenant Disabled)

**Purpose:** Verify unavailable state UI when voice disabled for tenant

**Steps:**
1. Log in with user from tenant where voice is DISABLED
2. Observe voice button on home screen
3. Tap voice button

**Verify:**
- [ ] Voice button is visible (not hidden)
- [ ] Button shows unavailable indicator (gray/muted)
- [ ] Tapping shows unavailable state screen
- [ ] Screen explains "not yet available"
- [ ] "Contact Reception" option available
- [ ] No crash or unexpected behavior

**Record:**
- [ ] Disabled tenant test: `VOICE_disabled_tenant.mp4`

---

### Scenario 6: Voice Service Unavailable (Backend Down)

**Purpose:** Verify fallback when backend voice service is down

**Steps:**
1. Start with voice working
2. Simulate backend voice service failure (or test during deployment)
3. Attempt to start voice session

**Verify:**
- [ ] Graceful error message (not crash)
- [ ] "Temporarily unavailable" message
- [ ] Retry button available
- [ ] Handoff option available

**Record:**
- [ ] Service unavailable: `VOICE_service_down.mp4`

---

### Scenario 7: Language Detection & Switching

**Purpose:** Verify language detection works correctly

**Steps:**
1. Start session in English
2. Switch to Hindi mid-conversation
3. Switch to Telugu

**Verify:**
- [ ] Agent responds in English initially
- [ ] Agent switches to Hindi when user speaks Hindi
- [ ] Agent switches to Telugu when user speaks Telugu
- [ ] Transcripts show correct language

**Record:**
- [ ] Language switching: `VOICE_language_switch.mp4`

---

## Network Conditions Matrix

| Scenario | English Wi-Fi | English 4G | Hindi Wi-Fi | Hindi 4G | Telugu Wi-Fi | Telugu 4G |
|----------|---------------|------------|-------------|----------|--------------|-----------|
| Booking | â˜ | â˜ | â˜ | â˜ | â˜ | â˜ |
| Escalation | â˜ | â˜ | â˜ | â˜ | â˜ | â˜ |
| Reconnect | â˜ | â˜ | - | - | - | - |

---

## Success Criteria

All of the following must pass for Phase 20 completion:

- [ ] Booking flow passes in English on both Wi-Fi and 4G
- [ ] Booking flow passes in Hindi on both Wi-Fi and 4G
- [ ] Booking flow passes in Telugu on both Wi-Fi and 4G
- [ ] Escalation flow passes in all three languages
- [ ] Reconnect recovery works (session restored after network drop)
- [ ] Voice button stays visible for disabled tenants (shows unavailable state)
- [ ] Emergency detection triggers immediately
- [ ] No crashes or ANRs (Application Not Responding)
- [ ] Audio quality acceptable (clear TTS, accurate STT)

---

## Recording Archive

All recordings must be archived in:
```
/shared/phase-20-validation/
â”œâ”€â”€ booking/
â”œâ”€â”€ escalation/
â”œâ”€â”€ emergency/
â”œâ”€â”€ reconnect/
â”œâ”€â”€ disabled-tenant/
â””â”€â”€ index.md (summary)
```

---

## Sign-Off

**Tester:** ___________________  
**Date:** ___________________  
**Device Model:** ___________________  
**Android Version:** ___________________  
**Expo Dev Build Version:** ___________________  

**Results:**
- [ ] PASS - All scenarios passed
- [ ] PARTIAL - Some scenarios failed (document below)
- [ ] FAIL - Critical scenarios failed

**Notes:**
```
(Any issues, observations, or blocking bugs)
```

---

**Next Step:** Complete pilot rollout runbook with chosen hospital and tenant enablement details.
