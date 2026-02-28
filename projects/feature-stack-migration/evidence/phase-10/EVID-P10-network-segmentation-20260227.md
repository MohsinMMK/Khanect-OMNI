# EVID-P10 Network Segmentation Documentation

> **Phase:** 10 - Security Baseline and Secrets Program  
> **Date:** 2026-02-27  
> **Owner:** Security Team / Platform Engineering  
> **Classification:** Internal - Security Architecture  
> **Review Cycle:** Quarterly  

---

## Executive Summary

This document defines the network segmentation architecture for Khanect Omni Health's Kubernetes platform. The segmentation strategy implements **defense in depth** through namespace isolation, default-deny policies, and explicit traffic allowlists. This approach ensures HIPAA/DPDP compliance and protects PHI/PII data across all environments.

---

## Network Segmentation Principles

| Principle | Implementation |
|-----------|----------------|
| **Default Deny** | All traffic denied by default; explicit allow rules only |
| **Namespace Isolation** | Logical boundaries between environments and services |
| **Zero Trust** | No implicit trust between services; all traffic verified |
| **Least Privilege** | Services only access required resources |
| **Audit All Traffic** | All allowed flows logged and monitored |

---

## Namespace Architecture

### Namespace Taxonomy

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         K8s Cluster (BLR1)                              │
├─────────────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌────────────┐  │
│  │   platform   │  │     data     │  │ apps-staging │  │apps-production│ │
│  │  ┌────────┐  │  │  ┌────────┐  │  │  ┌────────┐  │  │  ┌────────┐│  │
│  │  │Ingress │  │  │  │Postgres│  │  │  │  Web   │  │  │  │  Web   ││  │
│  │  │Nginx   │  │  │  │        │  │  │  │  API   │  │  │  │  API   ││  │
│  │  │CertMgr │  │  │  │ Redis  │  │  │  │Workers │  │  │  │Workers ││  │
│  │  │Vault   │  │  │  │Temporal│  │  │  │        │  │  │  │        ││  │
│  │  │Velero  │  │  │  │        │  │  │  └────────┘  │  │  └────────┘│  │
│  │  └────────┘  │  │  └────────┘  │  │              │  │            │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  └────────────┘  │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    observability                                 │   │
│  │  Prometheus | Loki | Grafana | Tempo | Alertmanager             │   │
│  └─────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
```

### Namespace Details

| Namespace | Purpose | Security Level | PHI/PII | Network Policy |
|-----------|---------|----------------|---------|----------------|
| `platform` | Shared infrastructure services | Medium | No | Default-deny + explicit allows |
| `data` | Stateful data services | **Critical** | Yes | Strict isolation, no external egress |
| `apps-staging` | Staging applications | Medium | No (masked) | Default-deny, broader external access |
| `apps-production` | Production applications | **High** | Yes | Default-deny, restricted external |
| `observability` | Monitoring and logging | Medium | No (redacted) | Controlled egress for remote metrics |
| `kube-system` | Kubernetes control plane | Critical | No | Managed by cloud provider |

---

## Traffic Flow Diagrams

### 1. Inbound Traffic Flow

```
┌──────────────────────────────────────────────────────────────────────────┐
│                            INBOUND TRAFFIC                                │
└──────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                        Cloud Load Balancer                               │
│                    (DigitalOcean LB / WAF)                               │
│              TLS 1.3 Termination + DDoS Protection                       │
└──────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                     Ingress-NGINX Controller                             │
│  ┌──────────────────────────────────────────────────────────────────┐    │
│  │  • HSTS Headers                                                  │    │
│  │  • Rate Limiting (10-50 req/s)                                   │    │
│  │  • WAF Rules (OWASP Core)                                        │    │
│  │  • Request Size Limits (10MB)                                    │    │
│  │  • Security Headers (CSP, X-Frame-Options, etc.)                 │    │
│  └──────────────────────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────────────────────┘
                                    │
                    ┌───────────────┼───────────────┐
                    ▼               ▼               ▼
          ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
          │   Web Apps   │  │    API       │  │ Mobile API   │
          │  (Next.js)   │  │  (REST)      │  │   (Sync)     │
          └──────┬───────┘  └──────┬───────┘  └──────┬───────┘
                 │                 │                 │
                 └─────────────────┼─────────────────┘
                                   ▼
                     ┌─────────────────────────┐
                     │   Service Mesh (Opt)    │
                     │    mTLS between pods    │
                     └─────────────────────────┘
