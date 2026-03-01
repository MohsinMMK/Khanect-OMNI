# Data Platform Operations Runbook

**Phase 08: Redis And Temporal Workflow Platform**  
**Document ID:** EVID-P08-sre-runbook-data-platform-20260227  
**Date:** 2026-02-27  
**Classification:** Internal - Operations  
**Owner:** SRE/Platform Engineering Team

---

## 1. Service Overview

### 1.1 Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              DATA NAMESPACE                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                        REDIS STATEFULSET                             │   │
│  │  ┌──────────┐    ┌──────────┐    ┌──────────┐                      │   │
│  │  │ redis-0  │◄──►│ redis-1  │◄──►│ redis-2  │  (Sentinel Mode)     │   │
│  │  │ (Master) │    │ (Replica)│    │ (Replica)│                      │   │
│  │  └──────────┘    └──────────┘    └──────────┘                      │   │
│  │        │                │                │                         │   │
│  │        └────────────────┴────────────────┘                         │   │
│  │                      │                                              │   │
│  │              redis-exporter:9121                                    │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                      TEMPORAL SERVER                                 │   │
│  │                                                                      │   │
│  │   ┌──────────────┐   ┌──────────────┐   ┌──────────────┐           │   │
│  │   │  Frontend    │   │   History    │   │  Matching    │           │   │
│  │   │   Service    │   │   Service    │   │   Service    │           │   │
│  │   │   :7233      │   │              │   │              │           │   │
│  │   └──────────────┘   └──────────────┘   └──────────────┘           │   │
│  │          │                  │                  │                   │   │
│  │          └──────────────────┼──────────────────┘                   │   │
│  │                             │                                      │   │
│  │                    ┌────────┴────────┐                             │   │
│  │                    │  Worker Service │                             │   │
│  │                    └────────┬────────┘                             │   │
│  │                             │                                      │   │
│  │                    ┌────────▼────────┐                             │   │
│  │                    │    :9090        │  (Metrics)                 │   │
│  │                    └─────────────────┘                             │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
│  Dependencies:                                                               │
│  • PostgreSQL (temporal-persistence)                                        │
│  • Elasticsearch (temporal-visibility) - optional                           │
│  • Redis (task queues, rate limiting)                                       │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 1.2 Component Details

| Component | Version | Port | Purpose | Criticality |
|-----------|---------|------|---------|-------------|
| Redis | 7.2.x | 6379 | Caching, sessions, Temporal queues | Critical |
| Redis Sentinel | 7.2.x | 26379 | HA failover | Critical |
| Temporal Frontend | 1.22.x | 7233, 9090 | gRPC API, metrics | Critical |
| Temporal History | 1.22.x | 9090 | Event storage | Critical |
| Temporal Matching | 1.22.x | 9090 | Task routing | Critical |
| Temporal Worker | 1.22.x | 9090 | Background processing | High |
| Temporal Web UI | 1.22.x | 8088 | Admin interface | Medium |

### 1.3 Data Flow

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                           Workflow Execution Flow                             │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                               │
│   Client        Frontend       Matching      Worker       History            │
│     │              │              │            │            │                │
│     │ StartWF      │              │            │            │                │
│     │─────────────►│              │            │            │                │
│     │              │ ScheduleTask │            │            │                │
│     │              │─────────────►│            │            │                │
│     │              │              │ AddToQueue │            │                │
│     │              │              │─────┐      │            │                │
│     │              │              │     ▼      │            │                │
│     │              │              │  ┌────────┐│            │                │
│     │              │              │  │  Redis ││            │                │
│     │              │              │  │  Task  ││            │                │
│     │              │              │  │  Queue ││            │                │
│     │              │              │  └────────┘│            │                │
│     │              │◄─────────────│ Poll       │            │                │
│     │              │              │◄───────────│            │                │
│     │              │              │            │ Execute    │                │
│     │              │              │            │────────────►│                │
│     │              │              │            │            │ RecordEvent    │
│     │              │              │            │            │─────┐          │
│     │              │              │            │            │     ▼          │
│     │              │              │            │            │  ┌──────────┐  │
│     │              │              │            │            │  │PostgreSQL│  │
│     │              │              │            │            │  │  Events  │  │
│     │              │              │            │            │  └──────────┘  │
│     │ Result       │              │            │            │                │
│     │◄─────────────│              │            │            │                │
│                                                                               │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Common Operations

### 2.1 Redis Operations

#### 2.1.1 Restart Redis

**Scenario:** Planned maintenance or recovery from failure

