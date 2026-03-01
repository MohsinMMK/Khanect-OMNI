# EVID-P10 Service Mesh mTLS Options

> **Phase:** 10 - Security Baseline and Secrets Program  
> **Date:** 2026-02-27  
> **Owner:** Security Team / Platform Engineering  
> **Classification:** Internal - Security Architecture  
> **Status:** Recommended (Optional Implementation)  

---

## Executive Summary

This document evaluates service mesh options for implementing **mutual TLS (mTLS)** in the Khanect Omni Health Kubernetes platform. mTLS provides:

- **Service-to-service authentication**: Verify identity of communicating services
- **Encrypted traffic**: All inter-service communication encrypted in transit
- **Observability**: Detailed traffic metrics and distributed tracing
- **Zero-trust networking**: No implicit trust based on network location

> **Current Status:** Network policies provide network-level segmentation. mTLS adds application-layer authentication and encryption.

---

## Comparison: Istio vs Linkerd

| Feature | **Istio** | **Linkerd** | Recommendation |
|---------|-----------|-------------|----------------|
| **Resource Usage** | Higher (Sidecar + Control Plane) | Lower (Sidecar only) | Linkerd for resource efficiency |
| **Complexity** | Higher (More features) | Lower (Opinionated) | Linkerd for simplicity |
| **mTLS** | ✅ Automatic | ✅ Automatic | Both equivalent |
| **Performance** | Good | Excellent (Rust proxy) | Linkerd edge |
| **CNCF Status** | Graduated | Graduated | Both enterprise-ready |
| **HIPAA Alignment** | ✅ Audit logs, policies | ✅ Audit logs, policies | Both compliant |
| **Multi-cluster** | ✅ Advanced | ✅ Basic | Istio if needed |
| **Learning Curve** | Steep | Gentle | Linkerd faster adoption |
| **Vendor Support** | Solo.io, Google | Buoyant | Both supported |

### Recommendation: **Linkerd**

For Khanect Omni Health, **Linkerd** is recommended due to:
1. Lower resource overhead (critical for cost optimization)
2. Simpler operational model
3. Excellent performance for healthcare workloads
4. Faster onboarding for development teams

---

## Option 1: Linkerd Implementation

### Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        Linkerd Service Mesh                              │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    Control Plane (linkerd namespace)              │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐               │   │
│  │  │ Destination │  │   Identity  │  │   Proxy     │               │   │
│  │  │  (SDS)      │  │  (mTLS CA)  │  │  Injector   │               │   │
│  │  └─────────────┘  └─────────────┘  └─────────────┘               │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                              │                                          │
│                              │ mTLS certificates                        │
│                              ▼                                          │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    Data Plane (Sidecar Proxies)                  │   │
│  │                                                                   │   │
│  │   ┌──────────┐      ┌──────────┐      ┌──────────┐               │   │
│  │   │ App Pod  │◄────►│  Linkerd │◄────►│ Linkerd  │◄────► Other   │   │
│  │   │          │      │  Proxy   │      │  Proxy   │       Pods    │   │
│  │   │ (Web/API)│      │(Inbound) │      │(Outbound)│               │   │
│  │   └──────────┘      └──────────┘      └──────────┘               │   │
│  │         │                                         │               │   │
│  │         └────────────── mTLS ─────────────────────┘               │   │
│  │                                                                   │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### Installation

```bash
# 1. Install Linkerd CLI
curl --proto '=https' --tlsv1.2 -sSfL https://run.linkerd.io/install | sh
export PATH=$PATH:$HOME/.linkerd2/bin

# 2. Verify cluster readiness
linkerd check --pre

# 3. Install Linkerd control plane
linkerd install --crds | kubectl apply -f -
linkerd install \
  --set proxyResources.cpu.request=100m \
  --set proxyResources.memory.request=128Mi \
  --set proxyResources.cpu.limit=500m \
  --set proxyResources.memory.limit=256Mi \
  | kubectl apply -f -

# 4. Verify installation
linkerd check

# 5. Install Viz extension (observability)
linkerd viz install | kubectl apply -f -
```

