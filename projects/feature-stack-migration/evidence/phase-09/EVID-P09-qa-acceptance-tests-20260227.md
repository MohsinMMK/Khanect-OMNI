# Phase 09 - Observability And Incident Baseline
## QA Acceptance Test Procedures

**Document ID:** EVID-P09-qa-acceptance-tests-20260227  
**Phase:** 09 - Observability And Incident Baseline  
**Subagent:** 5 - QA/Validation Engineer  
**Date:** 2026-02-27  
**Status:** READY FOR EXECUTION

---

## Executive Summary

This document defines comprehensive acceptance test procedures for validating the Observability and Incident Baseline stack (Prometheus, Loki, Tempo, Alertmanager, Grafana) deployed in Phase 09. All tests must pass before phase sign-off.

---

## 1. Metrics Collection Tests

### TEST-METRICS-01: Prometheus Scraping Targets

**Category:** Metrics Collection  
**Priority:** P0 - Critical  
**Component:** Prometheus

#### Preconditions
- [ ] Prometheus pod is running in `observability` namespace
- [ ] All ServiceMonitor CRDs are deployed
- [ ] Target services are operational

#### Test Steps

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1.1 | Access Prometheus UI at `http://prometheus.khanect.local:9090` | UI loads successfully |
| 1.2 | Navigate to Status → Targets | Targets page displays |
| 1.3 | Verify target states for: | |
| | - `khanect-web` | State: UP, Labels present |
| | - `khanect-api` | State: UP, Labels present |
| | - `khanect-worker` | State: UP, Labels present |
| | - `supabase-postgres` | State: UP, Labels present |
| | - `temporal-frontend` | State: UP, Labels present |
| | - `temporal-worker` | State: UP, Labels present |
| | - `redis` | State: UP, Labels present |
| | - `node-exporter` | State: UP, Labels present |
| | - `kube-state-metrics` | State: UP, Labels present |
| 1.4 | Check for any targets in DOWN state | No critical targets DOWN |
| 1.5 | Record scrape duration for each target | All < 1s |

#### Expected Results
- All critical service targets show `UP` state
- No target has >10% scrape error rate
- Scrape durations < 1 second for all targets

#### Evidence Collection
- Screenshot of targets page
- Prometheus targets API response: `curl http://prometheus:9090/api/v1/targets`

---

### TEST-METRICS-02: ServiceMonitor Endpoints Active

**Category:** Metrics Collection  
**Priority:** P0 - Critical  
**Component:** Prometheus Operator

#### Preconditions
- [ ] Prometheus Operator is running
- [ ] ServiceMonitor resources are deployed

#### Test Steps

| Step | Action | Expected Result |
|------|--------|-----------------|
| 2.1 | List all ServiceMonitors: `kubectl get servicemonitor -A` | All expected monitors listed |
| 2.2 | Describe khanect-web ServiceMonitor | Endpoints match service selector |
| 2.3 | Verify endpoint discovery: | |
| | `khanect-web-sm` | Port: metrics, Path: /metrics |
| | `khanect-api-sm` | Port: metrics, Path: /metrics |
| | `khanect-worker-sm` | Port: metrics, Path: /metrics |
| | `supabase-sm` | Port: metrics, Path: /metrics |
| | `temporal-sm` | Port: metrics, Path: /metrics |
| | `redis-sm` | Port: metrics, Path: /metrics |
| 2.4 | Check ServiceMonitor selector labels | Labels match target services |

#### Expected Results
- All ServiceMonitors have active endpoints
- Port and path configurations match expectations
- Label selectors correctly target services

#### Evidence Collection
```bash
# Command to capture evidence
kubectl get servicemonitor -n observability -o yaml > servicemonitors.yaml
kubectl get endpoints -n khanect -l "app.kubernetes.io/part-of=khanect" -o yaml > endpoints.yaml
```

---

### TEST-METRICS-03: Metric Queries Return Data