```bash
# Step 1: Identify current master
kubectl exec -it redis-0 -n data -- redis-cli -a $REDIS_PASSWORD INFO replication

# Step 2: Perform graceful restart (if using Sentinel)
# Sentinel will handle failover automatically
kubectl delete pod redis-0 -n data

# Step 3: Wait for pod to restart and join cluster
kubectl wait --for=condition=ready pod/redis-0 -n data --timeout=120s

# Step 4: Verify cluster health
kubectl exec -it redis-0 -n data -- redis-cli -a $REDIS_PASSWORD INFO replication

# Step 5: Check Sentinel status
kubectl exec -it redis-0 -n data -- redis-cli -p 26379 -a $REDIS_PASSWORD SENTINEL get-master-addr-by-name mymaster
```

**Rollback:** If issues occur during restart:
```bash
# Force failover back to original master
kubectl exec -it redis-1 -n data -- redis-cli -p 26379 -a $REDIS_PASSWORD SENTINEL failover mymaster
```

#### 2.1.2 Scale Redis (Vertical)

**Scenario:** Need more memory or CPU

```bash
# Step 1: Update StatefulSet resources
kubectl patch statefulset redis -n data --type='json' -p='[
  {
    "op": "replace",
    "path": "/spec/template/spec/containers/0/resources/limits/memory",
    "value": "4Gi"
  },
  {
    "op": "replace",
    "path": "/spec/template/spec/containers/0/resources/requests/memory",
    "value": "2Gi"
  }
]'

# Step 2: Rolling restart (one pod at a time)
kubectl rollout status statefulset/redis -n data --timeout=600s

# Step 3: Verify new memory limits
kubectl exec -it redis-0 -n data -- redis-cli -a $REDIS_PASSWORD INFO memory
```

**Pre-checks:**
- [ ] Sufficient node capacity available
- [ ] Backup completed
- [ ] Maintenance window announced

#### 2.1.3 Scale Redis (Horizontal - Cluster Mode)

**Scenario:** Need to shard data across multiple masters

```bash
# Note: This requires migrating from Sentinel to Cluster mode
# This is a significant operation requiring planned downtime

# Step 1: Create cluster configuration
kubectl apply -f - <<EOF
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: redis-cluster
  namespace: data
spec:
  serviceName: redis-cluster
  replicas: 6  # 3 masters + 3 replicas
  ...
EOF

# Step 2: Initialize cluster
kubectl exec -it redis-cluster-0 -n data -- redis-cli --cluster create \
  redis-cluster-0.redis-cluster:6379 \
  redis-cluster-1.redis-cluster:6379 \
  redis-cluster-2.redis-cluster:6379 \
  redis-cluster-3.redis-cluster:6379 \
  redis-cluster-4.redis-cluster:6379 \
  redis-cluster-5.redis-cluster:6379 \
  --cluster-replicas 1 -a $REDIS_PASSWORD

# Step 3: Migrate data from old cluster
# (Use redis-migrate-tool or custom script)
```

#### 2.1.4 Clear Redis Cache

**Scenario:** Cache corruption or cache invalidation needed

```bash
# Option 1: Flush specific database (safer)
kubectl exec -it redis-0 -n data -- redis-cli -a $REDIS_PASSWORD FLUSHDB

# Option 2: Flush all databases (DESTRUCTIVE)
kubectl exec -it redis-0 -n data -- redis-cli -a $REDIS_PASSWORD FLUSHALL

# Option 3: Delete by pattern (selective)
kubectl exec -it redis-0 -n data -- redis-cli -a $REDIS_PASSWORD --eval <<'LUA'
local keys = redis.call('keys', ARGV[1])
for i=1,#keys,5000 do
  redis.call('del', unpack(keys, i, math.min(i+4999, #keys)))
end
return #keys
LUA , 0 cache:user:*

# Option 4: Async flush (non-blocking)
kubectl exec -it redis-0 -n data -- redis-cli -a $REDIS_PASSWORD FLUSHALL ASYNC
```

**Impact Assessment:**
| Cache Type | Impact | Recovery Time |
|------------|--------|---------------|
| Session Cache | Users logged out | < 5 minutes |
| Query Cache | Slower queries | < 10 minutes |
| Rate Limit | Reset counters | Immediate |
| Temporal Queues | **CRITICAL - Do not flush** | N/A |

### 2.2 Temporal Operations

#### 2.2.1 Restart Temporal Services

**Scenario:** Configuration update or recovery