```

### 2. Inter-Namespace Traffic Flow

```
┌──────────────────────────────────────────────────────────────────────────┐
│                     INTER-NAMESPACE COMMUNICATION                         │
└──────────────────────────────────────────────────────────────────────────┘

   ┌─────────────────┐
   │  apps-production │
   │  ┌───────────┐  │
   │  │ Web Pods  │──┼──┐
   │  └───────────┘  │  │
   │  ┌───────────┐  │  │    ┌─────────────────────────────────────────┐
   │  │ API Pods  │──┼──┼───▶│           data namespace                │
   │  └───────────┘  │  │    │  ┌─────────┐  ┌─────────┐  ┌────────┐  │
   └─────────────────┘  │    │  │Postgres │  │  Redis  │  │Temporal│  │
                        │    │  │ :5432   │  │ :6379   │  │ :7233  │  │
                        │    │  └─────────┘  └─────────┘  └────────┘  │
                        │    └─────────────────────────────────────────┘
                        │                        ▲
                        │    ┌───────────────────┘
                        │    │
                        │    │    ┌─────────────────────────────────────────┐
                        └───▶│    │         platform namespace              │
                             │    │  ┌─────────┐  ┌─────────┐  ┌────────┐  │
                             │    │  │Ingress  │  │  Vault  │  │Cert-   │  │
                             │    │  │Nginx    │  │         │  │Manager │  │
                             └───▶│  └─────────┘  └─────────┘  └────────┘  │
                                  └─────────────────────────────────────────┘

LEGEND:
  ───▶  Allowed traffic (NetworkPolicy permit)
  ──X─  Denied traffic (default-deny)
```

### 3. Egress Traffic Flow

```
┌──────────────────────────────────────────────────────────────────────────┐
│                        EGRESS TRAFFIC FLOW                                │
└──────────────────────────────────────────────────────────────────────────┘

┌──────────────────┐     ┌────────────────────────────────────────────────┐
│ apps-production  │     │           EGRESS GATEWAY (Optional)            │
│                  │     │  ┌──────────────────────────────────────────┐  │
│  Web/API Pods    │────▶│  │  • Source NAT                              │  │
│                  │     │  │  • External API Whitelist Enforcement      │  │
└──────────────────┘     │  │  • Traffic Logging                         │  │
                         │  │  • DLP Inspection                          │  │
┌──────────────────┐     │  └──────────────────────────────────────────┘  │
│ apps-staging     │────▶│                                                │
│                  │     │  ALLOWED EXTERNAL DESTINATIONS:               │
└──────────────────┘     │  • Supabase Cloud (:443, :6543)               │
                         │  • ABDM Endpoints (:443)                      │
┌──────────────────┐     │  • WhatsApp API (:443)                        │
│ observability    │────▶│  • Sentry/Grafana (:443)                      │
│                  │     │  • NTP Servers (:123)                         │
└──────────────────┘     └────────────────────────────────────────────────┘
                                                  │
                    ┌─────────────────────────────┼─────────────────────────────┐
                    ▼                             ▼                             ▼
            ┌──────────────┐              ┌──────────────┐              ┌──────────────┐
            │   Internet   │              │  Cloud APIs  │              │  Time Sync   │
            │   (HTTPS)    │              │  (Managed)   │              │    (NTP)     │
            └──────────────┘              └──────────────┘              └──────────────┘

┌──────────────────┐
│     data         │     NO EXTERNAL EGRESS (except backup)
│  Postgres/Redis  │────▶ Velero Backup Only (S3 :443)
└──────────────────┘
```

### 4. Data Flow for PHI/PII

```
┌──────────────────────────────────────────────────────────────────────────┐
│                    PHI/PII DATA FLOW (HIPAA/DPDP)                         │
└──────────────────────────────────────────────────────────────────────────┘