**Category:** Metrics Collection  
**Priority:** P0 - Critical  
**Component:** Prometheus

#### Preconditions
- [ ] Prometheus has been running for >5 minutes (data accumulation)
- [ ] Applications are emitting metrics

#### Test Steps

| Step | Action | Expected Result |
|------|--------|-----------------|
| 3.1 | Query: `up` | Returns series for all targets |
| 3.2 | Query: `http_requests_total` | Returns web/api request counts |
| 3.3 | Query: `http_request_duration_seconds_bucket` | Returns latency histograms |
| 3.4 | Query: `process_cpu_seconds_total` | Returns CPU usage per service |
| 3.5 | Query: `process_resident_memory_bytes` | Returns memory usage per service |
| 3.6 | Query: `pg_stat_activity_count` | Returns PostgreSQL connection count |
| 3.7 | Query: `temporal_workflow_completed_total` | Returns workflow completion metrics |
| 3.8 | Query: `redis_connected_clients` | Returns Redis connection metrics |
| 3.9 | Query: `node_cpu_seconds_total` | Returns node CPU metrics |
| 3.10 | Query: `kube_pod_status_phase{phase="Running"}` | Returns pod status |

#### Expected Results
- All queries return non-empty result sets
- Data timestamps are recent (< 2 minutes old)
- No gaps in metric series

#### Evidence Collection
```bash
# Test queries via API
for query in up http_requests_total process_cpu_seconds_total; do
  curl -s "http://prometheus:9090/api/v1/query?query=$query" | jq .
done > metric_queries_results.json
```

---

## 2. Log Aggregation Tests

### TEST-LOGS-01: Vector Collecting Logs

**Category:** Log Aggregation  
**Priority:** P0 - Critical  
**Component:** Vector

#### Preconditions
- [ ] Vector daemonset is running on all nodes
- [ ] Vector config includes all log sources

#### Test Steps

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1.1 | Check Vector pods status | All pods Running and Ready |
| 1.2 | View Vector logs: `kubectl logs -n observability -l app.kubernetes.io/name=vector` | No error messages |
| 1.3 | Verify log sources in config: | |
| | Kubernetes pod logs | Source configured |
| | Kubernetes node logs | Source configured |
| | Web application logs | Source configured |
| | API application logs | Source configured |
| | PostgreSQL logs | Source configured |
| | System logs | Source configured |
| 1.4 | Check Vector internal metrics | `vector_component_received_events_total` > 0 |
| 1.5 | Verify transforms are processing | `vector_component_sent_events_total` > 0 |

#### Expected Results
- All Vector pods healthy
- Log sources receiving events
- Transforms processing without errors
- No dropped events

#### Evidence Collection
```bash
kubectl get pods -n observability -l app.kubernetes.io/name=vector
kubectl logs -n observability -l app.kubernetes.io/name=vector --tail=100
kubectl exec -n observability vector-xxx -- curl localhost:9090/metrics | grep vector_component
```

---

### TEST-LOGS-02: Loki Receiving Logs

**Category:** Log Aggregation  
**Priority:** P0 - Critical  
**Component:** Loki

#### Preconditions
- [ ] Loki is running in distributed mode
- [ ] Vector is configured to send to Loki

#### Test Steps

| Step | Action | Expected Result |
|------|--------|-----------------|
| 2.1 | Check Loki components status | All components Running |
| 2.2 | Verify Loki ring status | All ingesters ACTIVE |
| 2.3 | Check Loki distributor metrics | `loki_distributor_bytes_received_total` increasing |
| 2.4 | Verify storage backend connection | No storage errors in logs |
| 2.5 | Check compactor is running | Compactor process active |
| 2.6 | Verify index gateway | Index queries succeeding |

#### Expected Results
- All Loki components healthy
- Ingesters in ACTIVE state
- Log ingestion rate > 0
- No storage connectivity issues