```bash
# Restart specific service (e.g., frontend)
kubectl rollout restart deployment/temporal-frontend -n data
kubectl rollout status deployment/temporal-frontend -n data

# Restart all Temporal services
kubectl rollout restart deployment/temporal-frontend -n data
kubectl rollout restart deployment/temporal-history -n data
kubectl rollout restart deployment/temporal-matching -n data
kubectl rollout restart deployment/temporal-worker -n data

# Verify all services healthy
kubectl get pods -n data -l app=temporal
```

**Health Check After Restart:**
```bash
# Check service health via tctl
kubectl exec -it temporal-frontend-xxx -n data -- tctl --namespace khanect-hospital namespace describe

# Verify workflow execution capability
temporal workflow start \
  --namespace khanect-hospital \
  --type health-check-workflow \
  --task-queue health-check-queue \
  --execution-timeout 1m
```

#### 2.2.2 Scale Temporal Workers

**Scenario:** High queue backlog or increased load

```bash
# Scale horizontally (add worker pods)
kubectl scale deployment/temporal-worker -n data --replicas=10

# Verify new workers registered
kubectl logs -n data -l app=temporal,component=worker --tail=20 | grep "Worker started"

# Monitor queue backlog reduction
# (Use Grafana dashboard: Temporal Namespace Detail)
```

**Auto-scaling Configuration:**
```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: temporal-worker-hpa
  namespace: data
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: temporal-worker
  minReplicas: 5
  maxReplicas: 50
  metrics:
    - type: External
      external:
        metric:
          name: temporal_matching_task_queue_backlog_count
          selector:
            matchLabels:
              namespace: khanect-hospital
        target:
          type: AverageValue
          averageValue: "100"
```

---

## 3. Troubleshooting Guide

### 3.1 Redis Issues

#### 3.1.1 Redis OOM Issues

**Symptoms:**
- `RedisMemoryHigh` or `RedisMemoryCritical` alerts firing
- Keys being evicted (`RedisKeyEviction` alert)
- Applications experiencing cache misses

**Diagnostic Commands:**
```bash
# Check memory usage breakdown
kubectl exec -it redis-0 -n data -- redis-cli -a $REDIS_PASSWORD INFO memory

# Find largest keys (CAUTION: blocks Redis)
kubectl exec -it redis-0 -n data -- redis-cli -a $REDIS_PASSWORD --bigkeys

# Check memory usage by pattern
kubectl exec -it redis-0 -n data -- redis-cli -a $REDIS_PASSWORD --eval <<'LUA'
local keys = redis.call('keys', '*')
local result = {}
for _, key in ipairs(keys) do
  local size = redis.call('memory', 'usage', key)
  table.insert(result, {key, size})
end
table.sort(result, function(a, b) return a[2] > b[2] end)
for i = 1, math.min(20, #result) do
  print(result[i][1] .. ': ' .. result[i][2] .. ' bytes')
end
LUA , 0

# Check eviction policy
kubectl exec -it redis-0 -n data -- redis-cli -a $REDIS_PASSWORD CONFIG GET maxmemory-policy
```

**Resolution Steps:**

| Priority | Action | Command/Procedure |
|----------|--------|-------------------|
| 1 | Increase memory limit | Scale vertically (see 2.1.2) |
| 2 | Enable aggressive eviction | `CONFIG SET maxmemory-policy allkeys-lru` |
| 3 | Delete unnecessary keys | Use pattern-based deletion |
| 4 | Implement TTL on new keys | Update application code |
| 5 | Add Redis Cluster | Scale horizontally with sharding |

#### 3.1.2 Redis Connection Exhaustion

**Symptoms:**
- `RedisConnectionsHigh` or `RedisRejectedConnections` alerts
- Applications reporting connection errors

**Diagnostic Commands:**
```bash
# View current connections
kubectl exec -it redis-0 -n data -- redis-cli -a $REDIS_PASSWORD CLIENT LIST

# Count connections by client
kubectl exec -it redis-0 -n data -- redis-cli -a $REDIS_PASSWORD CLIENT LIST | grep -o 'name=[^ ]*' | sort | uniq -c | sort -rn

# Check maxclients setting
kubectl exec -it redis-0 -n data -- redis-cli -a $REDIS_PASSWORD CONFIG GET maxclients
```

**Resolution Steps:**

1. **Immediate relief:**
```bash
# Kill idle connections
kubectl exec -it redis-0 -n data -- redis-cli -a $REDIS_PASSWORD CLIENT KILL TYPE idle SKIPME yes

# Increase maxclients (temporary)
kubectl exec -it redis-0 -n data -- redis-cli -a $REDIS_PASSWORD CONFIG SET maxclients 20000
```

2. **Application-level fixes:**
   - Review connection pool settings
   - Ensure connections are properly closed
   - Implement connection pooling in all clients
   - Add connection timeouts

