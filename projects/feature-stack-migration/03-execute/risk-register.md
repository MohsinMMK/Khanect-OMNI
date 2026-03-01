# Risk Register: Stack Migration Program

> Scope: Program-wide baseline risks
>
> Last Updated: 2026-02-28 (Completion Normalization Pass)

## Fields
- `Risk ID`
- `Phase`
- `Risk`
- `Severity`
- `Trigger`
- `Owner Role`
- `Mitigation`
- `Monitoring Signal`
- `Status`
- `Next Review`

## Baseline Risks (Seeded In Phase 01)
| Risk ID | Phase | Risk | Severity | Trigger | Owner Role | Mitigation | Monitoring Signal | Status | Next Review |
|---|---|---|---|---|---|---|---|---|---|
| R-001 | 01-30 | Tenant data leakage from RLS/policy drift | Critical | Cross-tenant read/write in test or prod | Security Lead | Policy-as-code and tenant isolation test gates | Cross-tenant canary and denial anomalies | Open | 2026-03-04 |
| R-002 | 01-30 | Auth continuity break while retaining Supabase Auth | Critical | Login/refresh failure spike | IAM Lead | Dual-env auth rehearsal and key rotation runbook | Auth success and refresh error rates | Open | 2026-03-04 |
| R-003 | 03-18 | Data migration corruption or loss | Critical | Checksum mismatch, FK break, null inflation | Data Migration Lead | Idempotent migration batches and reconciliation gates | Drift and checksum mismatch rate | Open | 2026-03-04 |
| R-004 | 01-30 | PHI/PII exposure in logs or telemetry | Critical | Unmasked sensitive values in logs/traces | Observability Lead | Allowlist logging and redaction checks | DLP hits and redaction violation alerts | Open | 2026-03-04 |
| R-005 | 02/17/18/21 | ABDM mandatory v1 non-conformance | High | Conformance test failures | ABDM Integration Lead | Contract and conformance suite gate | ABDM suite pass rate | Open | 2026-03-04 |
| R-006 | 02-30 | DPDP consent or purpose handling gaps | Critical | Processing without valid consent artifact | Compliance Lead | Consent-linked access checks and audit enforcement | Write attempts without consent reference | Open | 2026-03-04 |
| R-007 | 22-27 | Web/mobile persona parity gaps | High | Critical user flows missing in UAT | Product Delivery Lead | Persona parity matrix and strict exit gates | Open parity defects aging >14 days | Open | 2026-03-04 |
| R-008 | 06-12 | BLR1 platform capacity bottleneck | High | Sustained p95/p99 latency or saturation | Platform/SRE Lead | Capacity plan, load tests, and pool tuning | CPU/memory/connection saturation | Open | 2026-03-04 |
| R-009 | 28-30 | Fix-forward only approach increases MTTR | High | Repeated hotfix loops on critical flows | Incident Commander | Feature flags, incident playbooks, rapid triage | Incident recurrence and MTTR trend | Open | 2026-03-04 |
| R-010 | 29-30 | Legacy shutdown with hidden dependency | Critical | Post-cutover fallback to legacy endpoints | Cutover Manager | Dependency inventory and dry-run cutover | Legacy endpoint call count after rehearsal | Open | 2026-03-04 |
| R-011 | 17-30 | External integration reliability failures | High | Delivery failures for ABDM/WhatsApp/Email | Integration Lead | Retry, DLQ, fallback channel SOP | Delivery rate and queue backlog | Open | 2026-03-04 |
| R-012 | 01-30 | Governance and decision latency | Medium | ADR/blocker unresolved beyond SLA | Program Director | RACI with backups and escalation enforcement | SLA breach count and critical path variance | Open | 2026-03-04 |
| R-013 | 04-05 | Contract governance drift after ADR acceptance | High | API/schema changes bypass versioning policy | API Platform Owner | Enforce contract package semver gates and CI compatibility checks | Breaking-change gate failures and client generation mismatch | **Mitigated** | 2026-03-06 |
| R-014 | 06 | BLR1 capacity constraints during migration | Medium | Node pool exhaustion during workload migration | Platform/SRE Lead | Multi-node pool design, auto-scaling, resource quotas | Node utilization and pod scheduling failures | **Mitigated** | 2026-03-06 |
| R-015 | 06 | OIDC provider availability issues | Low | GitHub/DigitalOcean OIDC endpoint downtime | Security Lead | Documented fallback to short-lived tokens, manual kubectl access procedures | OIDC authentication error rates | Accepted | 2026-03-06 |
| R-016 | 06 | Terraform state corruption or lock loss | Medium | Concurrent writes or backend failure | Platform/SRE Lead | Remote state with locking, state backup procedures, state versioning | State lock duration and backend errors | **Mitigated** | 2026-03-06 |
| R-017 | 07 | Backup failure without detection | Medium | Silent backup corruption or job failure | Data Platform Lead | Multi-channel alerting, integrity verification, test restores | Backup job success rate and integrity check results | **Mitigated** | 2026-03-06 |
| R-018 | 07 | RLS policy misconfiguration | High | Data exposure due to incorrect policies | Security Lead | Policy templates, automated testing, code review gates | RLS policy test coverage and security scan results | **Mitigated** | 2026-03-06 |
| R-019 | 07 | Supabase upgrade downtime | Medium | Service disruption during version upgrades | Platform/SRE Lead | Maintenance windows, rolling updates, blue-green deployments | Upgrade duration and availability during maintenance | Accepted | 2026-03-06 |
| R-020 | 08 | Redis memory exhaustion | Medium | Cache growth beyond allocated memory | Platform/SRE Lead | maxmemory policy, monitoring alerts, eviction | Memory usage and eviction rates | **Mitigated** | 2026-03-06 |
| R-021 | 08 | Temporal workflow failure cascade | High | Failed workflow triggers compensations that fail | Backend Lead | Retry policies, circuit breakers, dead letter queues | Workflow failure rates and DLQ depth | **Mitigated** | 2026-03-06 |
| R-022 | 08 | Worker pool saturation | Medium | Insufficient workers for queue depth | Platform/SRE Lead | Auto-scaling, queue lag alerts, worker metrics | Queue lag and worker utilization | **Mitigated** | 2026-03-06 |
| R-023 | 09 | Alert fatigue | Medium | Too many alerts causing desensitization | SRE Lead | Alert grouping, inhibition, severity-based routing | Alert volume per engineer, acknowledgement times | **Mitigated** | 2026-03-06 |
| R-024 | 09 | PHI exposure in observability | Critical | Unredacted PHI in logs/traces/alerts | Security Lead | Redaction rules, access controls, audit logging | DLP scan results, redaction test failures | **Mitigated** | 2026-03-06 |
| R-025 | 09 | On-call burnout | Medium | 24/7 on-call leading to fatigue | Engineering Manager | Rotation schedules, follow-the-sun, time off | On-call incident frequency, engineer satisfaction | Accepted | 2026-03-06 |
| R-026 | 10 | Vault unseal failure | High | Vault sealed, secrets inaccessible | Security Lead | Auto-unseal with cloud KMS, monitoring, runbook | Vault seal status, unseal key access logs | **Mitigated** | 2026-03-06 |
| R-027 | 10 | Secret sprawl | Medium | Secrets in multiple locations, rotation gaps | Security Lead | ESO centralization, rotation policies, audit | Secret count by store, rotation compliance | **Mitigated** | 2026-03-06 |
| R-028 | 10 | Supply chain compromise | Critical | Compromised dependency or image | DevSecOps Lead | Cosign signing, SBOM, verification, pinning | Image signature verification, SBOM drift | **Mitigated** | 2026-03-06 |
| R-029 | 22 | API contract drift between web and backend | High | Client/server type mismatch or endpoint change | API Platform Owner | Version-locked contracts, type generation, diff validation | Type check failures, client generation mismatch | **Mitigated** | 2026-03-08 |
| R-030 | 22 | Token refresh race conditions | High | Multiple requests during token refresh cause failures | Frontend Lead | Request queuing during refresh, deduplication | 401 errors during token refresh | **Mitigated** | 2026-03-08 |
| R-031 | 22 | Error handling inconsistencies | Medium | Different error patterns across web app | Frontend Lead | Standardized error boundaries, retry logic | Error boundary coverage, retry success rates | **Mitigated** | 2026-03-08 |
| R-032 | 23-24 | Persona parity gaps discovered late | High | Missing features found during UAT | Product Lead | Comprehensive parity matrix, early UAT | Open parity defects, feature gap list | Open | 2026-03-15 |
| R-033 | 23-24 | QA gate instability for web persona parity | High | Missing E2E scripts, failing integration tests, and build gate conflicts | QA Lead | Stabilize test scripts, resolve middleware/proxy conflict, enforce gate reruns before runtime sign-off | E2E script availability, build pass rate, failing test count trend | Open | 2026-03-02 |

