# LiveKit Production Runbook

## Status (2026-04-14)

**STAGING DEPLOYED** -- LiveKit server is running on DOKS BLR1 in `voice-staging` namespace. Production namespace (`voice`) is ready but not yet deployed.

### What is ready

| Component | Status | Notes |
|-----------|--------|-------|
| Backend agent code | Implemented | `services/backend/agent/livekit_{config,token,agent}.go` |
| Voice pipeline (STT -> LLM -> TTS) | Implemented | `services/backend/agent/genkit_voice_pipeline.go` |
| Feature flags | Implemented | `AGENT_VOICE_ENABLED` env var, per-tenant check in `livekit_token.go` |
| Mobile patient voice UI | Implemented | 21 files in `apps/mobile-patient/src/` (hooks, stores, screens, components) |
| Helm values | Deployed (staging) | `infra/livekit/values.{staging,production}.yaml` updated for official chart v1.9.0 |
| CI workflow integration | Ready | `LIVEKIT_URL/API_KEY/API_SECRET` referenced in `deploy-staging.yaml` and `deploy-production.yaml` |
| Observability manifests | Ready to apply | `infra/observability/livekit/{alerts.yaml,prometheus-scrape.yaml,livekit-dashboard.json}` |
| Infra-config templates | Ready | `services/backend/infra-config.{staging,production}.json` include `LiveKitURL/APIKey/APISecret` |
| Staging K8s secret | Created | `livekit-credentials` in `voice-staging` namespace |
| Staging LoadBalancer | Provisioned | `144.126.252.205` (UDP/TCP RTC + TURN + metrics) |
| Staging Ingress | Created | `voice-staging.khanect.com` (pending DNS + cert challenge) |
| Production manifests | Ready | `service.production.yaml` + `ingress.production.yaml` created |

### Blockers before full production rollout

1. **DNS records** -- `voice-staging.khanect.com` must point to ingress-nginx LB (`152.42.157.165`) and `voice.khanect.com` must be configured before production deploy.
2. **DOKS node firewall** -- UDP range 50000-60000 must be opened on DOKS nodes for hostNetwork WebRTC media (DigitalOcean cloud firewall).
3. **GitHub Secrets not populated** -- `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` need actual values for CI/CD and backend runtime.
4. **Production namespace not deployed** -- `voice` namespace and LiveKit production Helm release pending.
5. **Physical device testing required** -- Expo Go does not support WebRTC. Need Expo development build APK on Android 12+.
6. **Observability namespace mismatch** -- Alert/scrape manifests target `monitoring` namespace; cluster uses `observability`. Fix before applying.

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
    │
    ▼
┌─────────────────────────────────────────┐
│  DO LoadBalancer (UDP/TCP) - BLR1       │
│  Ports: 7880, 7881, 3478, 50000-60000   │
└──────────────┬──────────────────────────┘
               │
    ┌──────────▼──────────┐
    │  ingress-nginx      │ (platform namespace)
    │  voice.khanect.com  │
    └──────────┬──────────┘
               │
    ┌──────────▼──────────┐
    │  LiveKit Server     │ (voice namespace)
    │  - 2+ replicas      │
    │  - Host networking  │
    └──────────┬──────────┘
               │
    ┌──────────▼──────────┐
    │  Redis              │ (data namespace)
    │  - Session state    │
    └─────────────────────┘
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

### Step 2: Deploy to Staging

```bash
# Create namespace
kubectl create namespace voice-staging --dry-run=client -o yaml | kubectl apply -f -

# Create credentials secret
kubectl create secret generic livekit-credentials \
  --from-literal=api-key="${STAGING_API_KEY}" \
  --from-literal=api-secret="${STAGING_API_SECRET}" \
  -n voice-staging

# Deploy LiveKit
helm upgrade --install livekit-staging livekit/livekit-server \
  -f infra/livekit/values.staging.yaml \
  -n voice-staging \
  --wait

# Verify
kubectl -n voice-staging get pods
kubectl -n voice-staging logs -l app.kubernetes.io/name=livekit
```

### Step 3: Validate Staging

```bash
# Check service endpoints
kubectl -n voice-staging get svc

# Verify ingress
kubectl -n voice-staging get ingress

# Test with curl
curl -s https://voice-staging.khanect.com
```

### Step 4: Deploy to Production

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

### Step 5: Post-Deployment Verification

```bash
# Check all pods are ready
kubectl -n voice get pods

# Verify LoadBalancer has external IP
kubectl -n voice get svc livekit

# Check metrics endpoint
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

**⚠️ DPDP Compliance Impact:** Using LiveKit Cloud changes the data residency narrative. Document this decision.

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

**Last Updated:** 2026-03-23
**Owner:** Platform Team
**Review Cycle:** Quarterly or on infrastructure changes

## Phase 04 Pilot Hardening Results

**Date:** 2026-04-16

### Android 5-Minute Stability Test
- **Device:** N/A (no physical device available in automated environment)
- **Build:** EAS development profile APK (not executed)
- **Result:** Blocked
- **Evidence:** `.planning/phases/04-pilot-hardening/evidence/livekit-android-checklist.md` (intended video `livekit-android-5min-stability.mp4` was not produced due to blocker)

### Blockers Resolved
- Staging node drain resilience verified: ~31s downtime (well under 120s SLA).
- Backend HA confirmed: production manifest updated to 2 replicas; CNPG HA overlay created for 3 instances.
- ABDM callback security automated: HMAC and ECDSA verification paths fully covered by Go tests.

### Blockers Remaining
- **DNS not configured:** `voice-staging.khanect.com` does not resolve; `voice.khanect.com` also pending.
- **DOKS node firewall UDP range:** Ports 50000–60000 need to be opened on DigitalOcean cloud firewall.
- **GitHub Secrets placeholders:** `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` still empty in CI.
- **Physical device testing:** No Android 12+ device available; must be retried manually.
- **Production namespace not deployed:** `voice` namespace and LiveKit production Helm release pending DNS + secrets.
- **Observability namespace mismatch:** Alert/scrape manifests target `monitoring` namespace; cluster uses `observability`.

### Next Steps
- Deploy production LiveKit namespace after DNS and firewall are finalized.
- Conduct iOS physical device testing in a future phase.
- Retry Android 5-minute stability test once `voice-staging.khanect.com` resolves and a physical device is available.