### Linkerd Configuration

```yaml
# linkerd-config.yaml
# Global mTLS configuration
apiVersion: v1
kind: ConfigMap
metadata:
  name: linkerd-config
  namespace: linkerd
data:
  # Enable automatic mTLS
  global: |
    {
      "linkerdNamespace": "linkerd",
      "cniEnabled": false,
      "identityTrustAnchorsPEM": "",
      "identity": {
        "issuer": {
          "scheme": "kubernetes.io/tls"
        }
      },
      "autoInjectContext": {}
    }
  
  # Proxy configuration
  proxy: |
    {
      "proxyImage": {
        "imageName": "cr.l5d.io/linkerd/proxy",
        "pullPolicy": "IfNotPresent"
      },
      "proxyInitImage": {
        "imageName": "cr.l5d.io/linkerd/proxy-init",
        "pullPolicy": "IfNotPresent"
      },
      "controlPort": {
        "port": 4190
      },
      "ignoreInboundPorts": [],
      "ignoreOutboundPorts": [],
      "inboundPort": {
        "port": 4143
      },
      "adminPort": {
        "port": 4191
      },
      "outboundPort": {
        "port": 4140
      },
      "resource": {
        "requestCpu": "100m",
        "requestMemory": "128Mi",
        "limitCpu": "500m",
        "limitMemory": "256Mi"
      }
    }
```

### Namespace Annotations

```bash
# Add Linkerd injection to namespaces
kubectl annotate namespace apps-production linkerd.io/inject=enabled
kubectl annotate namespace apps-staging linkerd.io/inject=enabled
kubectl annotate namespace data linkerd.io/inject=enabled

# Restart deployments to inject proxies
kubectl rollout restart deployment -n apps-production
kubectl rollout restart deployment -n apps-staging
kubectl rollout restart deployment -n data
```

### mTLS Policies (Linkerd)

```yaml
# STRICT mTLS: Require mTLS for all communication
# -----------------------------------------------
apiVersion: policy.linkerd.io/v1beta1
kind: MeshTLSAuthentication
metadata:
  name: default-mtls
  namespace: apps-production
spec:
  identities:
    - "*.apps-production.serviceaccount.identity.linkerd.cluster.local"
    - "*.data.serviceaccount.identity.linkerd.cluster.local"
    - "*.platform.serviceaccount.identity.linkerd.cluster.local"

---
# Authorization Policy: Allow only authenticated traffic
apiVersion: policy.linkerd.io/v1beta1
kind: AuthorizationPolicy
metadata:
  name: require-mtls
  namespace: apps-production
spec:
  targetRef:
    group: ""
    kind: Namespace
    name: apps-production
  requiredAuthenticationRefs:
    - group: policy.linkerd.io
      kind: MeshTLSAuthentication
      name: default-mtls

---
# Server Configuration for specific services
apiVersion: policy.linkerd.io/v1beta1
kind: Server
metadata:
  name: api-server
  namespace: apps-production
spec:
  podSelector:
    matchLabels:
      app: khanect-api
  port: 8080
  proxyProtocol: HTTP/2

---
# Allow traffic from web to API
apiVersion: policy.linkerd.io/v1beta1
kind: AuthorizationPolicy
metadata:
  name: web-to-api
  namespace: apps-production
spec:
  targetRef:
    group: policy.linkerd.io
    kind: Server
    name: api-server
  requiredAuthenticationRefs:
    - group: policy.linkerd.io
      kind: MeshTLSAuthentication
      name: default-mtls
```

---

## Option 2: Istio Implementation

### Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         Istio Service Mesh                               │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    Control Plane (istio-system)                  │   │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐         │   │
│  │  │  Istiod  │  │ Citadel  │  │  Pilot   │  │Galley    │         │   │
│  │  │          │  │  (mTLS)  │  │ (Config) │  │(Validation│         │   │
│  │  └──────────┘  └──────────┘  └──────────┘  └──────────┘         │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                              │                                          │
│                              │ xDS (Envoy Discovery)                    │
│                              ▼                                          │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                      Data Plane (Envoy Sidecars)                 │   │
│  │                                                                   │   │
│  │   ┌──────────┐      ┌──────────┐      ┌──────────┐               │   │
│  │   │ App Pod  │◄────►│  Envoy   │◄────►│  Envoy   │◄────► Other   │   │
│  │   │          │      │  Proxy   │      │  Proxy   │       Pods    │   │
│  │   │ (Web/API)│      │(Inbound) │      │(Outbound)│               │   │
│  │   └──────────┘      └──────────┘      └──────────┘               │   │
│  │         │                                         │               │   │
│  │         └────────────── mTLS ─────────────────────┘               │   │
│  │                                                                   │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### Installation

```bash
# 1. Install Istio CLI
curl -L https://istio.io/downloadIstio | sh -
cd istio-*/
export PATH=$PWD/bin:$PATH

# 2. Install Istio with default profile
istioctl install --set profile=default -y

# 3. Enable sidecar injection
kubectl label namespace apps-production istio-injection=enabled
kubectl label namespace apps-staging istio-injection=enabled
kubectl label namespace data istio-injection=enabled

# 4. Install addons (Kiali, Grafana, Prometheus)
kubectl apply -f samples/addons

# 5. Verify installation
istioctl verify-install
```

### Istio mTLS Configuration

```yaml
# STRICT mTLS for all services
# -----------------------------------------------
apiVersion: security.istio.io/v1beta1
kind: PeerAuthentication
metadata:
  name: default
  namespace: apps-production
spec:
  mtls:
    mode: STRICT

---
# STRICT mTLS for data namespace
apiVersion: security.istio.io/v1beta1
kind: PeerAuthentication
metadata:
  name: default
  namespace: data
spec:
  mtls:
    mode: STRICT

---
# Authorization Policy: Default Deny
apiVersion: security.istio.io/v1beta1
kind: AuthorizationPolicy
metadata:
  name: default-deny
  namespace: apps-production
spec:
  {}

---
# Allow web to API communication
apiVersion: security.istio.io/v1beta1
kind: AuthorizationPolicy
metadata:
  name: web-to-api
  namespace: apps-production
spec:
  selector:
    matchLabels:
      app: khanect-api
  action: ALLOW
  rules:
    - from:
        - source:
            principals: ["cluster.local/ns/apps-production/sa/khanect-web"]
      to:
        - operation:
            methods: ["GET", "POST", "PUT", "DELETE"]
            paths: ["/v1/*"]

---
# Allow API to database
apiVersion: security.istio.io/v1beta1
kind: AuthorizationPolicy
metadata:
  name: api-to-db
  namespace: data
spec:
  selector:
    matchLabels:
      app: postgresql
  action: ALLOW
  rules:
    - from:
        - source:
            principals: ["cluster.local/ns/apps-production/sa/khanect-api"]
```

---

## Feature Comparison: Detailed

### mTLS Implementation

| Aspect | Linkerd | Istio |
|--------|---------|-------|
| **Automatic mTLS** | ✅ Transparent | ✅ Transparent |
| **Certificate Rotation** | 24 hours | 24 hours (configurable) |
| **Custom CA** | ✅ Supported | ✅ Supported |
| **Vault Integration** | Via cert-manager | Native + Vault agent |
| **Certificate Chain** | Simpler | More complex |

### Observability

| Feature | Linkerd | Istio |
|---------|---------|-------|
| **Golden Metrics** | Latency, Success Rate, RPS | Latency, Success Rate, RPS |
| **Distributed Tracing** | Via OpenTelemetry | Native Jaeger/Zipkin |
| **Service Graph** | ✅ Tap + Dashboard | ✅ Kiali |
| **Traffic Shadowing** | ❌ Not supported | ✅ Mirroring |
| **Canary Deployments** | ✅ SMI Flagger | ✅ VirtualService |

### Security Features

| Feature | Linkerd | Istio |
|---------|---------|-------|
| **Authorization Policies** | ✅ Basic | ✅ Advanced (RBAC) |
| **Request Authentication** | ❌ (planned) | ✅ JWT validation |
| **Rate Limiting** | Via SMI | ✅ Native |
| **Circuit Breaking** | ✅ Basic | ✅ Advanced |
| **Retries/Timeouts** | ✅ SMI | ✅ Advanced |

---

## Resource Requirements

### Linkerd

| Component | CPU Request | Memory Request | CPU Limit | Memory Limit |
|-----------|-------------|----------------|-----------|--------------|
| Control Plane | 100m | 256Mi | 500m | 512Mi |
| Proxy (per pod) | 100m | 128Mi | 500m | 256Mi |
| **Total (20 pods)** | 2.1 cores | 2.8 GB | 10.5 cores | 5.6 GB |

### Istio

| Component | CPU Request | Memory Request | CPU Limit | Memory Limit |
|-----------|-------------|----------------|-----------|--------------|
| Istiod | 500m | 2Gi | 2 cores | 4Gi |
| Proxy (per pod) | 100m | 128Mi | 2 cores | 1Gi |
| Ingress Gateway | 500m | 512Mi | 2 cores | 1Gi |
| **Total (20 pods)** | 3.2 cores | 5.1 GB | 44 cores | 25 GB |

> **Note:** Istio resource requirements are significantly higher, especially limits.

---

## Implementation Recommendations

### Phase 1: Evaluation (1 week)

```bash
# Install Linkerd in staging
linkerd install | kubectl apply -f -

# Inject to staging namespace
kubectl annotate namespace apps-staging linkerd.io/inject=enabled
kubectl rollout restart deployment -n apps-staging

# Monitor for issues
linkerd viz stat deployments -n apps-staging
```

### Phase 2: Staging Deployment (2 weeks)

1. Deploy Linkerd to apps-staging
2. Configure permissive mTLS (monitoring only)
3. Validate application functionality
4. Measure performance impact
5. Tune resource limits

### Phase 3: Production Rollout (2 weeks)

```bash
# 1. Install control plane
linkerd install | kubectl apply -f -

# 2. Gradual rollout - one namespace at a time
kubectl annotate namespace apps-production linkerd.io/inject=enabled
kubectl rollout restart deployment -n apps-production

# 3. Monitor
linkerd viz dashboard &

# 4. Enable STRICT mTLS (after validation)
kubectl apply -f linkerd-auth-policy-strict.yaml
```

### Phase 4: Hardening (Ongoing)

1. Implement authorization policies
2. Configure traffic policies (retries, timeouts)
3. Set up distributed tracing
4. Monitor mTLS certificate expiry
5. Regular security audits

---

## mTLS Verification

### Linkerd

```bash
# Check mTLS status between pods
linkerd viz edges deployment -n apps-production

# Expected output shows true in the mTLS column:
# SRC                  DST           SRC_NS           DST_NS           SECURED
# khanect-web          khanect-api   apps-production  apps-production  true
# khanect-api          postgres      apps-production  data             true

# Tap traffic to verify encryption
linkerd viz tap deployment/khanect-api -n apps-production

# Check certificates
linkerd identity deployment/khanect-api -n apps-production
```

### Istio

```bash
# Check mTLS status
istioctl authn tls-check deployment/khanect-api.apps-production

# Verify peer authentication
kubectl get peerauthentication -n apps-production

# Check authorization policies
kubectl get authorizationpolicy -n apps-production
```

---

## Compliance and Security

### HIPAA Considerations

| Requirement | Linkerd Implementation | Istio Implementation |
|-------------|------------------------|----------------------|
| Access Control | Authorization policies | RBAC policies |
| Audit Controls | Prometheus metrics | Kiali audit logs |
| Integrity | mTLS + certificate pinning | mTLS + Citadel |
| Person/Entity Authentication | SPIFFE identities | SPIFFE identities |

### Certificate Management

```yaml
# Linkerd: Automatic rotation
# Certificates rotate every 24 hours automatically
# No action required

# Istio: Custom certificate duration
apiVersion: security.istio.io/v1beta1
kind: PeerAuthentication
metadata:
  name: default
  namespace: apps-production
spec:
  mtls:
    mode: STRICT
  # Certificate TTL can be configured in Citadel
```

---

## Monitoring and Alerting

### Key Metrics

| Metric | Tool | Alert Threshold |
|--------|------|-----------------|
| mTLS Handshake Failures | Linkerd/Istio metrics | > 5 in 5 minutes |
| Certificate Expiry | cert-manager | < 7 days |
| Proxy Resource Usage | Prometheus | > 80% limit |
| Control Plane Health | linkerd check / istioctl | Any errors |
| Unauthorized Access | Authz policies | Any blocked requests |

### Dashboards

- **Linkerd**: Built-in dashboard (`linkerd viz dashboard`)
- **Istio**: Kiali (`istioctl dashboard kiali`)
- **Grafana**: Import official dashboards for both

---

## Rollback Procedure

### Linkerd

```bash
# Remove injection from namespace
kubectl annotate namespace apps-production linkerd.io/inject-

# Restart deployments to remove proxies
kubectl rollout restart deployment -n apps-production

# Uninstall control plane (if needed)
linkerd uninstall | kubectl delete -f -
```

### Istio

```bash
# Disable injection
kubectl label namespace apps-production istio-injection-

# Restart deployments
kubectl rollout restart deployment -n apps-production

# Uninstall
istioctl uninstall --purge
```

---

## Decision Matrix

| Criteria | Weight | Linkerd | Istio |
|----------|--------|---------|-------|
| Resource Efficiency | High | ✅ | ❌ |
| Operational Simplicity | High | ✅ | ⚠️ |
| Feature Richness | Medium | ⚠️ | ✅ |
| Performance | High | ✅ | ⚠️ |
| Enterprise Support | Medium | ✅ | ✅ |
| Multi-cluster | Low | ⚠️ | ✅ |
| **Total Score** | | **High** | **Medium** |

---

## Recommendation

**Deploy Linkerd** for the following reasons:

1. **Resource Efficiency**: 50% lower resource requirements than Istio
2. **Operational Simplicity**: Easier to understand and troubleshoot
3. **Performance**: Rust-based proxy offers excellent performance
4. **Sufficient Features**: All required mTLS and observability features
5. **Gradual Adoption**: Can be enabled namespace by namespace

### Implementation Timeline

| Week | Activity |
|------|----------|
| 1 | Install Linkerd in staging, evaluate |
| 2-3 | Staging deployment, load testing |
| 4-5 | Production rollout (gradual) |
| 6+ | Hardening, policy implementation |

---

## Related Documents

- EVID-P10-network-default-deny-20260227.yaml
- EVID-P10-network-egress-20260227.yaml
- EVID-P10-network-ingress-20260227.yaml
- EVID-P10-network-segmentation-20260227.md
- EVID-P06-k8s-network-policies-20260227.yaml

---

## References

- Linkerd Documentation: https://linkerd.io/2.14/overview/
- Istio Documentation: https://istio.io/latest/docs/
- CNCF Service Mesh Landscape: https://landscape.cncf.io/
- NIST Zero Trust Architecture: https://www.nist.gov/publications/zero-trust-architecture
