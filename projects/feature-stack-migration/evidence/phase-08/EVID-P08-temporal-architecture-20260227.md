# Temporal Architecture Documentation

> **Phase 08: Redis And Temporal Workflow Platform**  
> **Date:** 2026-02-27  
> **Version:** Temporal 1.22+  
> **Target:** BLR1 DOKS Cluster  
> **Namespace:** temporal

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Component Diagram](#component-diagram)
3. [Service Interactions](#service-interactions)
4. [Persistence Layer](#persistence-layer)
5. [Visibility Layer](#visibility-layer)
6. [Worker Pool Architecture](#worker-pool-architecture)
7. [Scaling Considerations](#scaling-considerations)
8. [High Availability](#high-availability)
9. [Disaster Recovery](#disaster-recovery)
10. [Integration Patterns](#integration-patterns)

---

## Architecture Overview

### System Context

```
┌─────────────────────────────────────────────────────────────────────────┐
│                     KHANECT OMNI HEALTH PLATFORM                        │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌─────────────┐   ┌─────────────┐   ┌─────────────┐   ┌────────────┐  │
│  │   Web App   │   │  Mobile     │   │   API       │   │ Scheduled  │  │
│  │  (Next.js)  │   │  (Expo)     │   │  Clients    │   │  Jobs      │  │
│  └──────┬──────┘   └──────┬──────┘   └──────┬──────┘   └─────┬──────┘  │
│         │                 │                 │                 │         │
│         └─────────────────┴─────────────────┴─────────────────┘         │
│                           │                                             │
│                    ┌──────▼──────┐                                      │
│                    │   Temporal  │                                      │
│                    │   Client    │                                      │
│                    │   SDK       │                                      │
│                    └──────┬──────┘                                      │
│                           │                                             │
│  ╔════════════════════════▼══════════════════════════════════════════╗  │
│  ║                    TEMPORAL PLATFORM                               ║  │
│  ║  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐                ║  │
│  ║  │Frontend │ │ History │ │ Matching│ │ Worker  │                ║  │
│  ║  │ Service │ │ Service │ │ Service │ │ Service │                ║  │
│  ║  └────┬────┘ └────┬────┘ └────┬────┘ └────┬────┘                ║  │
│  ╚═══════╪═══════════╪═══════════╪═══════════╪══════════════════════╝  │
│          │           │           │           │                         │
│          └───────────┴───────────┴───────────┘                         │
│                      │                                                  │
│         ┌────────────┼────────────┐                                     │
│         │            │            │                                     │
│  ┌──────▼──────┐ ┌───▼────┐ ┌────▼──────┐                              │
│  │  Primary    │ │Visibility│ │  Archival │                              │
│  │  Persistence│ │  Store   │ │   Store   │                              │
│  │  (Postgres) │ │(Postgres)│ │ (S3/Spaces)│                              │
│  └─────────────┘ └──────────┘ └────────────┘                              │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    WORKER POOLS                                  │   │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐           │   │
│  │  │ Billing  │ │ Clinical │ │ Patient  │ │  Admin   │           │   │
│  │  │ Workers  │ │ Workers  │ │ Workers  │ │ Workers  │           │   │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘           │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### Key Design Principles

| Principle | Implementation |
|-----------|----------------|
| **Fault Tolerance** | Automatic retry, saga pattern, compensation |
| **Scalability** | Horizontal pod autoscaling, partitioned task queues |
| **Observability** | Prometheus metrics, structured logging, tracing |
| **Security** | mTLS, OIDC, encryption at rest and in transit |
| **Durability** | Postgres persistence, archival, backup |
| **Multi-tenancy** | Namespace isolation, RBAC |

---

## Component Diagram

### Detailed Component Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        TEMPORAL SERVER COMPONENTS                       │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                      FRONTEND SERVICE                            │   │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐               │   │
│  │  │ gRPC API    │ │ Rate Limiter│ │ Namespace   │               │   │
│  │  │ Handler     │ │             │ │ Validator   │               │   │
│  │  └─────────────┘ └─────────────┘ └─────────────┘               │   │
│  │                                                                 │   │
│  │  Responsibilities:                                              │   │
│  │  • Accept client connections (workers, SDKs)                    │   │
│  │  • Namespace-level rate limiting                                │   │
│  │  • Request routing to History/Matching                          │   │
│  │  • Query workflow state                                         │   │
│  │                                                                 │   │
│  │  Ports: gRPC:7233, HTTP:7243, Metrics:8000                      │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                    │                                    │
│                                    ▼                                    │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                      HISTORY SERVICE                             │   │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐               │   │
│  │  │ Workflow    │ │ Event       │ │ Shard       │               │   │
│  │  │ State Mgr   │ │ Sourcing    │ │ Manager     │               │   │
│  │  └─────────────┘ └─────────────┘ └─────────────┘               │   │
│  │                                                                 │   │
│  │  Responsibilities:                                              │   │
│  │  • Maintain workflow state machines                             │   │
│  │  • Append events to event history                               │   │
│  │  • Handle workflow decisions (timers, signals)                  │   │
│  │  • Manage history shards (512 total)                            │   │
│  │                                                                 │   │
│  │  Ports: gRPC:7234, Metrics:8000                                 │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                    │                                    │
│                                    ▼                                    │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                      MATCHING SERVICE                            │   │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐               │   │
│  │  │ Task Queue  │ │ Task        │ │ Partition   │               │   │
│  │  │ Manager     │ │ Matcher     │ │ Manager     │               │   │
│  │  └─────────────┘ └─────────────┘ └─────────────┘               │   │
│  │                                                                 │   │
│  │  Responsibilities:                                              │   │
│  │  • Route tasks to appropriate workers                           │   │
│  │  • Manage task queue backlog                                    │   │
│  │  • Handle long-polling from workers                             │   │
│  │  • Task queue partitioning for scale                            │   │
│  │                                                                 │   │
│  │  Ports: gRPC:7235, Metrics:8000                                 │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                    │                                    │
│                                    ▼                                    │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                      WORKER SERVICE                              │   │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐               │   │
│  │  │ Replicator  │ │ Archiver    │ │ Scanner     │               │   │
│  │  │             │ │             │ │             │               │   │
│  │  └─────────────┘ └─────────────┘ └─────────────┘               │   │
│  │                                                                 │   │
│  │  Responsibilities:                                              │   │
│  │  • Replicate workflow state (multi-cluster)                     │   │
│  │  • Archive completed workflows                                  │   │
│  │  • Scan and delete expired workflows                            │   │
│  │  • Background processing tasks                                  │   │
│  │                                                                 │   │
│  │  Ports: gRPC:7239, Metrics:8000                                 │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### Service Resource Allocation

| Service | Replicas | CPU Request | CPU Limit | Memory Request | Memory Limit |
|---------|----------|-------------|-----------|----------------|--------------|
| Frontend | 2-5 | 250m | 1000m | 512Mi | 1Gi |
| History | 2-8 | 500m | 2000m | 1Gi | 2Gi |
| Matching | 2-5 | 250m | 1000m | 512Mi | 1Gi |
| Worker | 2-3 | 100m | 500m | 256Mi | 512Mi |
| Web UI | 1-2 | 100m | 500m | 256Mi | 512Mi |

---

## Service Interactions

### Request Flow: Start Workflow

```
┌─────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│ Client  │────▶│ Frontend │────▶│ History  │────▶│ Postgres │     │ Worker   │
│ SDK     │     │ Service  │     │ Service  │     │          │     │ (later)  │
└─────────┘     └──────────┘     └──────────┘     └──────────┘     └──────────┘
     │               │                 │                 │                 │
     │  1. Start     │                 │                 │                 │
     │──────────────▶│                 │                 │                 │
     │               │                 │                 │                 │
     │               │  2. Validate    │                 │                 │
     │               │  & Route        │                 │                 │
     │               │────────────────▶│                 │                 │
     │               │                 │                 │                 │
     │               │                 │  3. Check Shard │                 │
     │               │                 │  Owner          │                 │
     │               │                 │                 │                 │
     │               │                 │  4. Persist     │                 │
     │               │                 │  Event History  │                 │
     │               │                 │────────────────▶│                 │
     │               │                 │                 │                 │
     │               │                 │  5. Create      │                 │
     │               │                 │  Task           │                 │
     │               │                 │────┐            │                 │
     │               │                 │    │            │                 │
     │               │                 │◀───┘            │                 │
     │               │                 │                 │                 │
     │  6. Response  │                 │                 │                 │
     │◀──────────────│                 │                 │                 │
     │               │                 │                 │                 │
     │               │                 │  7. Add Task    │                 │
     │               │                 │  to Matching    │                 │
     │               │                 │────────────────▶│                 │
     │               │                 │                 │                 │
     │               │                 │                 │  8. Poll Task   │
     │               │                 │                 │◀────────────────│
     │               │                 │                 │                 │
     │               │                 │                 │  9. Dispatch    │
     │               │                 │                 │────────────────▶│
     │               │                 │                 │                 │
     │               │                 │                 │  10. Return     │
     │               │                 │                 │  Result         │
     │               │                 │                 │◀────────────────│
     │               │                 │                 │                 │
```

### Request Flow: Signal Workflow

```
┌─────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│ Client  │────▶│ Frontend │────▶│ History  │────▶│ Worker   │
│ SDK     │     │ Service  │     │ Service  │     │          │
└─────────┘     └──────────┘     └──────────┘     └──────────┘
     │               │                 │                 │
     │  1. Signal    │                 │                 │
     │──────────────▶│                 │                 │
     │               │                 │                 │
     │               │  2. Route to    │                 │
     │               │  Shard Owner    │                 │
     │               │────────────────▶│                 │
     │               │                 │                 │
     │               │                 │  3. Append      │
     │               │                 │  Signal Event   │
     │               │                 │                 │
     │               │                 │  4. Wake        │
     │               │                 │  Workflow       │
     │               │                 │────────────────▶│
     │               │                 │                 │
     │  5. Confirm   │                 │                 │
     │◀──────────────│                 │                 │
```

### Request Flow: Query Workflow

```
┌─────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│ Client  │────▶│ Frontend │────▶│ History  │────▶│ Worker   │
│ SDK     │     │ Service  │     │ Service  │     │ (Query)  │
└─────────┘     └──────────┘     └──────────┘     └──────────┘
     │               │                 │                 │
     │  1. Query     │                 │                 │
     │──────────────▶│                 │                 │
     │               │                 │                 │
     │               │  2. Route to    │                 │
     │               │  Shard Owner    │                 │
     │               │────────────────▶│                 │
     │               │                 │                 │
     │               │                 │  3. Forward     │
     │               │                 │  to Worker      │
     │               │                 │────────────────▶│
     │               │                 │                 │
     │               │                 │  4. Return      │
     │               │                 │  Query Result   │
     │               │                 │◀────────────────│
     │               │                 │                 │
     │  5. Return    │                 │                 │
     │◀──────────────│                 │                 │
```

---

## Persistence Layer

### Postgres Schema Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    TEMPORAL PERSISTENCE SCHEMA                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  temporal_persistence database                                          │
│  ├── executions                                                         │
│  │   ├── current_executions (active workflow executions)               │
│  │   ├── executions (execution metadata)                                │
│  │   └── transfer_tasks (cross-shard tasks)                             │
│  │                                                                       │
│  ├── history                                                            │
│  │   ├── history_node (event history nodes)                             │
│  │   └── history_tree (execution trees)                                 │
│  │                                                                       │
│  ├── tasks                                                              │
│  │   ├── tasks (scheduled tasks)                                        │
│  │   ├── timer_tasks (timer-based tasks)                                │
│  │   └── replication_tasks (replication)                                │
│  │                                                                       │
│  ├── visibility (in primary DB)                                         │
│  │   └── executions_visibility (searchable execution data)              │
│  │                                                                       │
│  └── cluster                                                            │
│      ├── cluster_metadata (cluster configuration)                        │
│      └── shard_metadata (per-shard info)                                │
│                                                                         │
│  temporal_visibility database (dedicated visibility store)              │
│  └── executions_visibility                                              │
│      ├── workflow_id, run_id                                            │
│      ├── workflow_type_name                                             │
│      ├── status, start_time, close_time                                 │
│      └── search_attributes (JSONB)                                      │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### Persistence Configuration

```yaml
# Connection pool settings per service
persistence:
  datastores:
    default:
      sql:
        maxConns: 20           # Max open connections
        maxIdleConns: 10       # Max idle connections
        maxConnLifetime: 1h    # Connection max lifetime
        maxConnIdleTime: 30m   # Idle connection timeout
```

### History Sharding

```
┌─────────────────────────────────────────────────────────────────────────┐
│                      HISTORY SHARD DISTRIBUTION                         │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  Total Shards: 512                                                      │
│                                                                         │
│  Shard Assignment (based on workflow ID hash):                          │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  Shard 0    │  Shard 1    │  Shard 2    │  ...  │  Shard 511   │   │
│  ├─────────────┼─────────────┼─────────────┼───────┼──────────────┤   │
│  │  History    │  History    │  History    │       │  History     │   │
│  │  Service 1  │  Service 1  │  Service 2  │  ...  │  Service N   │   │
│  └─────────────┴─────────────┴─────────────┴───────┴──────────────┘   │
│                                                                         │
│  Workflow ID → Hash → Shard ID → History Service Instance               │
│                                                                         │
│  Example:                                                               │
│  workflow-id = "patient-registration-PAT123"                            │
│  hash = SHA256(workflow-id) % 512 = 47                                  │
│  Shard 47 is owned by History Service replica 2                         │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Visibility Layer

### Visibility Store Options

```
┌─────────────────────────────────────────────────────────────────────────┐
│                     VISIBILITY STORE COMPARISON                         │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  Option 1: Postgres (Current)                                           │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  ✅ Simple operations (single DB)                                │   │
│  │  ✅ Consistent with persistence                                  │   │
│  │  ✅ Good for < 1M workflows                                      │   │
│  │  ⚠️ Limited query flexibility                                    │   │
│  │  ⚠️ Slower for complex aggregations                              │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  Option 2: Elasticsearch (Future)                                       │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  ✅ Full-text search                                             │   │
│  │  ✅ Complex aggregations                                         │   │
│  │  ✅ Scales to billions of workflows                              │   │
│  │  ⚠️ Additional operational complexity                            │   │
│  │  ⚠️ Another service to manage                                    │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### Visibility Query Examples

```sql
-- List running workflows by type
SELECT workflow_id, run_id, start_time
FROM executions_visibility
WHERE namespace_id = 'production'
  AND workflow_type_name = 'BillingInvoiceWorkflow'
  AND status = 'Running'
ORDER BY start_time DESC
LIMIT 100;

-- Search by custom attribute
SELECT workflow_id, search_attributes->>'patientId' as patient_id
FROM executions_visibility
WHERE search_attributes @> '{"hospitalId": "HOSP-001"}'
  AND close_time IS NULL;

-- Time-range query
SELECT workflow_type_name, COUNT(*) as count
FROM executions_visibility
WHERE start_time BETWEEN '2026-02-01' AND '2026-02-28'
GROUP BY workflow_type_name;
```

---

## Worker Pool Architecture

### Worker Deployment Pattern

```
┌─────────────────────────────────────────────────────────────────────────┐
│                       WORKER POOL ARCHITECTURE                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  Kubernetes Deployment per Service                                      │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                                                                 │   │
│  │  billing-workers Deployment                                     │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐             │   │
│  │  │ Worker Pod  │  │ Worker Pod  │  │ Worker Pod  │  ...        │   │
│  │  │ (3 workers) │  │ (3 workers) │  │ (3 workers) │             │   │
│  │  │             │  │             │  │             │             │   │
│  │  │ • Invoice   │  │ • Invoice   │  │ • Invoice   │             │   │
│  │  │ • Payment   │  │ • Payment   │  │ • Payment   │             │   │
│  │  │ • Claim     │  │ • Claim     │  │ • Claim     │             │   │
│  │  └─────────────┘  └─────────────┘  └─────────────┘             │   │
│  │                                                                 │   │
│  │  HPA: min=3, max=20 replicas                                    │   │
│  │                                                                 │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                                                                 │   │
│  │  clinical-workers Deployment                                    │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐             │   │
│  │  │ Worker Pod  │  │ Worker Pod  │  │ Worker Pod  │  ...        │   │
│  │  │ (2 workers) │  │ (2 workers) │  │ (2 workers) │             │   │
│  │  │             │  │             │  │             │             │   │
│  │  │ • Order     │  │ • Order     │  │ • Order     │             │   │
│  │  │ • Prescrip. │  │ • Prescrip. │  │ • Prescrip. │             │   │
│  │  │ • Care Plan │  │ • Care Plan │  │ • Care Plan │             │   │
│  │  └─────────────┘  └─────────────┘  └─────────────┘             │   │
│  │                                                                 │   │
│  │  HPA: min=3, max=15 replicas                                    │   │
│  │                                                                 │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### Worker Configuration

```typescript
// TypeScript SDK Worker configuration
import { Worker } from '@temporalio/worker';
import * as activities from './activities';

const worker = await Worker.create({
  namespace: 'production',
  taskQueue: 'billing-invoice-production',
  
  // Workflow and activity registration
  workflowsPath: require.resolve('./workflows'),
  activities,
  
  // Worker scaling
  maxConcurrentActivityTaskExecutions: 100,
  maxConcurrentWorkflowTaskExecutions: 40,
  maxCachedWorkflows: 600,
  
  // Tuning
  stickyQueueScheduleToStartTimeout: '10s',
  maxHeartbeatThrottleInterval: '60s',
  defaultHeartbeatThrottleInterval: '30s',
  
  // Graceful shutdown
  shutdownGraceTime: '30s',
  shutdownForceTime: '60s',
  
  // Security
  dataConverter,
  connection,
});

await worker.run();
```

---

## Scaling Considerations

### Scaling Dimensions

| Dimension | Metric | Scaling Action |
|-----------|--------|----------------|
| **Frontend** | gRPC connection count | Horizontal pod scaling |
| **History** | History shard utilization | Increase shard count |
| **Matching** | Task queue backlog | Horizontal pod scaling |
| **Worker** | Schedule-to-start latency | Horizontal pod scaling |
| **Postgres** | Connection pool exhaustion | Increase maxConns, read replicas |
| **Visibility** | Query latency | Dedicated visibility store |

### Horizontal Pod Autoscaler

```yaml
# Example HPA for billing workers
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: billing-workers
  namespace: data
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: billing-workers
  minReplicas: 3
  maxReplicas: 20
  metrics:
    - type: Pods
      pods:
        metric:
          name: temporal_worker_schedule_to_start_latency
        target:
          type: AverageValue
          averageValue: "5s"
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
  behavior:
    scaleDown:
      stabilizationWindowSeconds: 300
      policies:
        - type: Percent
          value: 50
          periodSeconds: 60
    scaleUp:
      stabilizationWindowSeconds: 60
      policies:
        - type: Percent
          value: 100
          periodSeconds: 30
```

### History Sharding Strategy

```
Shard Count Guidelines:

Workflows      │ Shards │ History Replicas
───────────────┼────────┼──────────────────
< 10,000       │ 128    │ 2
10K - 100K     │ 512    │ 2-4
100K - 1M      │ 4096   │ 4-8
> 1M           │ 16384  │ 8-16

Note: Shard count cannot be changed after deployment.
Choose conservatively for future growth.
```

### Task Queue Partitioning

```yaml
# Dynamic config for task queue scaling
matching.numTaskqueueReadPartitions: 4   # Per task queue
matching.numTaskqueueWritePartitions: 4  # Per task queue

# Scale up partitions for high-volume queues:
# - billing-invoice-production: 16 partitions
# - clinical-order-production: 16 partitions
# - patient-appointment-production: 8 partitions
```

---

## High Availability

### HA Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                     HIGH AVAILABILITY SETUP                             │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  Multi-Zone Deployment (BLR1 Region)                                    │
│  ┌──────────────────┬──────────────────┬──────────────────┐            │
│  │    Zone 1        │     Zone 2       │     Zone 3       │            │
│  │  (blr1-az1)      │   (blr1-az2)     │   (blr1-az3)     │            │
│  ├──────────────────┼──────────────────┼──────────────────┤            │
│  │ ┌──────────────┐ │ ┌──────────────┐ │ ┌──────────────┐ │            │
│  │ │ Frontend-1   │ │ │ Frontend-2   │ │ │ Frontend-3   │ │            │
│  │ └──────────────┘ │ └──────────────┘ │ └──────────────┘ │            │
│  │ ┌──────────────┐ │ ┌──────────────┐ │ ┌──────────────┐ │            │
│  │ │ History-1    │ │ │ History-2    │ │ │ History-3    │ │            │
│  │ └──────────────┘ │ └──────────────┘ │ └──────────────┘ │            │
│  │ ┌──────────────┐ │ ┌──────────────┐ │ ┌──────────────┐ │            │
│  │ │ Matching-1   │ │ │ Matching-2   │ │ │ Matching-3   │ │            │
│  │ └──────────────┘ │ └──────────────┘ │ └──────────────┘ │            │
│  │ ┌──────────────┐ │ ┌──────────────┐ │ ┌──────────────┐ │            │
│  │ │ Workers      │ │ │ Workers      │ │ │ Workers      │ │            │
│  │ └──────────────┘ │ └──────────────┘ │ └──────────────┘ │            │
│  └──────────────────┴──────────────────┴──────────────────┘            │
│                                                                         │
│  Failure Scenarios:                                                     │
│  • Single pod failure: Kubernetes restarts pod                         │
│  • Single zone failure: Traffic routed to healthy zones                │
│  • Postgres failure: Supabase HA handles failover                      │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### Pod Disruption Budgets

```yaml
# Ensure minimum availability during disruptions
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: temporal-frontend
  namespace: temporal
spec:
  minAvailable: 2
  selector:
    matchLabels:
      app.kubernetes.io/name: temporal
      app.kubernetes.io/component: frontend
```

### Health Checks

```yaml
# Liveness and readiness probes
livenessProbe:
  grpc:
    port: 7233
  initialDelaySeconds: 30
  periodSeconds: 10
  timeoutSeconds: 5
  failureThreshold: 3

readinessProbe:
  grpc:
    port: 7233
  initialDelaySeconds: 15
  periodSeconds: 5
  timeoutSeconds: 3
  failureThreshold: 2
```

---

## Disaster Recovery

### Backup Strategy

```
┌─────────────────────────────────────────────────────────────────────────┐
│                      DISASTER RECOVERY PLAN                             │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  RPO (Recovery Point Objective): 1 hour                                 │
│  RTO (Recovery Time Objective): 4 hours                                 │
│                                                                         │
│  Backup Components:                                                     │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                                                                 │   │
│  │  1. Postgres Database (Supabase managed)                        │   │
│  │     • Automated point-in-time recovery (7 days)                 │   │
│  │     • Daily logical backups                                      │   │
│  │     • Cross-region replica (blr1 → sgp1)                        │   │
│  │                                                                 │   │
│  │  2. Temporal Archival                                            │   │
│  │     • Completed workflows to S3/Spaces                          │   │
│  │     • 7 year retention for HIPAA compliance                      │   │
│  │                                                                 │   │
│  │  3. Configuration                                                │   │
│  │     • Kubernetes manifests in Git                                │   │
│  │     • Secrets in External Secrets Manager                        │   │
│  │     • Dynamic config versioned                                    │   │
│  │                                                                 │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### Recovery Procedures

```bash
#!/bin/bash
# disaster-recovery.sh

# Scenario 1: Postgres failure (Supabase handles)
# - Automatic failover to standby
# - No action needed

echo "Postgres failover is handled by Supabase HA"

# Scenario 2: Complete cluster failure
# - Restore from backup to new cluster

echo "Restoring Temporal to new cluster..."

# 1. Restore Postgres from Supabase backup
# (Use Supabase dashboard or API)

# 2. Redeploy Temporal with existing config
kubectl apply -k temporal-deployment/

# 3. Verify cluster health
kubectl exec -it temporal-admin-tools -- tctl cluster health

# Scenario 3: Namespace data corruption
# - Restore specific namespace from archival

echo "Restoring namespace from archival..."
tctl admin workflow refresh-tasks --namespace production
```

---

## Integration Patterns

### Saga Pattern

```typescript
// Billing workflow with saga compensation
import { workflow, ActivityFailure } from '@temporalio/workflow';

const { chargePayment, generateInvoice, sendReceipt, refundPayment } = proxyActivities({
  startToCloseTimeout: '1 minute',
});

export async function BillingInvoiceWorkflow(input: InvoiceInput): Promise<void> {
  const compensations: (() => Promise<void>)[] = [];
  
  try {
    // Step 1: Charge payment
    const chargeResult = await chargePayment(input);
    compensations.push(() => refundPayment(chargeResult.transactionId));
    
    // Step 2: Generate invoice
    const invoice = await generateInvoice(input);
    compensations.push(() => voidInvoice(invoice.id));
    
    // Step 3: Send receipt
    await sendReceipt(invoice);
    
  } catch (error) {
    // Execute compensations in reverse order
    for (const compensate of compensations.reverse()) {
      try {
        await compensate();
      } catch (compError) {
        // Log compensation failure - requires manual intervention
        console.error('Compensation failed:', compError);
      }
    }
    throw error;
  }
}
```

### Scheduled Workflow Pattern

```typescript
// Daily reconciliation using Schedule
const schedule = await scheduleClient.create({
  scheduleId: 'daily-billing-reconciliation',
  spec: {
    cronExpressions: ['0 2 * * *'],
    jitter: '5m',
  },
  action: {
    type: 'startWorkflow',
    workflowType: 'BillingReconciliationWorkflow',
    taskQueue: 'billing-reconciliation-production',
  },
  policies: {
    overlap: ScheduleOverlapPolicy.SKIP,
    catchupWindow: '1h',
  },
});
```

### Long-Running Workflow Pattern

```typescript
// Patient care plan - runs for days/weeks
export async function ClinicalCarePlanWorkflow(input: CarePlanInput): Promise<void> {
  // Initial assessment
  await performAssessment(input.patientId);
  
  // Schedule periodic check-ins
  while (true) {
    await sleep('1 day');
    
    const status = await checkPatientStatus(input.patientId);
    
    if (status === 'completed') {
      await completeCarePlan(input.carePlanId);
      break;
    }
    
    if (status === 'requiresAttention') {
      await escalateToProvider(input.carePlanId);
    }
    
    // Continue monitoring
  }
}
```

### External System Integration Pattern

```typescript
// Lab order integration with external LIS
export async function ClinicalOrderWorkflow(input: OrderInput): Promise<void> {
  // Create order in LIS
  const orderId = await createLabOrder(input);
  
  // Wait for results with timeout
  const result = await Promise.race([
    waitForLabResult(orderId),
    sleep('24 hours').then(() => 'timeout'),
  ]);
  
  if (result === 'timeout') {
    await escalateOrderTimeout(orderId);
    return;
  }
  
  // Process results
  await processLabResult(result);
  
  // Notify provider
  await notifyProvider(input.providerId, result);
}

// Activity with polling
export async function waitForLabResult(orderId: string): Promise<LabResult> {
  return await workflow.executeChild('PollLabResultWorkflow', {
    args: [orderId],
    workflowId: `poll-lab-${orderId}`,
  });
}
```

---

## Appendix: Resource Requirements

### Production Sizing

| Component | Base | Peak | Notes |
|-----------|------|------|-------|
| Frontend | 2 pods | 5 pods | 1000 RPS per pod |
| History | 2 pods | 8 pods | ~2000 workflows/sec |
| Matching | 2 pods | 5 pods | Task routing |
| Worker | 3 pods | 20 pods | Per task queue |
| Postgres | 10 connections | 100 connections | Connection pooling |

### Cost Estimation

| Resource | Monthly Cost (approx) |
|----------|----------------------|
| DOKS Node Pool (4x 4GB) | $80 |
| Postgres (Supabase) | $25 |
| Load Balancer | $12 |
| **Total** | **~$120/month** |

---

## References

- [Temporal Architecture](https://docs.temporal.io/clusters)
- [Temporal Service Tuning](https://docs.temporal.io/operation)
- [Temporal Performance](https://docs.temporal.io/operation/metrics)
- [Saga Pattern](https://temporal.io/blog/saga-pattern-made-easy)
- [Temporal Best Practices](https://docs.temporal.io/dev-guide/python/foundations#developing-workflows)