#### Evidence Collection
```bash
# Loki ring status
curl http://loki-distributor:3100/ring | grep -E "(ingester|state)"

# Loki metrics
curl -s http://loki:3100/metrics | grep loki_distributor
```

---

### TEST-LOGS-03: Log Queries in Grafana

**Category:** Log Aggregation  
**Priority:** P0 - Critical  
**Component:** Grafana + Loki

#### Preconditions
- [ ] Grafana is accessible
- [ ] Loki data source is configured
- [ ] Logs have been ingested

#### Test Steps

| Step | Action | Expected Result |
|------|--------|-----------------|
| 3.1 | Access Grafana Explore | Explore page loads |
| 3.2 | Select Loki data source | Loki selected as source |
| 3.3 | Query: `{app="khanect-web"}` | Returns web pod logs |
| 3.4 | Query: `{app="khanect-api"}` | Returns API pod logs |
| 3.5 | Query: `{app="khanect-worker"}` | Returns worker logs |
| 3.6 | Query: `{namespace="khanect"} \|~ "error"` | Returns error logs |
| 3.7 | Query: `{namespace="khanect"} \| json` | JSON parsing works |
| 3.8 | Query with time range: last 5m | Results filtered by time |
| 3.9 | Query with label filter: `{app="khanect-api", level="error"}` | Label filtering works |
| 3.10 | Test live tailing | New logs appear in real-time |

#### Expected Results
- All log queries return results
- Label filtering works correctly
- JSON parsing extracts fields
- Time range filtering works
- Live tailing functional

#### Evidence Collection
- Screenshots of query results
- Export query results to CSV

---

## 3. Distributed Tracing Tests

### TEST-TRACES-01: Tempo Receiving Traces

**Category:** Distributed Tracing  
**Priority:** P0 - Critical  
**Component:** Tempo

#### Preconditions
- [ ] Tempo is running in distributed mode
- [ ] Applications are configured with OpenTelemetry

#### Test Steps

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1.1 | Check Tempo components status | Distributor, Ingester, Querier, Compactor all Running |
| 1.2 | Verify Tempo distributor metrics | `tempo_distributor_spans_received_total` > 0 |
| 1.3 | Check trace ingestion rate | Rate increasing steadily |
| 1.4 | Verify storage backend | No errors writing to backend |
| 1.5 | Check ring membership | All ingesters in ACTIVE state |
| 1.6 | Verify tenant ID isolation | Traces tagged with tenant |

#### Expected Results
- All Tempo components healthy
- Trace ingestion rate > 0
- No backend storage errors
- Tenant isolation working

#### Evidence Collection
```bash
# Tempo metrics
curl -s http://tempo:3200/metrics | grep tempo_distributor

# Check ring
curl http://tempo-distributor:3200/ring
```

---

### TEST-TRACES-02: Trace Queries in Grafana

**Category:** Distributed Tracing  
**Priority:** P0 - Critical  
**Component:** Grafana + Tempo

#### Preconditions
- [ ] Tempo data source configured in Grafana
- [ ] Traces have been ingested

#### Test Steps

| Step | Action | Expected Result |
|------|--------|-----------------|
| 2.1 | Access Grafana Explore | Explore page loads |
| 2.2 | Select Tempo data source | Tempo selected as source |
| 2.3 | Search by service name: `khanect-api` | Returns traces for API |
| 2.4 | Search by operation: `POST /api/v1/appointments` | Returns matching traces |
| 2.5 | View trace details | Trace waterfall displays |
| 2.6 | Verify span attributes | Attributes visible per span |
| 2.7 | Check span timing | Duration and timestamps accurate |
| 2.8 | Test trace ID search | Search by exact trace ID works |
| 2.9 | Verify service graph | Service dependencies visible |

#### Expected Results
- Traces searchable by service/operation
- Trace waterfall displays correctly
- Span attributes visible
- Timing information accurate
- Service graph populated