┌─────────────┐      ┌─────────────┐      ┌─────────────┐      ┌─────────────┐
│   Patient   │─────▶│  Ingress    │─────▶│   Web/API   │─────▶│  Postgres   │
│   Request   │      │   (TLS 1.3) │      │   (mTLS)    │      │   (Encrypted│
│             │      │             │      │             │      │    at Rest) │
└─────────────┘      └─────────────┘      └─────────────┘      └─────────────┘
       │                                           │
       │                                           │
       ▼                                           ▼
┌─────────────┐                           ┌─────────────┐
│   Audit     │                           │    Redis    │
│    Log      │                           │   (Session) │
│  (Immutable)│                           │   (Encrypted│
└─────────────┘                           └─────────────┘

SECURITY CONTROLS:
  [TLS]  All data in transit encrypted with TLS 1.3
  [mTLS] Service-to-service authentication (optional Istio/Linkerd)
  [RLS]  Row Level Security in Postgres
  [AUDIT] All access logged to immutable audit trail
  [DLP]  PII redaction in logs and error messages
```

---

## Network Policy Matrix

### Ingress Policies (Incoming Traffic)

| From / To | platform | data | apps-staging | apps-production | observability |
|-----------|----------|------|--------------|-----------------|---------------|
| **Internet** | Via LoadBalancer | ❌ DENIED | Via Ingress | Via Ingress | ❌ DENIED |
| **platform** | ✅ Allowed | ❌ DENIED | ❌ DENIED | ❌ DENIED | ❌ DENIED |
| **data** | ❌ DENIED | ✅ Internal | ❌ DENIED | ❌ DENIED | ❌ DENIED |
| **apps-staging** | ✅ Platform svc | ✅ DB ports | ✅ Internal | ❌ DENIED | ❌ DENIED |
| **apps-production** | ✅ Platform svc | ✅ DB ports | ❌ DENIED | ✅ Internal | ❌ DENIED |
| **observability** | ✅ Metrics | ✅ Metrics | ✅ Metrics | ✅ Metrics | ✅ Internal |

### Egress Policies (Outgoing Traffic)

| From / To | External Internet | DNS (kube-system) | data namespace | platform namespace |
|-----------|-------------------|-------------------|----------------|-------------------|
| **platform** | ✅ HTTPS only | ✅ | ❌ | ✅ |
| **data** | ❌ (Backup only) | ✅ | ✅ Internal | ❌ |
| **apps-staging** | ✅ HTTPS broad | ✅ | ✅ DB ports | ✅ |
| **apps-production** | ✅ HTTPS whitelist | ✅ | ✅ DB ports | ✅ |
| **observability** | ✅ Remote metrics | ✅ | ❌ | ✅ |

---

## Port and Protocol Reference

### Internal Services

| Service | Port | Protocol | Namespace | Access From |
|---------|------|----------|-----------|-------------|
| PostgreSQL | 5432 | TCP | data | apps-staging, apps-production |
| PgBouncer | 6543 | TCP | data | apps-staging, apps-production |
| Redis | 6379 | TCP | data | apps-staging, apps-production |
| Temporal Frontend | 7233 | TCP | data | apps-staging, apps-production |
| Temporal Web | 8233 | TCP | data | platform |
| Vault | 8200 | TCP | platform | apps-staging, apps-production |

### External Services (Whitelisted)

| Service | Hostname | Port | Purpose |
|---------|----------|------|---------|
| Supabase Cloud | *.supabase.co | 443, 6543 | Managed Database |
| ABDM | *.abdm.gov.in | 443 | Health Exchange |
| WhatsApp | graph.facebook.com | 443 | Notifications |
| Resend | api.resend.com | 443 | Email |
| Sentry | *.sentry.io | 443 | Error Tracking |
| Grafana | *.grafana.net | 443 | Metrics |
| NTP | pool.ntp.org | 123 | Time Sync |

---

## Compliance Mapping

### HIPAA Requirements

| Requirement | Implementation | Evidence |
|-------------|----------------|----------|
| Access Control (§164.312(a)) | Network policies enforce least privilege | EVID-P10-network-default-deny |
| Transmission Security (§164.312(e)) | TLS 1.3, mTLS option | EVID-P10-network-ingress |
| Audit Controls (§164.312(b)) | Network flow logging | EVID-P09-logs-vector |
| Integrity Controls | Immutable audit logs | EVID-P07-security-audit-config |

### DPDP (India) Requirements

| Requirement | Implementation | Evidence |
|-------------|----------------|----------|
| Data Protection | Network isolation for PHI | EVID-P10-network-segmentation |
| Breach Notification | Alerting on policy violations | EVID-P09-sre-critical-alerts |
| Purpose Limitation | Explicit egress whitelists | EVID-P10-network-egress |
| Storage Limitation | Data namespace access controls | EVID-P10-network-default-deny |

### ABDM Requirements

| Requirement | Implementation | Evidence |
|-------------|----------------|----------|
| API Security | Rate limiting, TLS 1.3 | EVID-P10-network-ingress |
| Consent Audit | Immutable audit logs | EVID-P02-consent-audit-immutability |
| Endpoint Security | Network segmentation | EVID-P10-network-segmentation |

---

## Monitoring and Alerting

### Network Policy Violations

| Metric | Alert Threshold | Response |
|--------|-----------------|----------|
| Blocked egress attempts | > 10/minute | Investigate pod |
| New external connections | Any | Review whitelist |
| Cross-namespace violations | > 5/minute | Security review |
| Rate limit hits | > 100/minute | DDoS check |

### SLO Targets

| Metric | Target | Measurement |
|--------|--------|-------------|
| Network latency (internal) | < 5ms | Prometheus |
| TLS handshake time | < 100ms | Ingress metrics |
| Rate limit effectiveness | 99.9% | Access logs |
| Policy coverage | 100% namespaces | NetworkPolicy count |

---

## Deployment Verification

### Validation Commands

```bash
# 1. Verify all NetworkPolicies are applied
kubectl get networkpolicies --all-namespaces

# 2. Test internal connectivity (should succeed)
kubectl run test-pod --rm -it -n apps-production --image=nicolaka/netshoot -- /bin/bash
nc -zv postgres.data.svc.cluster.local 5432

# 3. Test external connectivity (should fail for data namespace)
kubectl run test-pod --rm -it -n data --image=nicolaka/netshoot -- /bin/bash
curl https://google.com  # Should timeout

# 4. Verify TLS configuration
openssl s_client -connect khanect.io:443 -tls1_3

# 5. Test rate limiting
for i in {1..15}; do curl -s -o /dev/null -w "%{http_code}\n" https://khanect.io; done

# 6. Check HSTS headers
curl -I https://khanect.io | grep -i strict-transport

# 7. Verify WAF blocking
curl -A "sqlmap" https://khanect.io  # Should return 403/444
```

---

## Incident Response

### Network Segmentation Breach

1. **Immediate**: Isolate affected namespace
   ```bash
   kubectl label namespace <affected> network.khanect.io/isolated=true
   ```

2. **Investigation**: Review network flow logs
   ```bash
   kubectl logs -n kube-system -l k8s-app=kube-network-policies | grep DROP
   ```

3. **Remediation**: Apply emergency NetworkPolicy
   ```bash
   kubectl apply -f emergency-deny.yaml
   ```

4. **Recovery**: Gradual policy restoration after root cause

---

## Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-02-27 | Security Team | Initial segmentation documentation |

---

## Related Documents

- EVID-P10-network-default-deny-20260227.yaml
- EVID-P10-network-egress-20260227.yaml
- EVID-P10-network-ingress-20260227.yaml
- EVID-P10-network-mtls-20260227.md
- EVID-P06-k8s-network-policies-20260227.yaml
- EVID-P04-environment-topology-namespace-segmentation-20260227-report.md
