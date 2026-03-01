# Phase 06 Execution Packet: DigitalOcean BLR1 Foundation

**Status:** In Progress  
**Orchestrator:** Owner (Program Director)  
**Execution Model:** 1 Orchestrator + 5 Subagents (Parallel Wave)  
**Date:** 2026-02-27

---

## Phase Context

**Objective:** Provision BLR1 infrastructure baseline for staged migration execution.

**In Scope:**
- DOKS (DigitalOcean Kubernetes) cluster provisioning
- VPC networking, subnets, load balancers
- Ingress controller (NGINX/Traefik) with TLS termination
- Container registry setup
- Namespaces and baseline RBAC

**Out Of Scope:**
- Domain deployments beyond platform validation
- Application workloads

**Dependencies:** Phase 05 (Contract-First API Program) - COMPLETE ✅

---

## Subagent Tasking

### Subagent 1: Infrastructure/Terraform Specialist
**Task:** Design and implement Terraform modules for BLR1 infrastructure

**Deliverables:**
1. `EVID-P06-terraform-doks-20260227.tf` - DOKS cluster module (variables, resources, outputs)
2. `EVID-P06-terraform-network-20260227.tf` - VPC, subnets, firewall rules
3. `EVID-P06-terraform-ingress-20260227.tf` - Ingress controller, cert-manager, TLS certs
4. `EVID-P06-terraform-registry-20260227.tf` - Container registry configuration
5. `EVID-P06-terraform-backend-config-20260227.md` - State backend setup (S3-compatible/DigitalOcean Spaces)

**Requirements:**
- DigitalOcean provider v2.34.0+
- Kubernetes provider v2.24.0+
- Helm provider v2.12.0+
- Remote state with locking
- Environment separation (staging/production)
- Cost optimization tags

**Acceptance Criteria:**
- Terraform plan succeeds with no errors
- Modules are composable and reusable
- State backend configured with encryption

---

### Subagent 2: Kubernetes Platform Engineer
**Task:** Design namespace structure and RBAC policies

**Deliverables:**
1. `EVID-P06-k8s-namespaces-20260227.yaml` - Namespace definitions per environment/service
2. `EVID-P06-k8s-rbac-baseline-20260227.yaml` - RBAC roles, role bindings, service accounts
3. `EVID-P06-k8s-resource-quotas-20260227.yaml` - Resource quotas and limits per namespace
4. `EVID-P06-k8s-network-policies-20260227.yaml` - Default-deny + explicit allow policies
5. `EVID-P06-k8s-platform-guide-20260227.md` - Platform operations guide

**Namespace Structure:**
```
platform/          # Ingress, cert-manager, monitoring
supabase/          # Self-hosted Supabase (Phase 07)
data/              # Redis, Temporal (Phase 08)
apps-staging/      # Staging workloads
apps-production/   # Production workloads
observability/     # Monitoring, logging (Phase 09)
```

**Acceptance Criteria:**
- All namespaces defined with labels/annotations
- RBAC follows least-privilege principle
- Network policies default-deny with required allowances

---

### Subagent 3: SRE/Reliability Engineer
**Task:** Validate cluster readiness and create operational runbooks

**Deliverables:**
1. `EVID-P06-sre-readiness-checklist-20260227.md` - Cluster readiness validation checklist
2. `EVID-P06-sre-health-checks-20260227.yaml` - Kubernetes health probes and checks
3. `EVID-P06-sre-runbook-cluster-ops-20260227.md` - Cluster operations runbook
4. `EVID-P06-sre-monitoring-hooks-20260227.yaml` - Prometheus ServiceMonitors, alerting rules
5. `EVID-P06-sre-validation-report-20260227.md` - Validation execution report

**Readiness Checks:**
- Node health and capacity
- CoreDNS functionality
- Ingress controller readiness
- Certificate provisioning
- Registry accessibility
- Network connectivity

**Acceptance Criteria:**
- All health checks pass
- Runbooks documented and reviewed
- Monitoring hooks deployed

---

### Subagent 4: Security/Identity Engineer
**Task:** Implement least-privilege deploy identities and security controls

**Deliverables:**
1. `EVID-P06-security-deploy-identities-20260227.md` - Deploy identity architecture
2. `EVID-P06-security-oidc-setup-20260227.md` - OIDC provider configuration for GitHub Actions
3. `EVID-P06-security-service-accounts-20260227.yaml` - Kubernetes service accounts per workload
4. `EVID-P06-security-pod-security-20260227.yaml` - Pod Security Standards/Admission
5. `EVID-P06-security-hardening-checklist-20260227.json` - Security controls checklist

**Identity Requirements:**
- GitHub Actions OIDC trust for DOKS
- Service account per deployment context
- No long-lived credentials in CI/CD
- RBAC bound to specific namespaces

**Acceptance Criteria:**
- OIDC authentication tested end-to-end
- Service accounts created with minimal permissions
- Pod security policies enforced

---

### Subagent 5: QA/Validation Engineer
**Task:** End-to-end validation and evidence collection

**Deliverables:**
1. `EVID-P06-qa-acceptance-tests-20260227.md` - Acceptance test procedures
2. `EVID-P06-qa-validation-results-20260227.json` - Test execution results
3. `EVID-P06-qa-integration-evidence-20260227.md` - Integration validation evidence
4. `EVID-P06-qa-security-gates-20260227.md` - Security gate validation
5. `EVID-P06-qa-sign-off-checklist-20260227.md` - Phase sign-off checklist

**Test Coverage:**
- Infrastructure provisioning (Terraform apply/plan)
- Kubernetes functionality (pod scheduling, networking)
- Ingress routing and TLS termination
- Registry push/pull operations
- Identity authentication (OIDC flow)
- Security controls (network policies, RBAC)

**Acceptance Criteria:**
- All acceptance criteria from phase definition validated
- Evidence collected and catalogued
- No critical or high issues open

---

## Integration Points

| Subagent | Depends On | Integrates With |
|----------|------------|-----------------|
| 1 (Terraform) | None | 2 (K8s resources), 3 (Monitoring hooks) |
| 2 (K8s Platform) | 1 (Cluster provisioned) | 4 (RBAC bindings), 3 (Health checks) |
| 3 (SRE) | 1, 2 (Cluster ready) | 5 (Validation tests) |
| 4 (Security) | 1, 2 (Cluster, Namespaces) | 5 (Security gates) |
| 5 (QA) | 1, 2, 3, 4 (All above) | Program tracker, closure pack |

---

## Evidence Package Structure

```
evidence/phase-06/
├── EVID-P06-terraform-*
├── EVID-P06-k8s-*
├── EVID-P06-sre-*
├── EVID-P06-security-*
├── EVID-P06-qa-*
├── EVID-P06-closure-pack-20260227-final.md
└── README.md
```

---

## Validation Commands

```bash
# Terraform validation
terraform init && terraform validate && terraform plan

# Kubernetes validation
kubectl get nodes -o wide
kubectl get pods -A
kubectl auth can-i --list

# Ingress validation
kubectl get ingress -A
kubectl get certificates -A

# Registry validation
doctl registry login
docker push registry.digitalocean.com/<repo>/<image>:test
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

**Next:** Phase 07 (Self-Hosted Supabase Platform Build) - pending Phase 06 closure
