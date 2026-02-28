# Data Platform Validation Checklist

**Phase 08: Redis And Temporal Workflow Platform**  
**Document ID:** EVID-P08-sre-validation-checklist-20260227  
**Date:** 2026-02-27  
**Classification:** Internal - Validation  
**Owner:** SRE/Platform Engineering Team

---

## Validation Checklist

### Redis Validation

| # | Check Item | Command/Method | Expected Result | Status |
|---|------------|----------------|-----------------|--------|
| 1 | Redis pods running and ready | `kubectl get pods -n data -l app=redis` | All pods Ready 3/3 | [ ] |
| 2 | Redis service endpoints | `kubectl get endpoints redis -n data` | IP:6379 listed | [ ] |
| 3 | Redis cluster health | `redis-cli INFO replication` | role:master/replica | [ ] |
| 4 | Sentinel pods running | `kubectl get pods -n data -l app=redis-sentinel` | All pods Ready | [ ] |
| 5 | Sentinel master detection | `redis-cli -p 26379 SENTINEL get-master-addr-by-name mymaster` | Returns master IP | [ ] |
| 6 | Redis persistence enabled | `redis-cli CONFIG GET appendonly` | Returns "yes" | [ ] |
| 7 | RDB persistence | `redis-cli CONFIG GET save` | Returns save intervals | [ ] |
| 8 | Persistence directory | `redis-cli CONFIG GET dir` | Returns /data | [ ] |
| 9 | PVC bound and sized | `kubectl get pvc -n data` | Bound, correct size | [ ] |
| 10 | Redis AUTH functional | `redis-cli -a $PASSWORD PING` | Returns PONG | [ ] |
| 11 | AUTH required for connections | `redis-cli PING` (no auth) | Returns (error) NOAUTH | [ ] |
| 12 | Memory limit configured | `redis-cli CONFIG GET maxmemory` | Returns non-zero | [ ] |
| 13 | Eviction policy set | `redis-cli CONFIG GET maxmemory-policy` | Returns policy | [ ] |
| 14 | Read/write operations | `redis-cli SET test key && GET test` | Returns OK and key | [ ] |
| 15 | Replication sync | `redis-cli INFO replication | grep sync` | sync_full:0 | [ ] |
| 16 | Network policy active | `kubectl get networkpolicy -n data` | Policy exists | [ ] |

### Temporal Validation

| # | Check Item | Command/Method | Expected Result | Status |
|---|------------|----------------|-----------------|--------|
| 17 | Frontend pods running | `kubectl get pods -n data -l app=temporal,component=frontend` | All Ready | [ ] |
| 18 | History pods running | `kubectl get pods -n data -l app=temporal,component=history` | All Ready | [ ] |
| 19 | Matching pods running | `kubectl get pods -n data -l app=temporal,component=matching` | All Ready | [ ] |
| 20 | Worker pods running | `kubectl get pods -n data -l app=temporal,component=worker` | All Ready | [ ] |
| 21 | Temporal Web UI accessible | `curl http://temporal-web:8088` | Returns 200 OK | [ ] |
| 22 | Frontend gRPC port | `telnet temporal-frontend 7233` | Connected | [ ] |
| 23 | Namespace created | `tctl namespace describe` | Returns namespace info | [ ] |
| 24 | Default task queues exist | `tctl task-queue list` | Queues listed | [ ] |
| 25 | Sample workflow registration | `tctl workflow type list` | Workflow types listed | [ ] |
| 26 | Workflow execution | `temporal workflow start ...` | Returns run_id | [ ] |
| 27 | Workflow completion | `temporal workflow show` | Status: COMPLETED | [ ] |
| 28 | Activity execution | Check workflow history | Activities completed | [ ] |
| 29 | Search attributes configured | `tctl namespace get-search-attributes` | Attributes listed | [ ] |
| 30 | Archival configured | Check namespace config | Archival enabled | [ ] |

### Monitoring Validation

| # | Check Item | Command/Method | Expected Result | Status |
|---|------------|----------------|-----------------|--------|
| 31 | Redis exporter running | `kubectl get pods -n data -l app=redis-exporter` | Pod Ready | [ ] |
| 32 | Redis metrics endpoint | `curl redis-exporter:9121/metrics` | Returns metrics | [ ] |
| 33 | Temporal frontend metrics | `curl temporal-frontend:9090/metrics` | Returns metrics | [ ] |
| 34 | Temporal history metrics | `curl temporal-history:9090/metrics` | Returns metrics | [ ] |
| 35 | Temporal matching metrics | `curl temporal-matching:9090/metrics` | Returns metrics | [ ] |
| 36 | ServiceMonitor for Redis | `kubectl get servicemonitor redis-metrics -n monitoring` | Exists | [ ] |
| 37 | ServiceMonitor for Temporal | `kubectl get servicemonitor -n monitoring | grep temporal` | 4+ exist | [ ] |
| 38 | Prometheus targets | Prometheus UI /targets | All UP | [ ] |
| 39 | Redis metrics in Prometheus | Query: `redis_up` | Returns 1 | [ ] |
| 40 | Temporal metrics in Prometheus | Query: `temporal_workflow_start_total` | Returns data | [ ] |
| 41 | Grafana Redis dashboard | Dashboard: Redis Overview | Loads correctly | [ ] |
| 42 | Grafana Temporal dashboard | Dashboard: Temporal Overview | Loads correctly | [ ] |
| 43 | Grafana Namespace dashboard | Dashboard: Temporal Namespace | Loads correctly | [ ] |

