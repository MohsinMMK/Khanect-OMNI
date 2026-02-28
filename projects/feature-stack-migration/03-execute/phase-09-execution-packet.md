# Phase 09 Execution Packet: Observability And Incident Baseline

**Status:** In Progress  
**Orchestrator:** Owner (Program Director)  
**Execution Model:** 1 Orchestrator + 5 Subagents (Parallel Wave)  
**Date:** 2026-02-27

---

## Phase Context

**Objective:** Install observability and incident response baseline across all tiers.

**In Scope:**
- Metrics collection (Prometheus)
- Log aggregation (Vector/Loki)
- Distributed tracing (Tempo/Jaeger)
- Dashboards (Grafana)
- Critical alert routing (PagerDuty/Slack)
- Incident response runbooks

**Out Of Scope:**
- Fine-grained BI optimization
- Custom business metrics (in later phases)

**Dependencies:** Phases 06-08 (BLR1, Supabase, Redis/Temporal) - COMPLETE ✅

---

## Subagent Tasking

### Subagent 1: Observability Platform Engineer (Metrics)
**Task:** Deploy and configure metrics collection infrastructure

**Deliverables:**
1. `EVID-P09-metrics-prometheus-20260227.yaml` - Prometheus deployment and configuration
2. `EVID-P09-metrics-servicemonitors-20260227.yaml` - ServiceMonitors for all services
3. `EVID-P09-metrics-rules-20260227.yaml` - Recording and alerting rules
4. `EVID-P09-metrics-grafana-20260227.yaml` - Grafana deployment and datasources
5. `EVID-P09-metrics-dashboards-20260227.json` - Golden signal dashboards

**Requirements:**
- Deploy to `observability` namespace
- Prometheus with persistent storage
- ServiceMonitors for: Supabase, Temporal, Redis, Ingress, Apps
- Golden signals: latency, traffic, errors, saturation
- 15s scrape interval, 15-day retention

**Acceptance Criteria:**
- Prometheus collecting metrics
- All ServiceMonitors active
- Dashboards accessible

---

### Subagent 2: Observability Platform Engineer (Logs)
**Task:** Deploy and configure log aggregation infrastructure

**Deliverables:**
1. `EVID-P09-logs-vector-20260227.yaml` - Vector agent and aggregator deployment
2. `EVID-P09-logs-loki-20260227.yaml` - Loki deployment for log storage
3. `EVID-P09-logs-parsing-20260227.md` - Log parsing and structuring rules
4. `EVID-P09-logs-redaction-20260227.md` - PHI/PII redaction rules
5. `EVID-P09-logs-alerting-20260227.yaml` - Log-based alerting rules

**Requirements:**
- Vector agents on all nodes (DaemonSet)
- Structured JSON logging
- PHI/PII redaction before storage
- 7-day hot retention, 90-day cold retention
- Integration with Grafana for log exploration

**Acceptance Criteria:**
- Logs flowing to Loki
- Redaction working
- Log queries functional

---

### Subagent 3: Observability Platform Engineer (Tracing)
**Task:** Deploy and configure distributed tracing infrastructure

**Deliverables:**
1. `EVID-P09-tracing-tempo-20260227.yaml` - Tempo deployment for trace storage
2. `EVID-P09-tracing-instrumentation-20260227.md` - Instrumentation guides
3. `EVID-P09-tracing-sampling-20260227.md` - Sampling strategies
4. `EVID-P09-tracing-correlation-20260227.md` - Trace-to-log correlation
5. `EVID-P09-tracing-dashboards-20260227.json` - Trace visualization dashboards

**Requirements:**
- Tempo with S3/Spaces backend for trace storage
- OpenTelemetry instrumentation
- 1% sampling for production (adjustable)
- Trace ID propagation across services
- Trace-to-log correlation IDs

**Acceptance Criteria:**
- Traces collected and stored
- Sampling working
- Correlation functional

---

### Subagent 4: SRE/Incident Response Engineer
**Task:** Configure alerting, on-call, and incident response

**Deliverables:**
1. `EVID-P09-sre-alertmanager-20260227.yaml` - Alertmanager configuration
2. `EVID-P09-sre-paging-routes-20260227.md` - Paging routes and escalation
3. `EVID-P09-sre-critical-alerts-20260227.yaml` - Critical alert definitions
4. `EVID-P09-sre-incident-runbooks-20260227.md` - Incident response runbooks
5. `EVID-P09-sre-postmortem-template-20260227.md` - Postmortem template

**Alert Routing:**
- P1 (Critical): Phone + Page + Slack → Immediate response
- P2 (High): Page + Slack → 15-minute response
- P3 (Medium): Slack → 1-hour response
- P4 (Low): Slack → Next business day

**Acceptance Criteria:**
- Alerts routing correctly
- On-call schedule defined
- Runbooks reviewed

---

### Subagent 5: QA/Validation Engineer
**Task:** Validate observability stack and incident response

**Deliverables:**
1. `EVID-P09-qa-acceptance-tests-20260227.md` - Acceptance test procedures
2. `EVID-P09-qa-validation-results-20260227.json` - Test execution results
3. `EVID-P09-qa-drill-evidence-20260227.md` - Incident drill evidence
4. `EVID-P09-qa-security-gates-20260227.md` - Security gate validation
5. `EVID-P09-qa-sign-off-checklist-20260227.md` - Phase sign-off checklist

**Test Coverage:**
- Metrics collection verified
- Log aggregation verified
- Trace collection verified
- Alert firing and routing tested
- Incident drill executed
- Dashboard accessibility verified
- PHI/PII redaction verified

**Acceptance Criteria:**
- All acceptance criteria validated
- Drill executed successfully
- No critical or high issues

---

## Integration Points

| Subagent | Depends On | Integrates With |
|----------|------------|-----------------|
| 1 (Metrics) | Phase 06-08 (services) | 4 (alerting), 5 (tests) |
| 2 (Logs) | Phase 06-08 (services) | 4 (log alerts), 5 (tests) |
| 3 (Tracing) | Phase 06-08 (services) | 2 (correlation), 5 (tests) |
| 4 (SRE) | 1, 2, 3 (observability) | 5 (drill) |
| 5 (QA) | 1, 2, 3, 4 (All) | Program tracker, closure pack |

---

## Evidence Package Structure

```
evidence/phase-09/
├── EVID-P09-metrics-*
├── EVID-P09-logs-*
├── EVID-P09-tracing-*
├── EVID-P09-sre-*
├── EVID-P09-qa-*
├── EVID-P09-closure-pack-20260227-final.md
└── README.md
```

---

## Validation Commands

```bash
# Metrics
kubectl get servicemonitors -n observability
curl http://prometheus.observability.svc.cluster.local:9090/api/v1/status/targets

# Logs
kubectl logs -n observability -l app=vector
curl http://loki.observability.svc.cluster.local:3100/ready

# Traces
curl http://tempo.observability.svc.cluster.local:3200/ready

# Alerts
kubectl get alerts -n observability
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

**Next:** Phase 10 (Security Baseline And Secrets Program) - pending Phase 09 closure
