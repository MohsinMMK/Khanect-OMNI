# Deploy Identities Architecture

**Phase:** 06 - DigitalOcean BLR1 Foundation  
**Date:** 2026-02-27  
**Classification:** Security / Identity Architecture  
**Compliance:** HIPAA / DPDP Aligned  

---

## 1. Executive Summary

This document defines the OIDC-based deployment identity architecture for Khanect Omni Health's DigitalOcean Kubernetes infrastructure. The design eliminates long-lived credentials through short-lived OIDC tokens issued by GitHub Actions and consumed by DigitalOcean and Kubernetes clusters.

**Key Principles:**
- Zero long-lived cloud credentials
- Workload identity federation via OIDC
- Least-privilege RBAC per environment
- Automated token rotation (no manual intervention)

---

## 2. OIDC Authentication Flow Architecture

### 2.1 High-Level Flow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           GitHub Actions Runner                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  Workflow: deploy-staging.yml / deploy-production.yml              │   │
│  │                                                                     │   │
│  │  1. Trigger: Push to main / Release tag                           │   │
│  │  2. Request OIDC token from GitHub                                │   │
│  │     POST /repos/{owner}/{repo}/actions/runners/{id}/oidc_token    │   │
│  └────────────────────────────────┬────────────────────────────────────┘   │
│                                   │                                         │
│                                   ▼                                         │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  GitHub OIDC Provider                                               │   │
│  │  - Audience: https://api.digitalocean.com                           │   │
│  │  - Subject: repo:khanect/omni:ref:refs/heads/main                   │   │
│  │  - Claims: repository, environment, workflow, actor                 │   │
│  └────────────────────────────────┬────────────────────────────────────┘   │
│                                   │                                         │
│                                   │ OIDC Token (JWT, 5 min TTL)             │
└───────────────────────────────────┼─────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         DigitalOcean OIDC Provider                          │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  OIDC Trust Configuration                                           │   │
│  │  - Issuer: https://token.actions.githubusercontent.com                │   │
│  │  - JWKS URI: https://token.actions.githubusercontent.com/.well-known│   │
│  │  - Subject Filter: repo:khanect/omni*                               │   │
│  └────────────────────────────────┬────────────────────────────────────┘   │
│                                   │                                         │
│                                   │ Token Validation                        │
│                                   │ - Signature verification                │
│                                   │ - Audience check                        │
│                                   │ - Subject pattern match                 │
│                                   ▼                                         │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  DigitalOcean Token Exchange                                        │   │
│  │  - doctl auth init --access-token $OIDC_TOKEN                       │   │
│  │  - Returns: Short-lived DO API token (1 hour TTL)                   │   │
│  └────────────────────────────────┬────────────────────────────────────┘   │
└───────────────────────────────────┼─────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                    Kubernetes Cluster (BLR1-K8S-01)                         │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  Kubernetes OIDC Authentication                                       │   │
│  │  - API Server: --oidc-issuer-url configured                         │   │
│  │  - ServiceAccount token projection                                    │   │
│  │  - TokenReview API validation                                         │   │
│  └────────────────────────────────┬────────────────────────────────────┘   │
│                                   │                                         │
│                                   ▼                                         │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  RBAC Enforcement                                                   │   │
│  │  - RoleBindings per namespace                                         │   │
│  │  - Least-privilege permissions                                        │   │
│  │  - Impersonation for elevated access                                  │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 2.2 Token Lifecycle

| Token Type | Issuer | TTL | Rotation | Storage |
|------------|--------|-----|----------|---------|
| GitHub OIDC | GitHub | 5 minutes | Automatic per workflow | Memory only |
| DO API Token | DigitalOcean | 1 hour | Per workflow job | Environment variable |
| K8s ServiceAccount | Kubernetes | 1 hour | Automatic projection | In-memory volume |
| K8s OIDC ID Token | Kubernetes | 1 hour | Automatic refresh | Projected volume |

---

## 3. Service Account Definitions

