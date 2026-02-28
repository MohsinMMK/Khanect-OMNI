# Phase 07 Execution Packet: Self-Hosted Supabase Platform Build

**Status:** In Progress  
**Orchestrator:** Owner (Program Director)  
**Execution Model:** 1 Orchestrator + 5 Subagents (Parallel Wave)  
**Date:** 2026-02-27

---

## Phase Context

**Objective:** Deploy and harden self-hosted Supabase platform in BLR1.

**In Scope:**
- Postgres deployment with HA considerations
- Auth service (GoTrue) configuration
- Realtime service for WebSocket events
- Storage service for file/object storage
- Backup schedule and restore testing
- Connection pooling (PgBouncer)

**Out Of Scope:**
- Domain feature schema migrations (covered in later phases)
- Application workloads

**Dependencies:** Phase 06 (DigitalOcean BLR1 Foundation) - COMPLETE ✅

---

## Subagent Tasking

### Subagent 1: Supabase Platform Engineer
**Task:** Design and implement Supabase component deployment

**Deliverables:**
1. `EVID-P07-supabase-deployment-helm-20260227.yaml` - Helm values and manifests for Supabase stack
2. `EVID-P07-supabase-postgres-config-20260227.md` - Postgres configuration (extensions, params, tuning)
3. `EVID-P07-supabase-auth-config-20260227.md` - GoTrue auth configuration (providers, JWT, hooks)
4. `EVID-P07-supabase-realtime-config-20260227.md` - Realtime service configuration and channels
5. `EVID-P07-supabase-storage-config-20260227.md` - Storage service configuration and buckets

**Requirements:**
- Deploy to `supabase` namespace (created in Phase 06)
- Postgres 15+ with required extensions (pgjwt, uuid-ossp, pgcrypto)
- Connection pooling with PgBouncer
- Resource limits aligned with Phase 06 quotas (8 CPU, 16Gi, 15 pods)
- Health probes and readiness checks

**Acceptance Criteria:**
- All Supabase pods running and ready
- Postgres accepts connections via PgBouncer
- Auth service responds to health checks
- Realtime service ready for WebSocket connections

---

### Subagent 2: Data Platform Engineer
**Task:** Configure backup, restore, and disaster recovery

**Deliverables:**
1. `EVID-P07-backup-schedule-20260227.yaml` - Automated backup CronJobs (daily full, hourly incremental)
2. `EVID-P07-backup-scripts-20260227.sh` - Backup and restore shell scripts
3. `EVID-P07-restore-drill-20260227.md` - Restore procedure and DR drill documentation
4. `EVID-P07-rto-rpo-evidence-20260227.md` - RTO/RPO validation evidence
5. `EVID-P07-data-platform-guide-20260227.md` - Data platform operations guide

**Requirements:**
- RPO: 1 hour (hourly incremental backups)
- RTO: 4 hours (documented and tested)
- Backups stored in DigitalOcean Spaces (S3-compatible)
- Encryption at rest for backups
- Point-in-time recovery capability
- Quarterly restore drills

**Acceptance Criteria:**
- Backup jobs executing successfully
- Restore drill completed with evidence
- RTO/RPO targets validated
- Runbook reviewed and approved

---

### Subagent 3: Security/Compliance Engineer
**Task:** Implement security controls and compliance alignment

**Deliverables:**
1. `EVID-P07-security-key-handling-20260227.md` - Service role key handling policy
2. `EVID-P07-security-rls-policies-20260227.sql` - Base RLS policy templates
3. `EVID-P07-security-encryption-20260227.md` - Encryption at rest and in transit documentation
4. `EVID-P07-security-audit-config-20260227.yaml` - Postgres audit logging configuration
5. `EVID-P07-security-compliance-mapping-20260227.json` - HIPAA/DPDP compliance control mapping

**Requirements:**
- Service role keys never exposed to clients
- Row Level Security (RLS) enabled by default on all tables
- Encryption at rest (volume encryption) and in transit (TLS)
- Postgres audit logging for compliance
- PHI/PII access logging

**Acceptance Criteria:**
- Security controls implemented and tested
- Compliance mapping complete
- Audit logs flowing to observability stack
- No high or critical security findings

---

### Subagent 4: SRE/Platform Engineer
**Task:** Implement monitoring, alerting, and operational readiness

**Deliverables:**
1. `EVID-P07-sre-monitoring-supabase-20260227.yaml` - Prometheus ServiceMonitors and alerts
2. `EVID-P07-sre-health-probes-20260227.yaml` - Custom health check endpoints and probes
3. `EVID-P07-sre-runbook-supabase-ops-20260227.md` - Supabase operations runbook
4. `EVID-P07-sre-capacity-planning-20260227.md` - Capacity planning and scaling guidance
5. `EVID-P07-sre-validation-checklist-20260227.md` - Platform validation checklist

**Requirements:**
- Database connection pool monitoring
- Replication lag alerts (if streaming replica)
- Storage capacity alerts
- Query performance monitoring
- Deadlock and lock wait detection

**Acceptance Criteria:**
- Monitoring hooks deployed
- Alerts configured and tested
- Runbook reviewed and approved
- Validation checklist complete

---

### Subagent 5: QA/Validation Engineer
**Task:** End-to-end validation and evidence collection

**Deliverables:**
1. `EVID-P07-qa-acceptance-tests-20260227.md` - Acceptance test procedures
2. `EVID-P07-qa-validation-results-20260227.json` - Test execution results
3. `EVID-P07-qa-integration-tests-20260227.md` - Integration test evidence
4. `EVID-P07-qa-security-gates-20260227.md` - Security gate validation
5. `EVID-P07-qa-sign-off-checklist-20260227.md` - Phase sign-off checklist

**Test Coverage:**
- Postgres connectivity and extensions
- Auth service (signup, signin, JWT generation)
- Realtime subscriptions
- Storage upload/download
- Backup/restore functionality
- RLS policy enforcement
- Failover procedures

**Acceptance Criteria:**
- All acceptance criteria from phase definition validated
- Evidence collected and catalogued
- No critical or high issues open

---

## Integration Points

| Subagent | Depends On | Integrates With |
|----------|------------|-----------------|
| 1 (Supabase) | Phase 06 (namespace, storage) | 2 (backups), 3 (security), 4 (monitoring) |
| 2 (Data Platform) | 1 (Postgres running) | 5 (restore tests) |
| 3 (Security) | 1 (Supabase deployed) | 5 (security gates) |
| 4 (SRE) | 1 (Supabase deployed), Phase 06 monitoring | 5 (validation) |
| 5 (QA) | 1, 2, 3, 4 (All above) | Program tracker, closure pack |

---

## Evidence Package Structure

```
evidence/phase-07/
├── EVID-P07-supabase-*
├── EVID-P07-backup-*
├── EVID-P07-security-*
├── EVID-P07-sre-*
├── EVID-P07-qa-*
├── EVID-P07-closure-pack-20260227-final.md
└── README.md
```

---

## Validation Commands

```bash
# Postgres connectivity
kubectl exec -it -n supabase deployment/supabase-db -- psql -U postgres -c "\l"

# Auth health
curl http://supabase-auth.supabase.svc.cluster.local:9999/health

# Realtime health
curl http://supabase-realtime.supabase.svc.cluster.local:4000/health

# Storage health
curl http://supabase-storage.supabase.svc.cluster.local:5000/health

# Backup status
kubectl get cronjobs -n supabase
kubectl get jobs -n supabase | grep backup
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

**Next:** Phase 08 (Redis And Temporal Workflow Platform) - pending Phase 07 closure