#### Evidence Collection
- Screenshots of trace views
- Sample trace JSON export

---

### TEST-TRACES-03: Trace-to-Log Correlation

**Category:** Distributed Tracing  
**Priority:** P1 - High  
**Component:** Tempo + Loki

#### Preconditions
- [ ] Both Tempo and Loki configured
- [ ] Applications inject trace IDs in logs

#### Test Steps

| Step | Action | Expected Result |
|------|--------|-----------------|
| 3.1 | Open a trace in Grafana | Trace details displayed |
| 3.2 | Click "Logs for this span" | Correlated logs displayed |
| 3.3 | Verify trace_id in logs | trace_id field matches |
| 3.4 | Navigate from logs to trace | "View trace" link works |
| 3.5 | Test span-to-log correlation | Specific span logs found |

#### Expected Results
- Bidirectional trace-log correlation works
- Trace IDs present in both systems
- Navigation links functional

#### Evidence Collection
- Screenshots showing correlation
- Document navigation flow

---

## 4. Alerting Tests

### TEST-ALERTS-01: Alertmanager Receiving Alerts

**Category:** Alerting  
**Priority:** P0 - Critical  
**Component:** Alertmanager

#### Preconditions
- [ ] Alertmanager is running
- [ ] Prometheus alert rules are configured

#### Test Steps

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1.1 | Check Alertmanager status | Alertmanager UI accessible |
| 1.2 | Verify alert rules in Prometheus | Rules page shows all rules |
| 1.3 | Check Alertmanager receivers | Receivers configured |
| 1.4 | Verify routing tree | Routing matches configuration |
| 1.5 | Check silence configuration | Silences can be created |
| 1.6 | Verify inhibition rules | Inhibitions configured |

#### Expected Results
- Alertmanager healthy
- All alert rules loaded
- Receivers properly configured
- Routing logic correct

#### Evidence Collection
```bash
# Alertmanager status
curl http://alertmanager:9093/api/v1/status

# Prometheus alerts
curl http://prometheus:9090/api/v1/rules
```

---

### TEST-ALERTS-02: Test Alert Firing

**Category:** Alerting  
**Priority:** P0 - Critical  
**Component:** Prometheus + Alertmanager

#### Test Steps

| Step | Action | Expected Result |
|------|--------|-----------------|
| 2.1 | Create test alert rule | Rule deployed to Prometheus |
| 2.2 | Verify rule is active | Rule shows in Prometheus UI |
| 2.3 | Wait for evaluation interval | Alert transitions to PENDING |
| 2.4 | Wait for alert duration | Alert transitions to FIRING |
| 2.5 | Check Alertmanager receives alert | Alert visible in Alertmanager |
| 2.6 | Verify alert labels | Labels match expected values |
| 2.7 | Check alert annotations | Severity, summary, description present |
| 2.8 | Remove test condition | Alert transitions to RESOLVED |

#### Expected Results
- Test alert fires within expected time
- Alert received by Alertmanager
- Labels and annotations correct
- Alert resolves when condition clears

#### Evidence Collection
- Screenshots of alert state transitions
- Alertmanager alert list

---

### TEST-ALERTS-03: Notification Routing

**Category:** Alerting  
**Priority:** P0 - Critical  
**Component:** Alertmanager

#### Preconditions
- [ ] Receivers configured for all severity levels
- [ ] Notification channels tested

#### Test Steps

| Step | Action | Expected Result |
|------|--------|-----------------|
| 3.1 | Test P1 (Critical) notification | PagerDuty alert received |
| 3.2 | Test P2 (High) notification | Slack alert received |
| 3.3 | Test P3 (Medium) notification | Slack alert received |
| 3.4 | Test P4 (Low) notification | Email alert received |
| 3.5 | Test routing by service | Service-specific routing works |
| 3.6 | Test routing by namespace | Namespace routing works |
| 3.7 | Verify grouping | Related alerts grouped |
| 3.8 | Test silence functionality | Silence suppresses notification |