### 3.1 Identity Mapping

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        DEPLOY IDENTITY MATRIX                               │
├──────────────────────────────────┬──────────────────────────────────────────┤
│  Identity                        │  Scope & Permissions                     │
├──────────────────────────────────┼──────────────────────────────────────────┤
│                                  │                                          │
│  ci-apps-staging-deployer        │  Environment: Staging                    │
│  ├─ GitHub Environment: staging  │  Namespace: apps-staging                 │
│  ├─ DO Team: apps-staging        │  Permissions:                            │
│  └─ K8s SA: app-deployer-staging │    - deployments: create, update, delete │
│                                  │    - services: create, update, delete    │
│                                  │    - configmaps: create, update          │
│                                  │    - secrets: create (sealed only)       │
│                                  │    - pods: get, list, delete (rollouts)  │
│                                  │                                          │
├──────────────────────────────────┼──────────────────────────────────────────┤
│                                  │                                          │
│  ci-apps-production-deployer     │  Environment: Production                 │
│  ├─ GitHub Environment: prod     │  Namespace: apps-production              │
│  ├─ DO Team: apps-production     │  Permissions:                            │
│  └─ K8s SA: app-deployer-prod    │    - deployments: create, update         │
│                                  │    - services: create, update            │
│    (No delete on production)     │    - configmaps: create, update          │
│                                  │    - secrets: create (sealed only)       │
│                                  │    - pods: get, list                     │
│                                  │    - NO DELETE permissions               │
│                                  │                                          │
├──────────────────────────────────┼──────────────────────────────────────────┤
│                                  │                                          │
│  ci-platform-deployer            │  Environment: Platform (cluster-wide)    │
│  ├─ GitHub Environment: platform │  Scope: Cluster-wide (limited)           │
│  ├─ DO Team: platform-ops        │  Permissions:                            │
│  └─ K8s SA: platform-admin       │    - namespaces: get, list, create       │
│                                  │    - clusterroles: bind (specific)       │
│                                  │    - crds: get, list                     │
│                                  │    - storageclasses: get, list           │
│                                  │    - nodes: get, list (read-only)        │
│                                  │    - NO secrets access in user ns        │
│                                  │                                          │
└──────────────────────────────────┴──────────────────────────────────────────┘
```

### 3.2 GitHub OIDC Subject Claims

| Service Account | Subject Claim Pattern | Example |
|-----------------|----------------------|---------|
| ci-apps-staging-deployer | `repo:khanect/omni:environment:staging` | `repo:khanect/omni:environment:staging:ref:refs/heads/main` |
| ci-apps-production-deployer | `repo:khanect/omni:environment:production` | `repo:khanect/omni:environment:production:ref:refs/tags/v*` |
| ci-platform-deployer | `repo:khanect/omni:environment:platform` | `repo:khanect/omni:environment:platform:ref:refs/heads/main` |

---

## 4. Token Lifetime and Rotation Policy

### 4.1 Token TTL Matrix

```yaml
TokenLifetimePolicy:
  GitHubOIDCToken:
    default_ttl: "5m"
    max_ttl: "5m"
    refresh: "Automatic per job step"
    
  DigitalOceanAPIToken:
    default_ttl: "1h"
    max_ttl: "24h"  # For long-running jobs only
    rotation_trigger: "Workflow start / Explicit refresh"
    
  KubernetesServiceAccount:
    token_ttl: "1h"
    rotation_method: "Automatic projection refresh"
    warning_threshold: "50m"
    
  SealedSecrets:
    encryption_ttl: "N/A (asymmetric)"
    key_rotation: "90 days"
    scope: "Cluster-wide"
```

### 4.2 Rotation Automation

```yaml
RotationWorkflows:
  EmergencyRotation:
    trigger: "Security incident / Key compromise"
    steps:
      - Revoke OIDC trust relationship
      - Invalidate all active tokens
      - Regenerate OIDC provider certificates
      - Update GitHub secrets
      - Notify: security@khanect.health
      
  ScheduledRotation:
    trigger: "Every 90 days"
    automation: "GitHub Actions cron workflow"
    steps:
      - Generate new OIDC trust configuration
      - Apply to DigitalOcean (blue/green)
      - Update Kubernetes OIDC issuer config
      - Verify all service accounts
      - Remove old configuration after 7 days