### 3.2 Temporal Issues

#### 3.2.1 Temporal Workflow Stuck

**Symptoms:**
- Workflows not progressing
- Tasks remaining in queue
- Worker poll success rate low

**Diagnostic Steps:**

```bash
# Step 1: Identify stuck workflows
temporal workflow list \
  --namespace khanect-hospital \
  --status Running \
  --workflow-type "*"

# Step 2: Check workflow history for errors
temporal workflow show \
  --namespace khanect-hospital \
  --workflow-id <stuck-workflow-id>

# Step 3: Check for activity failures
temporal workflow show \
  --namespace khanect-hospital \
  --workflow-id <stuck-workflow-id> \
  --fields ActivityTaskFailed

# Step 4: Verify workers are polling
kubectl logs -n data -l app=temporal,component=worker | grep "PollWorkflowTaskQueue"

# Step 5: Check matching service health
kubectl logs -n data -l app=temporal,component=matching --tail=100
```

**Common Causes & Fixes:**

| Cause | Symptoms | Fix |
|-------|----------|-----|
| Activity timeout | ActivityTaskTimeout in history | Increase start-to-close timeout or optimize activity |
| Worker down | No poll logs, queue growing | Restart workers, check resource limits |
| External dependency down | Activity failures with service errors | Fix downstream service, implement retries |
| Workflow bug | Repeated failures at same step | Deploy fixed worker version, replay workflow |
| Deadlock | Workflow waiting on itself | Cancel and restart workflow with fix |

**Recovery Commands:**
```bash
# Terminate stuck workflow (last resort)
temporal workflow terminate \
  --namespace khanect-hospital \
  --workflow-id <stuck-workflow-id> \
  --reason "Stuck workflow recovery"

# Reset workflow to specific point
temporal workflow reset \
  --namespace khanect-hospital \
  --workflow-id <stuck-workflow-id> \
  --event-id <event-id> \
  --reason "Reset to recover from failure"
```

#### 3.2.2 Temporal Queue Backlog

**Symptoms:**
- `TemporalQueueLag` or `TemporalQueueLagCritical` alerts
- Schedule-to-start latency elevated
- Workflow completion times increasing

**Diagnostic Commands:**
```bash
# Check task queue backlog
temporal task-queue describe \
  --namespace khanect-hospital \
  --task-queue <queue-name>

# Check poller status
temporal task-queue describe \
  --namespace khanect-hospital \
  --task-queue <queue-name> \
  --pollers

# List partitions (if using scalable task queue)
temporal admin tq describe \
  --namespace khanect-hospital \
  --task-queue <queue-name>
```

**Resolution Steps:**

1. **Immediate scaling:**
```bash
# Scale workers
kubectl scale deployment/temporal-worker -n data --replicas=20

# Verify new workers registered
sleep 30
temporal task-queue describe --namespace khanect-hospital --task-queue <queue-name> --pollers
```

2. **Long-term fixes:**
   - Implement HPA for automatic scaling
   - Optimize activity execution time
   - Partition task queues by workflow type
   - Review workflow design for batching opportunities

#### 3.2.3 Worker Pool Saturation

**Symptoms:**
- `TemporalWorkerSaturation` alert
- Tasks per poller ratio high
- New workflows experiencing delays

**Diagnostic Commands:**
```bash
# Get task-to-poller ratio for all queues
for queue in $(temporal task-queue list --namespace khanect-hospital | jq -r '.[].name'); do
  echo "Queue: $queue"
  temporal task-queue describe --namespace khanect-hospital --task-queue "$queue" --pollers
done

# Check worker resource utilization
kubectl top pods -n data -l app=temporal,component=worker
```

**Resolution:**

| Metric | Threshold | Action |
|--------|-----------|--------|
| Tasks/Poller | > 50 | Add 5 workers |
| Tasks/Poller | > 100 | Add 10 workers |
| Tasks/Poller | > 200 | Double worker count |
| CPU Usage | > 80% | Vertical scaling |
| Memory Usage | > 80% | Check for memory leaks |

---

## 4. Escalation Matrix

### 4.1 Severity Definitions

| Severity | Description | Response Time | Examples |
|----------|-------------|---------------|----------|
| P1-Critical | Complete service outage | 15 minutes | All Redis down, Temporal frontend unavailable |
| P2-High | Significant degradation | 1 hour | Single Redis replica down, high queue lag |
| P3-Medium | Partial impact | 4 hours | Elevated latency, minor backlog |
| P4-Low | No immediate impact | 24 hours | Monitoring gaps, optimization opportunities |