### Alerting Validation

| # | Check Item | Command/Method | Expected Result | Status |
|---|------------|----------------|-----------------|--------|
| 44 | RedisDown alert rule | `kubectl get prometheusrules redis-alerts -n monitoring` | Exists | [ ] |
| 45 | RedisMemoryHigh alert rule | Check Prometheus /rules | Rule loaded | [ ] |
| 46 | RedisConnectionsHigh alert | Check Prometheus /rules | Rule loaded | [ ] |
| 47 | TemporalServiceDown alert | `kubectl get prometheusrules temporal-alerts` | Exists | [ ] |
| 48 | TemporalQueueLag alert | Check Prometheus /rules | Rule loaded | [ ] |
| 49 | TemporalWorkflowFailureRate | Check Prometheus /rules | Rule loaded | [ ] |
| 50 | Alertmanager routing | `kubectl get configmap alertmanager-routing-config` | Exists | [ ] |
| 51 | PagerDuty integration | Test alert | Page received | [ ] |
| 52 | Slack notifications | Test alert | Message received | [ ] |

### Security Validation

| # | Check Item | Command/Method | Expected Result | Status |
|---|------------|----------------|-----------------|--------|
| 53 | Redis auth secret | `kubectl get secret redis-auth -n data` | Exists | [ ] |
| 54 | TLS enabled (if configured) | `redis-cli CONFIG GET tls-*` | Configured | [ ] |
| 55 | Network policies | `kubectl get networkpolicies -n data` | Policies exist | [ ] |
| 56 | Pod security context | Check pod specs | runAsNonRoot: true | [ ] |
| 57 | Resource limits set | Check pod specs | Limits defined | [ ] |
| 58 | Service account | `kubectl get sa -n data` | SA configured | [ ] |

### Performance Validation

| # | Check Item | Command/Method | Expected Result | Status |
|---|------------|----------------|-----------------|--------|
| 59 | Redis latency | `redis-cli --latency` | < 1ms avg | [ ] |
| 60 | Redis throughput test | `redis-benchmark` | > 50k ops/sec | [ ] |
| 61 | Temporal workflow latency | Grafana dashboard | p99 < 100ms | [ ] |
| 62 | Schedule-to-start latency | Grafana dashboard | p99 < 30s | [ ] |
| 63 | Worker poll latency | Grafana dashboard | p99 < 10ms | [ ] |
| 64 | Queue backlog | Grafana dashboard | < 1000 tasks | [ ] |

### Documentation Validation

| # | Check Item | Status |
|---|------------|--------|
| 65 | Runbook reviewed and approved | [ ] |
| 66 | Scaling guide reviewed and approved | [ ] |
| 67 | Emergency contacts documented | [ ] |
| 68 | Rollback procedures documented | [ ] |
| 69 | Troubleshooting guide complete | [ ] |

---

## Validation Scripts

### Quick Validation Script

```bash
#!/bin/bash
# validate-phase-08.sh

echo "=== Phase 08 Validation ==="

# Redis checks
echo "Checking Redis..."
kubectl get pods -n data -l app=redis -o wide
kubectl exec -it redis-0 -n data -- redis-cli -a $(kubectl get secret redis-auth -n data -o jsonpath='{.data.password}' | base64 -d) PING

# Temporal checks  
echo "Checking Temporal..."
kubectl get pods -n data -l app=temporal -o wide
temporal namespace describe --namespace khanect-hospital

# Monitoring checks
echo "Checking monitoring..."
kubectl get servicemonitor -n monitoring | grep -E "redis|temporal"

echo "=== Validation Complete ==="
```

### Metrics Smoke Test

```bash
#!/bin/bash
# metrics-smoke-test.sh

PROMETHEUS_URL="http://prometheus:9090"

echo "Testing Redis metrics..."
curl -s "${PROMETHEUS_URL}/api/v1/query?query=redis_up" | jq '.data.result[0].value[1]'

echo "Testing Temporal metrics..."
curl -s "${PROMETHEUS_URL}/api/v1/query?query=temporal_workflow_start_total" | jq '.data.result | length'

echo "Smoke test complete"
```

---

## Sign-off Block

### Validation Completed By

| Role | Name | Signature | Date |
|------|------|-----------|------|
| SRE Engineer | | | |
| Platform Lead | | | |
| Security Reviewer | | | |
| QA Engineer | | | |

### Approval

| Approver | Name | Signature | Date |
|----------|------|-----------|------|
| Engineering Manager | | | |
| SRE Manager | | | |

### Comments

```
[Space for additional validation notes, issues found, remediation items]








```

---

**Version:** 1.0  
**Next Review:** Upon infrastructure changes
