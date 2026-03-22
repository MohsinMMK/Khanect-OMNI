# Phase 20 - Voice Pilot Rollout Runbook

**Status:** NOT READY -- Waiting on Android device validation and LiveKit deployment
**Policy:** Per-tenant enablement, single-hospital-first, 24/7 pilot
**Target Completion:** Within 1 week of Android validation

## Gating Status (2026-03-23)

This runbook cannot be executed until ALL of the following are complete:

| Gate | Status | Dependency |
|------|--------|------------|
| LiveKit server deployed to DOKS | **BLOCKED** | No `voice` namespace; secrets not set |
| Android device validation checklist | **BLOCKED** | Needs LiveKit + physical device + Expo dev build |
| Observability stack operational | **BLOCKED** | Prometheus ServiceMonitor + Grafana dashboard not applied |
| Feature flag system | Ready | `AGENT_VOICE_ENABLED` implemented in `services/backend/agent/feature_flags.go` |
| Per-tenant voice toggle | Ready | `isVoiceEnabledForTenant()` in `services/backend/agent/livekit_token.go` |
| Rollback procedure | Ready | Feature flag disable is immediate |

**Sequence:** Deploy LiveKit -> Set secrets -> Build Expo dev APK -> Execute Android checklist -> Execute this runbook.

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
# Verify production LiveKit is healthy (namespace TBD — voice or livekit)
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
- **Rollback command saved:** ☐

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
| 1 | ☐ | ☐ | |
| 2 | ☐ | ☐ | |
| 3 | ☐ | ☐ | |
| 4 | ☐ | ☐ | |
| 5 | ☐ | ☐ | |
| 6 | ☐ | ☐ | |
| 7 | ☐ | ☐ | |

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
**Decision:** ☐ Expand to second hospital | ☐ Continue pilot | ☐ Rollback  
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
| Engineering Lead | | ☐ | |
| Hospital Admin | | ☐ | |
| Compliance Officer | | ☐ | |
| Operations Lead | | ☐ | |

### Pilot Completion Sign-Off

| Role | Name | Signature | Date |
|------|------|-----------|------|
| Engineering Lead | | ☐ | |
| Hospital Admin | | ☐ | |
| Operations Lead | | ☐ | |

---

## Appendix A: Tenant Enablement Record

| Tenant ID | Hospital Name | Enabled Date | Enabled By | Status | Notes |
|-----------|---------------|--------------|------------|--------|-------|
| | | | | ☐ Active ☐ Disabled | |
| | | | | ☐ Active ☐ Disabled | |
| | | | | ☐ Active ☐ Disabled | |
| | | | | ☐ Active ☐ Disabled | |

---

## Appendix B: Incident Log

| Date | Time | Severity | Description | Action Taken | Resolution |
|------|------|----------|-------------|--------------|------------|
| | | ☐ Critical ☐ High ☐ Medium ☐ Low | | | |
| | | ☐ Critical ☐ High ☐ Medium ☐ Low | | | |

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

**Document Version:** 1.1
**Last Updated:** 2026-03-23
**Next Review:** Upon pilot completion or after 30 days
