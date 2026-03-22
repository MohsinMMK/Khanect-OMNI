# Plan 20-01 Summary: Self-Hosted LiveKit Media-Plane Contract

## Overview

Established the production LiveKit media-plane contract for Phase 20, defining the self-hosted deployment topology on DOKS BLR1 with DPDP compliance documentation and restricted demo exception rules.

## Execution Date

2026-03-22

## Commits

| Commit | Files | Description |
|--------|-------|-------------|
| `3d33c6cfc` | `infra/livekit/values.production.yaml`, `infra/livekit/values.staging.yaml` | LiveKit Helm values for production and staging |
| `103b0509e` | `infra/livekit/README.md`, `docs/operations/voice/livekit-production-runbook.md` | Production runbook and documentation |

## Deliverables

### Task 1: Helm Values for Self-Hosted LiveKit

**Files Created:**
- `infra/livekit/values.production.yaml` (8.4 KB, 227 lines)
- `infra/livekit/values.staging.yaml` (5.7 KB, 161 lines)

**Key Configuration:**
- Redis integration using existing `data` namespace service
- TURN/TLS on port 3478
- Prometheus metrics exposure on port 6789
- WebRTC UDP port range 50000-60000
- Production: 2 replicas with autoscaling (2-5)
- Staging: 1 replica for topology validation
- BLR1 LoadBalancer with UDP support

**DPDP Compliance:**
- All media traffic stays within India (DOKS BLR1)
- No cross-border data transfer for voice
- Documented compliance narrative in runbook

### Task 2: Deployment and Rollback Documentation

**File Created:** `infra/livekit/README.md`

**Contents:**
- Architecture diagrams showing BLR1 topology
- Quick start installation guide
- Network requirements (ports, firewall)
- Secret management guidelines
- Monitoring setup
- Fallback to LiveKit Cloud procedures

### Task 3: Demo/Exception Documentation

**File Created:** `docs/operations/voice/livekit-production-runbook.md`

**Contents:**
- Complete deployment procedure (staging → production)
- Rollback scenarios:
  - Helm rollback (quick)
  - Full uninstall/reinstall
  - Emergency fallback to LiveKit Cloud
- Restricted demo environment rules:
  - DigitalOcean Bangalore Droplet (not DOKS)
  - **Strict cost cap: <$15/month**
  - De-identified data only
  - Not a Phase 20 completion criterion
  - Access-controlled, not public
- DPDP Act 2023 compliance documentation
- Troubleshooting guide
- Audit trail requirements

## Verification

| Criterion | Status | Evidence |
|-----------|--------|----------|
| `helm template` renders cleanly | ✅ | `helm template livekit livekit/livekit-server -f infra/livekit/values.production.yaml` |
| Redis configuration present | ✅ | Both files contain `redis.address` |
| TURN/TLS configured | ✅ | Port 3478 in both files |
| Prometheus port exposed | ✅ | `prometheus_port: 6789` in both files |
| BLR1 documented | ✅ | References in README and runbook |
| Demo exception documented | ✅ | Dedicated section in runbook with $15 cap |
| Rollback procedures | ✅ | Three scenarios documented |

## Key Decisions

1. **Self-hosted LiveKit on DOKS BLR1** is the default production path (not LiveKit Cloud)
2. **Staging mirrors production topology** for valid pre-pilot testing
3. **Restricted demo environment** is explicitly non-production and cost-capped
4. **LiveKit Cloud** is documented as a fallback option only

## Links

- [Plan Document](./20-01-PLAN.md)
- [Production Values](../../../infra/livekit/values.production.yaml)
- [Staging Values](../../../infra/livekit/values.staging.yaml)
- [README](../../../infra/livekit/README.md)
- [Runbook](../../../docs/operations/voice/livekit-production-runbook.md)

## Status

✅ **COMPLETE** - All tasks executed, committed, and documented.

Next plan in sequence: 20-02 (Backend secret injection, audio-tagged build path, and runtime env contract)