#### Expected Results
- P1 alerts route to PagerDuty immediately
- P2/P3 alerts route to Slack
- P4 alerts route to email
- Grouping reduces noise
- Silences work correctly

#### Evidence Collection
- Notification delivery confirmations
- Alertmanager log entries

---

## 5. Dashboard Tests

### TEST-DASH-01: Grafana Accessible

**Category:** Dashboards  
**Priority:** P0 - Critical  
**Component:** Grafana

#### Test Steps

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1.1 | Navigate to `https://grafana.khanect.local` | Login page loads |
| 1.2 | Authenticate with SSO | Login successful |
| 1.3 | Verify home dashboard loads | Default dashboard displayed |
| 1.4 | Check navigation menu | All menu items accessible |
| 1.5 | Verify data sources | All datasources healthy |
| 1.6 | Test search functionality | Dashboard search works |

#### Expected Results
- Grafana loads within 3 seconds
- SSO authentication works
- All data sources green
- Navigation functional

#### Evidence Collection
- Screenshot of home dashboard
- Data source status page

---

### TEST-DASH-02: Dashboards Loading

**Category:** Dashboards  
**Priority:** P0 - Critical  
**Component:** Grafana

#### Test Steps

| Step | Action | Expected Result |
|------|--------|-----------------|
| 2.1 | Open "Kubernetes / Compute Resources / Cluster" | Dashboard loads < 5s |
| 2.2 | Open "Khanect / API Overview" | Dashboard loads < 5s |
| 2.3 | Open "Khanect / Web Application" | Dashboard loads < 5s |
| 2.4 | Open "Khanect / Database" | Dashboard loads < 5s |
| 2.5 | Open "Khanect / Temporal Workflows" | Dashboard loads < 5s |
| 2.6 | Open "Loki / Logs Overview" | Dashboard loads < 5s |
| 2.7 | Open "Tempo / Traces Overview" | Dashboard loads < 5s |
| 2.8 | Open "Alerting / Alert Status" | Dashboard loads < 5s |

#### Expected Results
- All dashboards load within 5 seconds
- No panel errors
- All queries execute successfully

#### Evidence Collection
- Screenshots of each dashboard
- Query inspector results

---

### TEST-DASH-03: Data Displaying

**Category:** Dashboards  
**Priority:** P0 - Critical  
**Component:** Grafana

#### Test Steps

| Step | Action | Expected Result |
|------|--------|-----------------|
| 3.1 | Verify time series panels | Graphs show current data |
| 3.2 | Verify stat panels | Current values displayed |
| 3.3 | Verify table panels | Tables populated with data |
| 3.4 | Verify gauge panels | Gauges show correct values |
| 3.5 | Test time range changes | Data updates with new range |
| 3.6 | Test variable selection | Panels update with variable change |
| 3.7 | Verify annotations | Alert annotations visible |
| 3.8 | Test panel links | Links navigate correctly |

#### Expected Results
- All panel types displaying data
- Time range changes trigger updates
- Variables work correctly
- Annotations visible

#### Evidence Collection
- Screenshots of key panels
- Variable selection demo

---

## 6. Critical Alert Scenarios

### TEST-SCENARIO-01: High Error Rate

**Category:** Critical Scenarios  
**Priority:** P0 - Critical

#### Preconditions
- [ ] Error rate alert rule configured
- [ ] Test environment available

#### Test Steps

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1.1 | Generate 5xx errors in API | Error rate increases |
| 1.2 | Wait for evaluation (1m) | Alert enters PENDING |
| 1.3 | Maintain error condition | Alert enters FIRING |
| 1.4 | Verify PagerDuty notification | PagerDuty alert received |
| 1.5 | Check dashboard updates | Error panel shows spike |
| 1.6 | Resolve error condition | Alert resolves |

