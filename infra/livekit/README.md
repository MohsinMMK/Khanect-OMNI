# LiveKit Self-Hosted Infrastructure

## Overview

This directory contains Helm values and documentation for self-hosted LiveKit Server on DigitalOcean Kubernetes (DOKS) BLR1 region. This is the production media-plane for Khanect Omni Health's voice AI system.

## DPDP Compliance Statement

**All voice media traffic stays within India.** The LiveKit SFU (Selective Forwarding Unit) runs on DOKS BLR1 (Bangalore), ensuring patient audio never leaves Indian jurisdiction per DPDP Act 2023 requirements.

| Component | Region | Notes |
|-----------|--------|-------|
| LiveKit Server | BLR1 | Self-hosted on DOKS |
| Redis Backing Store | BLR1 | Existing `data` namespace |
| TURN Relay | BLR1 | TLS on port 3478 |
| Signaling | BLR1 | HTTPS/WSS via ingress-nginx |

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     DigitalOcean BLR1                        │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              DOKS Cluster (khanect-omni)            │   │
│  │  ┌──────────────┐      ┌──────────────────────────┐ │   │
│  │  │  voice ns    │      │      data ns             │ │   │
│  │  │  ┌────────┐  │      │  ┌──────────────────┐   │ │   │
│  │  │  │LiveKit │  │◄────►│  │     Redis        │   │ │   │
│  │  │  │ Server │  │      │  │  (existing)      │   │ │   │
│  │  │  └───┬────┘  │      │  └──────────────────┘   │ │   │
│  │  │      │       │      └──────────────────────────┘ │   │
│  │  │   7880/7881  │                                    │   │
│  │  │   3478 (TURN)│      ┌──────────────────────────┐ │   │
│  │  │   50000-60000│      │  apps-production ns      │ │   │
│  │  │   (UDP RTC)  │      │  ┌──────────────────┐   │ │   │
│  │  └──────┬───────┘      │  │  Backend (Encore)│   │ │   │
│  │         │               │  │  - Token issue   │   │ │   │
│  └─────────┼───────────────┘  │  - Room join     │   │ │   │
│            │                  │  - Audio publish │   │ │   │
│     ┌──────┴──────┐           │  └──────────────────┘   │ │   │
│     │  DO LB      │           └──────────────────────────┘ │   │
│     │  (UDP/TCP)  │                                        │   │
│     └──────┬──────┘                                        │   │
└────────────┼───────────────────────────────────────────────┘   │
             │                                                   │
    ┌────────┴────────┐                                          │
    │   Mobile App    │◄─────────────────────────────────────────┘
    │ (Android/iOS)   │   WebRTC connection to BLR1 SFU
    └─────────────────┘
```

## Files

| File | Purpose |
|------|---------|
| `values.production.yaml` | Production LiveKit configuration (2+ replicas, autoscaling) |
| `values.staging.yaml` | Staging configuration (single replica, debug logging) |
| `service.production.yaml` | DigitalOcean LoadBalancer for production RTC/TURN ports |
| `service.staging.yaml` | DigitalOcean LoadBalancer for staging RTC/TURN ports |
| `ingress.production.yaml` | nginx ingress for production HTTPS/WSS signaling |
| `ingress.staging.yaml` | nginx ingress for staging HTTPS/WSS signaling |

## Quick Start

### Prerequisites

1. **Helm 3** installed locally
2. **kubectl** configured for DOKS BLR1
3. **Redis** running in `data` namespace
4. **Ingress-nginx** with UDP support
5. **cert-manager** for TLS certificates

### Installation

```bash
# Add LiveKit Helm repository
helm repo add livekit https://helm.livekit.io
helm repo update

# Create namespace
kubectl create namespace voice-staging

# Create credentials secret
kubectl create secret generic livekit-credentials \
  --from-literal=api-key="${LIVEKIT_API_KEY}" \
  --from-literal=api-secret="${LIVEKIT_API_SECRET}" \
  -n voice-staging

