# Plan 20-01 Summary: LiveKit Media-Plane Contract

**Phase:** 20-livekit-cloud-production  
**Plan:** 01  
**Status:** Complete  
**Date:** 2026-03-22

---

## Objective

Establish the production LiveKit media-plane contract for Phase 20 so voice traffic has a DPDP-safe, India-resident deployment path with explicit operational guidance.

---

## Tasks Executed

### Task 1: Staging and Production Helm Values

**Files Created:**
- `infra/livekit/values.staging.yaml` (173 lines)
- `infra/livekit/values.production.yaml` (243 lines)

**Key Configuration:**
- Self-hosted LiveKit on DOKS BLR1 backed by existing Redis in `data` namespace
- TURN/TLS enabled on port 3478 for WebRTC relay fallback
- Prometheus metrics exposed on port 6789
- WebRTC UDP port range: 50000-60000
- Production: 2+ replicas with autoscaling (2-5), PDB enabled
- Staging: Single replica, debug logging, no autoscaling

**Commits:**
- `3d33c6cfc` - feat(infra): add LiveKit Helm values for production and staging

---

### Task 2: Deployment Documentation and Runbook

**Files Created:**
- `infra/livekit/README.md` (219 lines)
- `docs/operations/voice/livekit-production-runbook.md` (406 lines)

**Documentation Coverage:**
- BLR1 production topology with DPDP compliance narrative
- Network architecture diagram (LoadBalancer → ingress-nginx → LiveKit → Redis)
- Prerequisites (DOKS, Redis, cert-manager, ingress-nginx)
- Step-by-step deployment procedures (staging → production)
- Rollback procedures (Helm rollback, full reinstall, Cloud fallback)
- Secret management guidelines
- Monitoring and alerting configuration
- Troubleshooting guide

**Commits:**
- `103b0509e` - docs(infra): LiveKit production runbook and README

---

### Task 3: Demo/Testing Exception Documentation

**Documented Restrictions:**
- Infrastructure: DigitalOcean Bangalore Droplet (not DOKS)
- Cost Cap: Strictly under **$15/month** (hard ceiling)
- Data: De-identified test data only - no real patient data
- Access: Restricted, VPN/IP whitelist required
- Status: **NOT a completion criterion for Phase 20**

**Compliance Narrative:**
- Production deliverable is the DOKS-backed compliant path
- Demo exists only as a proving ground for development work
- DPDP Act 2023 compliance applies to production path only

---

## Verification

| Criterion | Status | Evidence |
|-----------|--------|----------|
| `helm template` renders production values | ⚠️ Skipped | Helm not available in environment; YAML syntax validated |
| Staging values express Redis, TURN/TLS, Prometheus | ✅ Pass | Lines 58-61 (redis), 46-50 (turn), 77 (prometheus_port) |
| Production values express Redis, TURN/TLS, Prometheus | ✅ Pass | Lines 70-77 (redis), 51-58 (turn), 101 (prometheus_port) |
| Runbook documents BLR1 production | ✅ Pass | Lines 11-31 in runbook |
| Runbook documents restricted demo exception | ✅ Pass | Lines 230-288 in runbook |
| Runbook documents rollback/fallback rules | ✅ Pass | Lines 187-228 in runbook |
| Runbook documents <$15/month demo cap | ✅ Pass | Line 248 in runbook |

---

## Files Modified

| File | Lines | Purpose |
|------|-------|---------|
| `infra/livekit/values.production.yaml` | 243 | Production LiveKit Helm values |
| `infra/livekit/values.staging.yaml` | 173 | Staging LiveKit Helm values |
| `infra/livekit/README.md` | 219 | Infrastructure README with quick start |
| `docs/operations/voice/livekit-production-runbook.md` | 406 | Production operations runbook |

---

## Key Decisions

| Decision | Value | Rationale |
|----------|-------|-----------|
| Self-hosted vs Cloud | Self-hosted on DOKS BLR1 | DPDP compliance + Prometheus visibility |
| Staging topology | Mirrors production | Validates network shape before pilot |
| Demo cost ceiling | $15/month | Strict budget cap for proving ground |
| Redis backing store | Existing `data` namespace Redis | Reuse established infrastructure |
| TURN server | Enabled with TLS on 3478 | Corporate firewall traversal |

---

## Compliance

**DPDP Act 2023 Narrative:**
- All voice media traffic stays within India (DOKS BLR1)
- Redis session store in same region
- No cross-border data transfer for voice traffic
- TURN relay stays within BLR1
- Production path documented and auditable

---

## Next Steps

This plan establishes the media-plane contract. Subsequent plans in Phase 20 handle:
- Backend secret injection and audio-tagged build path (20-02)
- Metrics wiring and Grafana dashboards (20-03)
- Mobile runtime hardening and pilot rollout (20-04)

---

## References

- Plan: `.planning/phases/20-livekit-cloud-production/20-01-PLAN.md`
- Research: `.planning/phases/20-livekit-cloud-production/20-RESEARCH.md`
- Context: `.planning/phases/20-livekit-cloud-production/20-CONTEXT.md`
- LiveKit Docs: https://docs.livekit.io/transport/self-hosting/

---

*Summary generated: 2026-03-22*
