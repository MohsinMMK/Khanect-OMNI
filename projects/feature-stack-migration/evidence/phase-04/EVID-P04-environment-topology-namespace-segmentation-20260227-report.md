# EVID-P04 Environment Topology And Namespace Segmentation

> Date: 2026-02-27
>
> Owner: Owner
>
> Status: Draft
>
> Scope: Phase 04 Subagent 3/5

## Topology

### Environment Topology (dev/stage/prod)
| Environment | Primary Purpose | Isolation Boundary | Data Policy | Release Policy |
|---|---|---|---|---|
| `dev` | Daily integration, feature validation, preview smoke tests | Dedicated dev cluster or local stack; no network trust to stage/prod | Synthetic and masked fixtures only | Auto-deploy from feature branches |
| `stage` | Production-like validation and UAT | Dedicated stage cluster/VPC in BLR1 | No live PHI; masked production snapshots only via approved pipeline | Auto-promote from `main` after CI gates |
| `prod` | Live hospital operations | Dedicated prod cluster/VPC in BLR1 | Live PHI/PII under DPDP + ABDM controls | Manual approval + change window + rollback plan |

### Domain Topology
- Services domain: stateless app workloads (`web`, `backend`, `ai-service`, domain workers, API gateways).
- Infra domain: stateful platform workloads (`supabase`, `postgres`, `redis`, `temporal`, ingress, observability).
- Secrets domain: secret delivery/control plane (`external-secrets`, KMS/Vault integration, rotation jobs, audit emitters).

### Trust Boundary Rule
- No direct service-to-service calls across environments.
- `prod` denies ingress from `dev` and `stage` CIDRs.
- Secrets are never copied between environments; each environment has independent key material.

## Namespace Strategy

### Namespace Taxonomy
Use pattern: `omni-<env>-<domain>`

| Environment | Services Namespace | Infra Namespace | Secrets Namespace |
|---|---|---|---|
| `dev` | `omni-dev-svc` | `omni-dev-infra` | `omni-dev-sec` |
| `stage` | `omni-stage-svc` | `omni-stage-infra` | `omni-stage-sec` |
| `prod` | `omni-prod-svc` | `omni-prod-infra` | `omni-prod-sec` |

Shared control namespaces (cluster-scoped, non-business workloads): `omni-system`, `cert-manager`, `ingress-nginx`.

### Label And Policy Standard
Apply to all namespaces and workloads:
- `omni.io/env`: `dev|stage|prod`
- `omni.io/domain`: `svc|infra|sec`
- `omni.io/data-classification`: `public|internal|restricted|phi`
- `omni.io/owner`: team or service owner

### Service/Queue/Secret Naming
- Service DNS: `<service>.<namespace>.svc.cluster.local`
- Temporal namespace: `omni-<env>-wf`
- Temporal task queue: `<bounded-context>.<workflow>.<env>.v1`
- Redis key prefix: `<env>:<service>:<resource>:<id>`
- Secret path: `kv/omni/<env>/<domain>/<service>/<secret_name>`

## Deployment Segmentation

### Promotion Flow
1. Build once per commit SHA (`image@digest` immutable).
2. Deploy to `dev` automatically on branch push/PR.
3. Promote same artifact digest to `stage` on merge to `main`.
4. Promote same digest to `prod` only after manual approval and stage sign-off.

### CI/CD Identity Segmentation
- Separate deployment identities per environment (`gha-dev`, `gha-stage`, `gha-prod`).
- `gha-prod` requires protected branch + environment approval + least-privilege RBAC.
- Registry pull secrets are environment-specific; no shared robot account across all environments.

### Config And Secrets Segmentation
- ConfigMaps are environment-local and non-sensitive.
- Secrets are pulled at runtime from environment-specific domains (`dev`, `stage`, `prod`), not baked into images.
- External integration credentials (ABDM, WhatsApp, Retell, LLM providers) are unique per environment.

### Data Segmentation
- Supabase, Redis, and Temporal are provisioned per environment; no shared instances across envs.
- Production backup restore into non-prod requires masking pipeline and compliance approval.
- Migration execution scopes:
  - `dev`: automatic migration on deploy
  - `stage`: controlled migration with smoke validation
  - `prod`: manual gated migration with rollback SQL prepared

## ADR Recommendations

| ADR ID | Title | Decision | Why It Matters | Status |
|---|---|---|---|---|
| `ADR-04-ENV-001` | Environment Isolation Model | Use dedicated runtime boundaries for `dev`, `stage`, `prod` (separate clusters or logically isolated clusters with strict network controls). | Prevents cross-environment blast radius and policy drift. | Proposed |
| `ADR-04-NS-002` | Namespace Taxonomy And Labels | Standardize on `omni-<env>-<domain>` and mandatory `env/domain/data-classification/owner` labels. | Enables predictable RBAC, policy-as-code, and audit queries. | Proposed |
| `ADR-04-DEP-003` | Immutable Artifact Promotion | Promote one tested image digest across environments; block rebuild-per-env. | Eliminates "works in stage, differs in prod" class of failures. | Proposed |
| `ADR-04-SEC-004` | Secrets Domain Separation | Enforce environment-specific secret stores and independent key material with rotation policy. | Reduces credential leakage impact and supports compliance evidence. | Proposed |
| `ADR-04-DATA-005` | Stateful Platform Per-Environment | Run separate Supabase/Redis/Temporal per environment; prohibit shared stateful infra. | Protects PHI boundaries and prevents non-prod contamination of prod systems. | Proposed |
| `ADR-04-NET-006` | Default-Deny Inter-Namespace Networking | Apply default-deny NetworkPolicy and explicit allowlists between `svc`, `infra`, and `sec` domains. | Shrinks attack surface and enforces trust boundaries in-cluster. | Proposed |

### Recommended Acceptance Criteria For Phase 04
- ADRs `001-006` approved with named owners and implementation phases (`06-10`).
- Namespace taxonomy and labels enforced in Terraform/Kustomize templates.
- CI/CD promotion path validated with one dry-run from `dev` to `stage` to `prod` (no prod write).