---

### TEST-SCENARIO-02: Database Connection Pool Exhaustion

**Category:** Critical Scenarios  
**Priority:** P0 - Critical

#### Test Steps

| Step | Action | Expected Result |
|------|--------|-----------------|
| 2.1 | Simulate connection pool saturation | Connection count increases |
| 2.2 | Wait for threshold breach | Alert fires |
| 2.3 | Verify notification routing | P1 alert routed to on-call |
| 2.4 | Check related metrics | Query latency increases |

---

### TEST-SCENARIO-03: Pod Crash Loop

**Category:** Critical Scenarios  
**Priority:** P0 - Critical

#### Test Steps

| Step | Action | Expected Result |
|------|--------|-----------------|
| 3.1 | Deploy faulty image to test pod | Pod enters CrashLoopBackOff |
| 3.2 | Wait for alert evaluation | Alert fires |
| 3.3 | Verify alert severity | P1 severity assigned |
| 3.4 | Check log correlation | Pod logs accessible in Grafana |

---

## 7. Test Execution Matrix

| Test ID | Test Name | Category | Priority | Dependencies |
|---------|-----------|----------|----------|--------------|
| TEST-METRICS-01 | Prometheus Scraping Targets | Metrics | P0 | None |
| TEST-METRICS-02 | ServiceMonitor Endpoints Active | Metrics | P0 | TEST-METRICS-01 |
| TEST-METRICS-03 | Metric Queries Return Data | Metrics | P0 | TEST-METRICS-01 |
| TEST-LOGS-01 | Vector Collecting Logs | Logs | P0 | None |
| TEST-LOGS-02 | Loki Receiving Logs | Logs | P0 | TEST-LOGS-01 |
| TEST-LOGS-03 | Log Queries in Grafana | Logs | P0 | TEST-LOGS-02 |
| TEST-TRACES-01 | Tempo Receiving Traces | Traces | P0 | None |
| TEST-TRACES-02 | Trace Queries in Grafana | Traces | P0 | TEST-TRACES-01 |
| TEST-TRACES-03 | Trace-to-Log Correlation | Traces | P1 | TEST-LOGS-03, TEST-TRACES-02 |
| TEST-ALERTS-01 | Alertmanager Receiving Alerts | Alerts | P0 | TEST-METRICS-01 |
| TEST-ALERTS-02 | Test Alert Firing | Alerts | P0 | TEST-ALERTS-01 |
| TEST-ALERTS-03 | Notification Routing | Alerts | P0 | TEST-ALERTS-02 |
| TEST-DASH-01 | Grafana Accessible | Dashboards | P0 | None |
| TEST-DASH-02 | Dashboards Loading | Dashboards | P0 | TEST-DASH-01 |
| TEST-DASH-03 | Data Displaying | Dashboards | P0 | TEST-DASH-02 |
| TEST-SCENARIO-01 | High Error Rate | Scenarios | P0 | TEST-ALERTS-03 |
| TEST-SCENARIO-02 | DB Pool Exhaustion | Scenarios | P0 | TEST-ALERTS-03 |
| TEST-SCENARIO-03 | Pod Crash Loop | Scenarios | P0 | TEST-ALERTS-03 |

---

## 8. Sign-Off Criteria

Before Phase 09 can be signed off, the following must be true:

| Criteria | Required | Status |
|----------|----------|--------|
| All P0 tests executed | Yes | ⬜ |
| All P0 tests passed | Yes | ⬜ |
| Critical alert scenarios validated | Yes | ⬜ |
| Evidence collected and reviewed | Yes | ⬜ |
| No critical issues open | Yes | ⬜ |
| Security gates passed | Yes | ⬜ |
| Incident drill completed | Yes | ⬜ |

---

**Document Owner:** Subagent 5 - QA/Validation Engineer  
**Reviewed By:** _________________  
**Date:** _________________
