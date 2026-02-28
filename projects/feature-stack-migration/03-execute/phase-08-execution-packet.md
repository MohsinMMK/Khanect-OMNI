# Phase 08 Execution Packet: Redis And Temporal Workflow Platform

**Status:** In Progress  
**Orchestrator:** Owner (Program Director)  
**Execution Model:** 1 Orchestrator + 5 Subagents (Parallel Wave)  
**Date:** 2026-02-27

---

## Phase Context

**Objective:** Provision Redis and Temporal for low-latency coordination and durable workflows.

**In Scope:**
- Redis deployment (caching, sessions, rate limiting)
- Temporal server deployment (workflow engine)
- Temporal namespace and task queue setup
- Retry and idempotency standards
- Workflow utility wrappers

**Out Of Scope:**
- Business workflow content beyond smoke tests
- Application-specific workflows (in later phases)

**Dependencies:** Phases 06-07 (BLR1 Foundation, Supabase) - COMPLETE ✅

---

## Subagent Tasking

### Subagent 1: Data Platform Engineer (Redis)
**Task:** Deploy and configure Redis for caching and coordination

**Deliverables:**
1. `EVID-P08-redis-deployment-20260227.yaml` - Redis deployment manifests (StatefulSet, Service)
2. `EVID-P08-redis-config-20260227.md` - Redis configuration (persistence, eviction, clustering)
3. `EVID-P08-redis-security-20260227.md` - Redis security (AUTH, TLS, network policies)
4. `EVID-P08-redis-monitoring-20260227.yaml` - Redis exporter and alerts
5. `EVID-P08-redis-usage-guide-20260227.md` - Redis usage patterns and best practices

**Requirements:**
- Deploy to `data` namespace
- Redis 7.x with AOF persistence
- Resource limits: 2 CPU, 4Gi memory
- Authentication enabled (no anonymous access)
- Network policies restricting access

**Acceptance Criteria:**
- Redis pods running and ready
- Persistence working (AOF file created)
- Authentication functional
- Monitoring metrics flowing

---

### Subagent 2: Workflow Platform Engineer (Temporal)
**Task:** Deploy Temporal server and configure workflow platform

**Deliverables:**
1. `EVID-P08-temporal-deployment-20260227.yaml` - Temporal server manifests (server, web, admin-tools)
2. `EVID-P08-temporal-config-20260227.md` - Temporal configuration (persistence, namespaces, retention)
3. `EVID-P08-temporal-namespaces-20260227.md` - Namespace and task queue design
4. `EVID-P08-temporal-security-20260227.md` - mTLS, authentication, authorization
5. `EVID-P08-temporal-architecture-20260227.md` - Architecture diagram and component interaction

**Requirements:**
- Deploy to `data` namespace
- PostgreSQL persistence (from Phase 07 Supabase)
- Elasticsearch for visibility (optional, can use Postgres)
- 3 namespaces: default, staging, production
- Resource limits within Phase 06 quotas

**Acceptance Criteria:**
- Temporal server pods running
- Web UI accessible
- Namespace creation successful
- Sample workflow executes

---

### Subagent 3: Backend Platform Engineer
**Task:** Create workflow utility wrappers and conventions

**Deliverables:**
1. `EVID-P08-backend-workflow-sdk-20260227.md` - Workflow SDK integration guide
2. `EVID-P08-backend-idempotency-20260227.md` - Idempotency patterns and implementations
3. `EVID-P08-backend-retry-policies-20260227.md` - Retry policy standards
4. `EVID-P08-backend-worker-conventions-20260227.md` - Worker implementation conventions
5. `EVID-P08-backend-workflow-examples-20260227.md` - Sample workflow implementations

**Requirements:**
- Encore.go compatible (for backend services)
- Python SDK compatible (for AI services)
- TypeScript SDK compatible (for web triggers)
- Standard retry policies:
  - Default: 3 retries, exponential backoff
  - Critical: 5 retries, longer delays
  - Idempotent: unlimited retries

**Acceptance Criteria:**
- SDK integration documented
- Retry policies defined
- Sample workflows documented

---

### Subagent 4: SRE/Platform Engineer
**Task:** Implement monitoring, alerting, and queue management

**Deliverables:**
1. `EVID-P08-sre-monitoring-redis-temporal-20260227.yaml` - Prometheus monitoring for Redis and Temporal
2. `EVID-P08-sre-alerts-queue-20260227.yaml` - Queue lag and workflow failure alerts
3. `EVID-P08-sre-runbook-data-platform-20260227.md` - Data platform operations runbook
4. `EVID-P08-sre-scaling-guide-20260227.md` - Scaling Redis and Temporal
5. `EVID-P08-sre-validation-checklist-20260227.md` - Platform validation checklist

**Alert Requirements:**
- Redis memory usage >80%
- Redis connection count >90% of max
- Temporal workflow failure rate >1%
- Temporal queue lag >30 seconds
- Temporal schedule to start latency >5 seconds

**Acceptance Criteria:**
- Monitoring deployed
- Alerts configured and tested
- Runbook reviewed

---

### Subagent 5: QA/Validation Engineer
**Task:** End-to-end validation and smoke tests

**Deliverables:**
1. `EVID-P08-qa-acceptance-tests-20260227.md` - Acceptance test procedures
2. `EVID-P08-qa-validation-results-20260227.json` - Test execution results
3. `EVID-P08-qa-smoke-tests-20260227.md` - Smoke test implementations
4. `EVID-P08-qa-integration-evidence-20260227.md` - Integration test evidence
5. `EVID-P08-qa-sign-off-checklist-20260227.md` - Phase sign-off checklist

**Test Coverage:**
- Redis connectivity and operations (GET, SET, EXPIRE)
- Redis persistence (AOF recovery)
- Temporal workflow execution (start, complete, query)
- Temporal activity execution (success, failure, retry)
- Temporal signals and queries
- Queue behavior under load

**Acceptance Criteria:**
- All tests pass
- Sample workflows execute end-to-end reliably
- No critical or high issues

---

## Integration Points

| Subagent | Depends On | Integrates With |
|----------|------------|-----------------|
| 1 (Redis) | Phase 06 (namespace) | 4 (monitoring), 5 (tests) |
| 2 (Temporal) | Phase 06 (namespace), Phase 07 (Postgres) | 3 (SDK), 4 (monitoring), 5 (tests) |
| 3 (Backend) | 2 (Temporal deployed) | 5 (workflow tests) |
| 4 (SRE) | 1, 2 (Redis/Temporal deployed) | 5 (validation) |
| 5 (QA) | 1, 2, 3, 4 (All above) | Program tracker, closure pack |

---

## Evidence Package Structure

```
evidence/phase-08/
├── EVID-P08-redis-*
├── EVID-P08-temporal-*
├── EVID-P08-backend-*
├── EVID-P08-sre-*
├── EVID-P08-qa-*
├── EVID-P08-closure-pack-20260227-final.md
└── README.md
```

---

## Validation Commands

```bash
# Redis connectivity
kubectl exec -it -n data redis-0 -- redis-cli -a $REDIS_PASSWORD ping

# Redis persistence
kubectl exec -it -n data redis-0 -- redis-cli BGSAVE

# Temporal server health
kubectl exec -it -n data temporal-server-0 -- temporal operator cluster health

# Temporal namespace list
temporal operator namespace list

# Workflow smoke test
temporal workflow start --type TestWorkflow --namespace staging --task-queue test-queue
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

**Next:** Phase 09 (Observability And Incident Baseline) - pending Phase 08 closure