# Install staging LiveKit
helm upgrade --install livekit-staging livekit/livekit-server \
  -f infra/livekit/values.staging.yaml \
  -n voice-staging

# Apply supplemental LoadBalancer and Ingress manifests
kubectl apply -f infra/livekit/service.staging.yaml
kubectl apply -f infra/livekit/ingress.staging.yaml

# Verify installation
kubectl -n voice-staging get pods
kubectl -n voice-staging get svc
kubectl -n voice-staging get ingress
```

## Network Requirements

### Firewall Rules

The following ports must be open on DOKS nodes:

| Port | Protocol | Purpose |
|------|----------|---------|
| 7880 | TCP | HTTP signaling |
| 7881 | TCP | WebSocket/TCP fallback |
| 3478 | UDP/TCP | TURN relay |
| 50000-60000 | UDP | WebRTC media |

### Network Policies

LiveKit requires host networking for optimal WebRTC performance. This is handled via:

1. LoadBalancer service with UDP port exposure
2. Node-level firewall rules (managed by DOKS)
3. Network policies for inter-namespace communication

## Secret Management

LiveKit credentials are managed via Kubernetes Secrets:

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: livekit-credentials
  namespace: voice
type: Opaque
data:
  api-key: <base64-encoded-key>
  api-secret: <base64-encoded-secret>
```

**Never commit credentials to git.** Use:
- GitHub Secrets for CI/CD
- External Secrets Operator for production
- `kubectl create secret` for manual operations

## Monitoring

LiveKit exposes Prometheus metrics on port `6789`:

| Metric | Description |
|--------|-------------|
| `livekit_participants_total` | Active participants |
| `livekit_rooms_total` | Active rooms |
| `livekit_tracks_published_total` | Published tracks |
| `livekit_tracks_subscribed_total` | Subscribed tracks |

Scrape configuration:
```yaml
scrape_configs:
  - job_name: 'livekit'
    static_configs:
      - targets: ['livekit.voice.svc.cluster.local:6789']
```

## Fallback to LiveKit Cloud

In case of self-hosted LiveKit failure, LiveKit Cloud with India region pinning can be used as a fallback:

1. **Activate Cloud project** with `india` region pinning (Scale plan)
2. **Update backend secrets** with Cloud credentials
3. **Switch DNS** or update mobile app config
4. **Document the fallback** in incident response

**Note:** Cloud fallback affects DPDP compliance narrative. All fallback usage must be documented.

## Restricted Demo/Testing Environment

A separate, cost-controlled demo environment exists for proving-ground testing:

- **Infrastructure:** DigitalOcean Bangalore Droplet (not DOKS)
- **Cost Cap:** Strictly under $15/month
- **Data:** De-identified test data only
- **Access:** Restricted, not public

**This demo is NOT part of Phase 20 completion criteria.** The production deliverable is the DOKS-backed compliant path described above.

See `docs/operations/voice/livekit-production-runbook.md` for detailed demo environment rules.

## Troubleshooting

### Pods not starting
```bash
kubectl -n voice describe pod <pod-name>
kubectl -n voice logs <pod-name>
```

### Connection issues
```bash
# Check LoadBalancer
kubectl -n voice get svc livekit

# Check ingress
kubectl -n platform get ingress livekit

# Verify Redis connectivity
kubectl -n voice run redis-test --rm -it --image=redis:7-alpine -- redis-cli -h redis.data.svc.cluster.local ping
```

### Media/ICE failures
- Verify UDP port range (50000-60000) is open
- Check TURN server is accessible on port 3478
- Confirm `use_external_ip: true` is set

## Rollback

```bash
# Rollback to previous version
helm rollback livekit -n voice

# Or uninstall completely
helm uninstall livekit -n voice
```

## References

- [LiveKit Self-Hosting Docs](https://docs.livekit.io/transport/self-hosting/)
- [LiveKit Kubernetes Deployment](https://docs.livekit.io/transport/self-hosting/kubernetes/)
- [LiveKit Production Runbook](../../docs/operations/voice/livekit-production-runbook.md)