```

### 4.3 Token Revocation

| Scenario | Action | Time to Effect |
|----------|--------|----------------|
| Compromised GitHub token | Revoke OIDC trust | Immediate |
| Compromised DO token | Revoke at DO API | < 30 seconds |
| Compromised K8s token | Delete ServiceAccount | Immediate |
| Employee departure | Remove from GitHub team | Next workflow run |
| Suspicious activity | Enable audit-only mode | Immediate |

---

## 5. Identity Mapping Diagram (Text-Based)

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              IDENTITY HIERARCHY                                 │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │                         GITHUB ORGANIZATION                             │   │
│  │                        Khanect Health (GitHub)                          │   │
│  └────────────────────────────────┬────────────────────────────────────────┘   │
│                                   │                                             │
│           ┌───────────────────────┼───────────────────────┐                     │
│           │                       │                       │                     │
│           ▼                       ▼                       ▼                     │
│  ┌─────────────────┐   ┌─────────────────┐   ┌─────────────────┐               │
│  │   Repository    │   │   Repository    │   │   Repository    │               │
│  │  omni (main)    │   │  omni (release) │   │ infrastructure  │               │
│  │                 │   │                 │   │                 │               │
│  │ Environment:    │   │ Environment:    │   │ Environment:    │               │
│  │ staging         │   │ production      │   │ platform        │               │
│  └────────┬────────┘   └────────┬────────┘   └────────┬────────┘               │
│           │                     │                     │                         │
│           │ OIDC Token          │ OIDC Token          │ OIDC Token              │
│           │ (5 min)             │ (5 min)             │ (5 min)                 │
│           │                     │                     │                         │
│           ▼                     ▼                     ▼                         │
│  ┌─────────────────┐   ┌─────────────────┐   ┌─────────────────┐               │
│  │  GitHub OIDC    │   │  GitHub OIDC    │   │  GitHub OIDC    │               │
│  │  Subject:       │   │  Subject:       │   │  Subject:       │               │
│  │  repo:khanect/* │   │  repo:khanect/* │   │  repo:khanect/* │               │
│  │  env:staging    │   │  env:production │   │  env:platform   │               │
│  └────────┬────────┘   └────────┬────────┘   └────────┬────────┘               │
│           │                     │                     │                         │
│           └─────────────────────┼─────────────────────┘                         │
│                                 │                                               │
│                                 ▼                                               │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │                    DIGITALOCEAN OIDC PROVIDER                           │   │
│  │                                                                         │   │
│  │  Trust Relationships:                                                   │   │
│  │  ┌─────────────────────────────────────────────────────────────────┐   │   │
│  │  │ 1. Staging Trust    │ sub: repo:khanect/omni:env:staging        │   │   │
│  │  │ 2. Production Trust │ sub: repo:khanect/omni:env:production     │   │   │
│  │  │ 3. Platform Trust   │ sub: repo:khanect/omni:env:platform       │   │   │
│  │  └─────────────────────────────────────────────────────────────────┘   │   │
│  └────────────────────────────────┬────────────────────────────────────────┘   │
│                                   │                                             │
│           ┌───────────────────────┼───────────────────────┐                     │
│           │                       │                       │                     │
│           ▼                       ▼                       ▼                     │
│  ┌─────────────────┐   ┌─────────────────┐   ┌─────────────────┐               │
│  │   DO API Token  │   │   DO API Token  │   │   DO API Token  │               │
│  │   (Staging)     │   │  (Production)   │   │   (Platform)    │               │
│  │   1 hour TTL    │   │   1 hour TTL    │   │   1 hour TTL    │               │
│  └────────┬────────┘   └────────┬────────┘   └────────┬────────┘               │
│           │                     │                     │                         │
│           │                     │                     │                         │
│           ▼                     ▼                     ▼                         │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │                 DIGITALOCEAN KUBERNETES CLUSTER (BLR1)                  │   │
│  │                                                                         │   │
│  │  ┌─────────────────┬─────────────────┬─────────────────────────────┐   │   │
│  │  │  apps-staging   │ apps-production │     kube-system             │   │   │
│  │  │     ns          │      ns         │     (platform)              │   │   │
│  │  ├─────────────────┼─────────────────┼─────────────────────────────┤   │   │
│  │  │ ServiceAccount: │ ServiceAccount: │   ServiceAccount:           │   │   │
│  │  │ app-deployer-   │ app-deployer-   │   platform-admin            │   │   │
│  │  │ staging         │ production      │                             │   │   │
│  │  ├─────────────────┼─────────────────┼─────────────────────────────┤   │   │
│  │  │ RoleBindings:   │ RoleBindings:   │   ClusterRoleBindings:      │   │   │
│  │  │ - deployer      │ - deployer      │   - namespace-admin         │   │   │
│  │  │ - secret-reader │ - secret-reader │   - node-reader             │   │   │
│  │  │ - pod-manager   │ - pod-viewer    │   - storage-reader          │   │   │
│  │  └─────────────────┴─────────────────┴─────────────────────────────┘   │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## 6. Compliance Mapping

### 6.1 HIPAA Alignment

| HIPAA Requirement | Implementation | Evidence |
|-------------------|----------------|----------|
| 164.312(a)(1) - Access Control | OIDC + RBAC per environment | This document |
| 164.312(a)(2)(i) - Unique User ID | GitHub actor attribution in audit logs | EVID-P06-audit-config |
| 164.312(a)(2)(ii) - Emergency Access | Break-glass ServiceAccount procedure | EVID-P06-emergency-access |
| 164.312(b) - Audit Controls | All token exchanges logged | EVID-P06-audit-config |
| 164.312(c)(1) - Integrity | Short-lived tokens prevent replay | Token TTL policy |
| 164.312(d) - Person/Entity Auth | OIDC signature verification | DO OIDC provider config |

### 6.2 DPDP Alignment

| DPDP Principle | Implementation |
|----------------|----------------|
| Data Fiduciary Responsibility | Audit trail for all deployments |
| Purpose Limitation | ServiceAccounts scoped to specific functions |
| Data Minimization | No long-lived credentials stored |
| Security Safeguards | OIDC + mTLS + RBAC layered defense |
| Access Control | Least-privilege, environment-segregated |

---

## 7. References

- [EVID-P06-security-oidc-setup-20260227.md](./EVID-P06-security-oidc-setup-20260227.md) - Setup instructions
- [EVID-P06-security-service-accounts-20260227.yaml](./EVID-P06-security-service-accounts-20260227.yaml) - K8s manifests
- [EVID-P06-security-pod-security-20260227.yaml](./EVID-P06-security-pod-security-20260227.yaml) - Pod security policies
- [EVID-P06-security-hardening-checklist-20260227.json](./EVID-P06-security-hardening-checklist-20260227.json) - Security controls

---

**Approved By:** Security Team  
**Review Date:** 2026-03-27  
**Version:** 1.0
