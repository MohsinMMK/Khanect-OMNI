# Khanect Omni Health - BLR1 Kubernetes Platform Guide

**Document ID:** EVID-P06-k8s-platform-guide-20260227  
**Phase:** 06 - DigitalOcean BLR1 Foundation  
**Date:** 2026-02-27  
**Version:** 1.0  
**Status:** Production Ready  

---

## Table of Contents

1. [Overview](#overview)
2. [Namespace Naming Conventions](#namespace-naming-conventions)
3. [RBAC Assignment Guidelines](#rbac-assignment-guidelines)
4. [Requesting New Namespaces](#requesting-new-namespaces)
5. [Troubleshooting Commands](#troubleshooting-commands)
6. [Platform Team Contacts](#platform-team-contacts)
7. [Quick Reference](#quick-reference)

---

## Overview

This guide documents the Kubernetes platform foundation for the Khanect Omni Health Hospital Management SaaS running on DigitalOcean Kubernetes Service (DOKS) in the BLR1 (Bangalore) region.

### Cluster Details

| Attribute | Value |
|-----------|-------|
| **Cluster Name** | khanect-omni-blr1 |
| **Region** | BLR1 (Bangalore) |
| **Provider** | DigitalOcean Kubernetes Service (DOKS) |
| **Kubernetes Version** | 1.29.x |
| **Network CNI** | Cilium |
| **Ingress Controller** | ingress-nginx |
| **GitOps** | ArgoCD |

### Namespace Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           BLR1 Cluster                                  │
├──────────────┬──────────────┬──────────────┬──────────────┬─────────────┤
│   platform   │   supabase   │     data     │ apps-staging │apps-prod    │
│              │   (Phase 07) │   (Phase 08) │              │(HIPAA)      │
├──────────────┼──────────────┼──────────────┼──────────────┼─────────────┤
│ ingress-nginx│  PostgreSQL  │    Redis     │  Web App     │  Web App    │
│ cert-manager │  Supabase    │   Temporal   │  API         │  API        │
│ external-dns │  API         │  RabbitMQ    │  Workers     │  Workers    │
└──────────────┴──────────────┴──────────────┴──────────────┴─────────────┘
```

---

## Namespace Naming Conventions

### Standard Namespace Names

| Namespace | Purpose | Environment Label |
|-----------|---------|-------------------|
| `platform` | Infrastructure services (ingress, cert-manager) | `infrastructure` |
| `supabase` | Self-hosted database and API (Phase 07) | `production` |
| `data` | Cache and queue services (Phase 08) | `production` |
| `apps-staging` | Staging application workloads | `staging` |
| `apps-production` | Production application workloads | `production` |
| `observability` | Monitoring stack (Phase 09) | `infrastructure` |

### Required Labels

Every namespace must have these labels:

```yaml
labels:
  environment: [infrastructure|staging|production]
  tier: [platform|data-layer|application|observability]
  managed-by: platform-team
  cost-center: [platform-ops|data-services|engineering]
  data-classification: [none|internal|sensitive]
  compliance-scope: [none|hipaa]
  backup-enabled: "true|false"
  dr-tier: [critical|standard]
```

### Required Annotations

```yaml
annotations:
  khanect.omni/owner: "team@khanect.omni"
  khanect.omni/slack-channel: "#channel-name"
  khanect.omni/oncall: "oncall-rotation"
  khanect.omni/docs: "https://wiki.khanect.omni/..."
  khanect.omni/description: "Brief description"
```

---

## RBAC Assignment Guidelines

### Role Hierarchy

```
┌─────────────────────────────────────────────────────────────────┐
│                    platform-admin (ClusterRole)                 │
│                      Full cluster access                        │
│                    Platform Team Only                           │
└─────────────────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
   ┌────▼─────┐         ┌────▼─────┐         ┌────▼─────┐
   │ namespace│         │ namespace│         │ observability-│
   │  -admin  │         │-developer│         │   reader   │
   │  (Role)  │         │  (Role)  │         │(ClusterRole)│
   │Full NS   │         │Deploy/   │         │Metrics/Logs│
   │access    │         │Config    │         │access      │
   └──────────┘         └──────────┘         └──────────┘
        │                     │
   ┌────▼─────┐         ┌────▼─────┐
   │ namespace│         │  cicd-   │
   │ -viewer  │         │ deployer │
   │  (Role)  │         │  (Role)  │
   │Read-only │         │CI/CD only│
   └──────────┘         └──────────┘
```

### Permission Matrix

| Role | Pods | Deployments | Secrets | ConfigMaps | NetworkPolicy | RBAC |
|------|------|-------------|---------|------------|---------------|------|
| **platform-admin** | CRUD | CRUD | CRUD | CRUD | CRUD | CRUD |
| **namespace-admin** | CRUD | CRUD | CRUD | CRUD | CRUD | Read |
| **namespace-developer** | CRUD | CRUD | Read* | CRUD | Read | - |
| **namespace-viewer** | Read | Read | - | Read | Read | - |
| **cicd-deployer** | CRUD | CRUD | Read | CRUD | - | - |

*Secrets: Read in production, CRUD in staging

### Assigning RBAC

#### Add a Developer to Staging

```bash
# Create RoleBinding for developer access in staging
kubectl create rolebinding staging-developer-<name> \
  --role=namespace-developer \
  --user=<email>@khanect.omni \
  -n apps-staging
```

#### Add SRE to Production

```bash
# Create RoleBinding for admin access in production
kubectl create rolebinding production-admin-<name> \
  --role=namespace-admin \
  --user=<email>@khanect.omni \
  -n apps-production
```

#### Verify Permissions

```bash
# Check what a user can do
kubectl auth can-i --list --as=<email>@khanect.omni -n apps-staging

# Check specific permission
kubectl auth can-i create deployments --as=<email>@khanect.omni -n apps-production
```

---

## Requesting New Namespaces

### Process

1. **Create Ticket**: File a request in the Platform Team Jira board
2. **Approval**: Namespace requires approval from:
   - Tech Lead (for app namespaces)
   - Security Team (for HIPAA-scope namespaces)
   - Platform Lead (for infrastructure namespaces)
3. **Provisioning**: Platform team provisions within 2 business days
4. **Handoff**: Documentation and access credentials provided

### Request Template

```markdown
**Namespace Request**

- **Proposed Name**: (follow convention: apps-<env> or <service>)
- **Purpose**: Brief description
- **Environment**: [staging|production|infrastructure]
- **HIPAA Scope**: [yes|no]
- **Resource Requirements**:
  - CPU: X cores
  - Memory: X Gi
  - Pods: X
- **Owner Team**: 
- **Slack Channel**: 
- **On-call Rotation**: 
- **Expected Workloads**: (deployments, statefulsets, etc.)
- **External Access Required**: [yes|no] - describe
- **Data Classification**: [none|internal|sensitive]
```

### Naming Restrictions

✅ **Allowed:**
- `apps-staging-<feature>` (temporary feature branches)
- `data-<service>` (new data service)
- `observability-<tool>` (monitoring extension)

❌ **Not Allowed:**
- Names starting with `kube-` (reserved)
- Names containing PII or sensitive info
- Single-word generic names (`test`, `dev`, `prod`)

---

## Troubleshooting Commands

### Namespace Issues

```bash
# List all namespaces with labels
kubectl get namespaces --show-labels

# Check namespace resource quotas
kubectl describe resourcequota -n <namespace>

# Check namespace limit ranges
kubectl describe limitrange -n <namespace>

# View all resources in a namespace
kubectl get all -n <namespace>

# Check events in namespace
kubectl get events -n <namespace> --sort-by='.lastTimestamp'
```

### RBAC Issues

```bash
# Check if user has permission
kubectl auth can-i <verb> <resource> --as=<user> -n <namespace>

# List all roles in a namespace
kubectl get roles -n <namespace>

# List all role bindings
kubectl get rolebindings -n <namespace>

# Describe a specific role
kubectl describe role <role-name> -n <namespace>

# Check cluster roles
kubectl get clusterroles | grep khanect

# View effective permissions for a service account
kubectl auth can-i --list --as=system:serviceaccount:<ns>:<sa> -n <namespace>
```

### Network Policy Issues

```bash
# List all network policies
kubectl get networkpolicies -A

# Check if network policy is blocking traffic
# (requires Cilium Hubble or similar)
hubble observe --namespace <namespace> --verdict DROPPED

# Test connectivity between pods
kubectl run debug --rm -it --image=nicolaka/netshoot -- /bin/bash
curl -v http://<service>.<namespace>.svc.cluster.local

# Check pod labels (must match network policy selectors)
kubectl get pods -n <namespace> --show-labels
```

### Resource Quota Issues

```bash
# Check current quota usage
kubectl describe resourcequota <quota-name> -n <namespace>

# Example output shows:
#   pods          15    20    # 15 pods used, 20 limit
#   limits.cpu    12    16    # 12 cores used, 16 limit

# Find which pods are consuming resources
kubectl top pods -n <namespace>

# Check for pending pods (may indicate quota issues)
kubectl get pods -n <namespace> | grep Pending
```

### Common Issues

#### Issue: `Forbidden: exceeded quota`

```bash
# Check current usage
kubectl describe resourcequota -n <namespace>

# Solutions:
# 1. Request quota increase from Platform Team
# 2. Clean up unused resources
# 3. Optimize resource requests/limits
```

#### Issue: `Network is unreachable` / Connection timeouts

```bash
# Check if network policies are blocking
kubectl get networkpolicies -n <namespace>

# Check DNS resolution
kubectl run dns-test --rm -it --image=busybox -- nslookup kubernetes.default

# Verify service endpoints
kubectl get endpoints <service> -n <namespace>
```

#### Issue: `ImagePullBackOff`

```bash
# Check image pull secrets
kubectl get serviceaccount default -n <namespace> -o yaml

# Verify registry access
kubectl describe pod <pod-name> -n <namespace> | grep -A5 Events
```

---

## Platform Team Contacts

### Team Structure

| Role | Responsibility | Contact |
|------|----------------|---------|
| **Platform Lead** | Architecture decisions, escalations | platform-lead@khanect.omni |
| **SRE On-call** | Production incidents, 24/7 | sre-oncall@khanect.omni |
| **Security Team** | Security reviews, HIPAA compliance | security@khanect.omni |
| **Data Platform** | Database, cache, queues | data-team@khanect.omni |

### Communication Channels

| Channel | Purpose | Response Time |
|---------|---------|---------------|
| `#platform-ops` | General platform questions | Business hours |
| `#sre-alerts` | Production alerts | 24/7 |
| `#security` | Security incidents | 24/7 |
| `#data-platform` | Database/cache issues | Business hours |
| `platform-oncall` | PagerDuty rotation | 24/7 |

### Escalation Path

```
1. L1: Check documentation and runbooks
        ↓
2. L2: Ask in #platform-ops Slack
        ↓
3. L3: Page on-call engineer (P2 incidents)
        ↓
4. L4: Escalate to Platform Lead (P1 incidents)
```

### Incident Severity

| Severity | Definition | Example | Response |
|----------|------------|---------|----------|
| **P1** | Complete outage | All services down | 15 min |
| **P2** | Major degradation | Production DB slow | 30 min |
| **P3** | Minor issue | Staging issue | 4 hours |
| **P4** | Question/Request | New namespace | 2 days |

---

## Quick Reference

### Essential kubectl Commands

```bash
# Get cluster info
kubectl cluster-info

# Switch contexts
kubectl config use-context khanect-blr1

# View all namespaces
kubectl get ns

# Get pods in all namespaces
kubectl get pods -A

# Get node status
kubectl get nodes -o wide

# Check cluster events
kubectl get events --sort-by='.lastTimestamp' -A

# Top resource consumers
kubectl top nodes
kubectl top pods -A
```

### Namespace-Specific Shortcuts

```bash
# Set default namespace
kubectl config set-context --current --namespace=apps-production

# Run command in specific namespace
kubectl get pods -n apps-staging

# Execute into pod
kubectl exec -it <pod-name> -n <namespace> -- /bin/sh

# Port forward to pod
kubectl port-forward <pod-name> 8080:80 -n <namespace>
```

### Resource Shortcuts

| Long Name | Short Name |
|-----------|------------|
| namespaces | ns |
| pods | po |
| services | svc |
| deployments | deploy |
| configmaps | cm |
| secrets | secret |
| persistentvolumeclaims | pvc |
| serviceaccounts | sa |
| roles | - |
| rolebindings | - |
| networkpolicies | netpol |
| resourcequotas | quota |
| limitranges | limits |

### File Locations

| Component | Path |
|-----------|------|
| Namespace definitions | `EVID-P06-k8s-namespaces-20260227.yaml` |
| RBAC policies | `EVID-P06-k8s-rbac-baseline-20260227.yaml` |
| Resource quotas | `EVID-P06-k8s-resource-quotas-20260227.yaml` |
| Network policies | `EVID-P06-k8s-network-policies-20260227.yaml` |
| This guide | `EVID-P06-k8s-platform-guide-20260227.md` |

---

## Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-02-27 | Platform Team | Initial release - Phase 06 |

---

## Approval

| Role | Name | Date | Signature |
|------|------|------|-----------|
| Platform Lead | | | |
| Security Lead | | | |
| Engineering Lead | | | |

---

**Khanect Omni Health - Platform Team**  
*Secure. Compliant. Reliable.*
