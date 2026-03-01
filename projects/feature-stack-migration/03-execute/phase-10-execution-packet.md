# Phase 10 Execution Packet: Security Baseline And Secrets Program

**Status:** In Progress  
**Orchestrator:** Owner (Program Director)  
**Execution Model:** 1 Orchestrator + 5 Subagents (Parallel Wave)  
**Date:** 2026-02-27

---

## Phase Context

**Objective:** Apply minimum security baseline before domain migration execution.

**In Scope:**
- Secrets management (Vault/External Secrets Operator)
- Security scanning (Trivy, SonarQube)
- Network hardening (default-deny policies)
- CI security gates
- Release gates and approval workflows

**Out Of Scope:**
- External pentest program (scheduled for Phase 28)
- Advanced threat detection (in later phases)

**Dependencies:** Phases 06-09 (Infrastructure, Supabase, Redis/Temporal, Observability) - COMPLETE ✅

---

## Subagent Tasking

### Subagent 1: Security Engineer (Secrets Management)
**Task:** Implement secrets management infrastructure

**Deliverables:**
1. `EVID-P10-secrets-vault-20260227.yaml` - HashiCorp Vault deployment
2. `EVID-P10-secrets-eso-20260227.yaml` - External Secrets Operator configuration
3. `EVID-P10-secrets-rotation-20260227.md` - Secret rotation policies and procedures
4. `EVID-P10-secrets-injection-20260227.md` - Secret injection patterns
5. `EVID-P10-secrets-audit-20260227.yaml` - Secret access audit logging

**Requirements:**
- Vault deployed in `platform` namespace
- Auto-unseal with cloud KMS
- ESO for Kubernetes-native secret syncing
- Dynamic secrets for databases
- 90-day rotation for static secrets
- Audit logging for all secret access

**Acceptance Criteria:**
- Vault operational
- Secrets syncing to namespaces
- Rotation procedures tested

---

### Subagent 2: Security Engineer (Scanning)
**Task:** Implement security scanning infrastructure

**Deliverables:**
1. `EVID-P10-scanning-trivy-20260227.yaml` - Trivy vulnerability scanner deployment
2. `EVID-P10-scanning-sonarqube-20260227.yaml` - SonarQube SAST deployment
3. `EVID-P10-scanning-policies-20260227.md` - Scanning policies and thresholds
4. `EVID-P10-scanning-ci-gates-20260227.md` - CI security gate configuration
5. `EVID-P10-scanning-supply-chain-20260227.md` - Supply chain security (SBOM, signing)

**Scanning Requirements:**
- Container image scanning on every build
- SAST on every PR
- Dependency vulnerability scanning
- Secrets detection in code
- SBOM generation
- Image signing with Cosign
- Block on CRITICAL vulnerabilities

**Acceptance Criteria:**
- Scanning tools deployed
- CI gates configured
- Policies enforced

---

### Subagent 3: Security Engineer (Network Hardening)
**Task:** Implement network security controls

**Deliverables:**
1. `EVID-P10-network-default-deny-20260227.yaml` - Default-deny network policies
2. `EVID-P10-network-egress-20260227.yaml` - Egress control policies
3. `EVID-P10-network-ingress-20260227.yaml` - Ingress hardening
4. `EVID-P10-network-segmentation-20260227.md` - Network segmentation documentation
5. `EVID-P10-network-mtls-20260227.md` - Service-to-service mTLS

**Network Requirements:**
- Default-deny all ingress/egress
- Explicit allow policies only
- Egress to external limited to necessary endpoints
- Namespace segmentation (apps, data, platform)
- Service mesh mTLS (optional, Istio/Linkerd)

**Acceptance Criteria:**
- Network policies applied
- Connectivity verified
- Segmentation tested

---

### Subagent 4: DevSecOps Engineer (CI/CD Security)
**Task:** Implement CI/CD security gates and release workflows

**Deliverables:**
1. `EVID-P10-ci-security-gates-20260227.yaml` - GitHub Actions security workflows
2. `EVID-P10-ci-approval-flows-20260227.md` - Release approval workflows
3. `EVID-P10-ci-deployment-gates-20260227.md` - Deployment gate configuration
4. `EVID-P10-ci-rollback-20260227.md` - Rollback procedures
5. `EVID-P10-ci-compliance-20260227.md` - Compliance validation in CI

**CI Security Requirements:**
- Security scan gates (block on CRITICAL)
- Manual approval for production deploys
- Automated rollback on health check failure
- Compliance checklist validation
- Signed container images required
- SBOM generation and storage
- No secrets in code (detected by scanning)

**Acceptance Criteria:**
- CI workflows updated
- Gates enforced
- Rollback tested

---

### Subagent 5: QA/Security Validator
**Task:** Validate security baseline and compliance

**Deliverables:**
1. `EVID-P10-qa-security-baseline-20260227.md` - Security baseline validation
2. `EVID-P10-qa-penetration-checklist-20260227.md` - Internal pentest checklist
3. `EVID-P10-qa-compliance-validation-20260227.md` - Compliance validation
4. `EVID-P10-qa-remediation-tracker-20260227.md` - Finding remediation tracker
5. `EVID-P10-qa-sign-off-checklist-20260227.md` - Phase sign-off checklist

**Validation Coverage:**
- Secrets management verified
- Scanning tools operational
- Network policies enforced
- CI gates blocking appropriately
- No CRITICAL vulnerabilities in base images
- Compliance controls verified

**Acceptance Criteria:**
- All security controls validated
- No CRITICAL or HIGH issues open
- Compliance checklist complete

---

## Integration Points

| Subagent | Depends On | Integrates With |
|----------|------------|-----------------|
| 1 (Secrets) | Phase 06 (K8s) | 4 (CI secret injection) |
| 2 (Scanning) | Phase 06 (K8s) | 4 (CI gates) |
| 3 (Network) | Phase 06 (Network policies) | 5 (validation) |
| 4 (CI/CD) | Phase 05 (CI), 1, 2 (tools) | 5 (validation) |
| 5 (QA) | 1, 2, 3, 4 (All) | Program tracker, closure pack |

---

## Evidence Package Structure

```
evidence/phase-10/
├── EVID-P10-secrets-*
├── EVID-P10-scanning-*
├── EVID-P10-network-*
├── EVID-P10-ci-*
├── EVID-P10-qa-*
├── EVID-P10-closure-pack-20260227-final.md
└── README.md
```

---

## Validation Commands

```bash
# Secrets
kubectl get externalsecrets -A
vault status

# Scanning
kubectl get pods -n platform | grep trivy
kubectl get pods -n platform | grep sonarqube

# Network
kubectl get networkpolicies -A
kubectl exec -it <pod> -- curl -v <target>  # test connectivity

# CI
gh workflow view security-scan
```

---

## Orchestrator Checklist

- [x] Execution packet created
- [ ] Subagents assigned and launched
- [ ] Daily checkpoint updates
- [ ] Blocker tracking and escalation
- [ ] Deliverables collected and validated
- [ ] Closure pack created
- [ ] Trackers updated
- [ ] Phase marked complete

---

**Next:** Phase 11 (Auth Integration And JWT Gateway) - pending Phase 10 closure