| R-034 | 24-30 | Documentation closure may be misread as runtime gate closure | Medium | Stakeholders infer runtime pass from closure status alone | Program Director | Use explicit "Documentation Closure" status labels and link QA/security evidence with disposition | Mismatch between closure status and QA gate state | Open | 2026-03-03 |
| R-035 | 13-17 | Structure-only backend services remain implementation backlog after tracker closure | High | Production planning assumes service completeness | Backend Lead | Maintain explicit implementation-complete metric and publish backlog plan | Delta between closure % and implementation-complete % | **Mitigated** | 2026-03-03 |
| R-036 | 01-30 | Cross-file status drift between tracker, verification matrix, and phase specs | Medium | Inconsistent phase labels detected during reporting | Program Director | Weekly consistency audit and single-source completion analysis report | Status mismatches in phase metrics or range summaries | **Mitigated** | 2026-03-07 |
| R-037 | 23-30 | Runtime verification refresh shows failing quality gates despite documentation closure | High | Refresh command set returns any FAIL status | QA Lead | Run focused remediation on web tests/build and mobile-staff test typing config, then rerun command set | 5-command runtime refresh trend and fail count | **Mitigated** | 2026-03-01 |

| R-038 | 28 | Non-fatal chart container size warning during web build may hide latent SSR/layout issue | Medium | bun run --filter @khanect/web build emits width(-1)/height(-1) warning | Frontend Lead | Isolate offending chart component(s), patch container sizing behavior, validate clean build logs | Build warning presence/absence trend | Open | 2026-03-03 |