### 4.2 Escalation Path

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                            ESCALATION PATH                                   │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                         ON-CALL ENGINEER                             │   │
│  │                          (First Responder)                           │   │
│  │                         Response: 15 min (P1)                        │   │
│  └───────────────────────────────┬─────────────────────────────────────┘   │
│                                  │                                           │
│                    ┌─────────────┼─────────────┐                           │
│                    │             │             │                           │
│                    ▼             ▼             ▼                           │
│            ┌──────────┐   ┌──────────┐   ┌──────────┐                     │
│            │ Redis    │   │ Temporal │   │ Platform │                     │
│            │ SME      │   │ SME      │   │ Lead     │                     │
│            │ 30 min   │   │ 30 min   │   │ 1 hour   │                     │
│            └────┬─────┘   └────┬─────┘   └────┬─────┘                     │
│                 │              │              │                           │
│                 └──────────────┼──────────────┘                           │
│                                │                                           │
│                                ▼                                           │
│                       ┌────────────────┐                                  │
│                       │ Engineering    │                                  │
│                       │ Director       │                                  │
│                       │ 2 hours (P1)   │                                  │
│                       └────────┬───────┘                                  │
│                                │                                           │
│                                ▼                                           │
│                       ┌────────────────┐                                  │
│                       │ CTO / VP Eng   │                                  │
│                       │ 4 hours (P1)   │                                  │
│                       └────────────────┘                                  │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 4.3 Contact Information

| Role | Primary | Secondary | Slack |
|------|---------|-----------|-------|
| On-Call Engineer | PagerDuty | +1-xxx-xxx-xxxx | #incidents |
| Redis SME | redis-expert@khanect.health | +1-xxx-xxx-xxxx | #data-platform |
| Temporal SME | temporal-expert@khanect.health | +1-xxx-xxx-xxxx | #workflow-platform |
| Platform Lead | platform-lead@khanect.health | +1-xxx-xxx-xxxx | #platform-team |
| Engineering Director | eng-director@khanect.health | +1-xxx-xxx-xxxx | - |
| CTO | cto@khanect.health | +1-xxx-xxx-xxxx | - |

### 4.4 Communication Templates

#### P1 Incident Notification
```
[INCIDENT] P1: [Service] Outage - [Brief Description]

Impact: [e.g., All Redis caching unavailable, Temporal workflows stalled]
Start Time: [Timestamp]
Detection: [Alert/Monitoring/User Report]
Current Status: [Investigating/Mitigating/Resolved]

Actions Taken:
- [Action 1]
- [Action 2]

Next Update: [Timestamp + 30 minutes]

Incident Commander: [Name]
```

#### Status Update
```
[UPDATE] [INCIDENT-ID]: [Service] - [Status Change]

Status: [Investigating/Identified/Monitoring/Resolved]
Duration: [X minutes]

Summary: [Brief update on findings/actions]

Next Steps:
- [Step 1]
- [Step 2]

Next Update: [Timestamp]
```

---

## 5. Quick Reference

### 5.1 Useful Commands

```bash
# Redis
kubectl exec -it redis-0 -n data -- redis-cli -a $REDIS_PASSWORD INFO
kubectl exec -it redis-0 -n data -- redis-cli -a $REDIS_PASSWORD MONITOR
kubectl exec -it redis-0 -n data -- redis-cli -a $REDIS_PASSWORD SLOWLOG GET 10

# Temporal
temporal namespace describe --namespace khanect-hospital
temporal workflow list --namespace khanect-hospital --status Running
temporal task-queue list --namespace khanect-hospital

# Kubernetes
kubectl get pods -n data -l app=redis
kubectl get pods -n data -l app=temporal
kubectl logs -n data -l app=redis --tail=100
kubectl logs -n data -l app=temporal --tail=100
```

### 5.2 Dashboard Links

| Dashboard | URL | Use Case |
|-----------|-----|----------|
| Redis Overview | https://grafana.khanect.internal/d/redis-overview-healthcare | Cluster health, memory, connections |
| Temporal Overview | https://grafana.khanect.internal/d/temporal-overview-healthcare | Service health, workflow metrics |
| Temporal Namespace | https://grafana.khanect.internal/d/temporal-namespace-healthcare | Queue details, DLQ monitoring |

### 5.3 Change Log

| Date | Author | Changes |
|------|--------|---------|
| 2026-02-27 | SRE Team | Initial runbook creation |

---

**Document Control**
- Version: 1.0
- Review Cycle: Quarterly
- Next Review: 2026-05-27
- Approved By: Platform Engineering Lead
