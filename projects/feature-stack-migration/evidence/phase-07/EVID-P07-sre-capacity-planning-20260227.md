# Supabase Capacity Planning Guide

**Project:** Khanect Omni Health - Hospital Management SaaS  
**Phase:** 07 - Self-Hosted Supabase Platform Build  
**Platform:** Supabase on BLR1 DOKS  
**Document:** EVID-P07-sre-capacity-planning-20260227.md  
**Version:** 1.0  
**Last Updated:** 2026-02-27  

---

## Table of Contents

1. [Current Capacity Baseline](#1-current-capacity-baseline)
2. [Growth Projections](#2-growth-projections)
3. [Scaling Triggers](#3-scaling-triggers)
4. [Scaling Procedures](#4-scaling-procedures)
5. [Cost Implications](#5-cost-implications)
6. [Capacity Monitoring](#6-capacity-monitoring)

---

## 1. Current Capacity Baseline

### 1.1 Infrastructure Specifications (Phase 06)

| Component | Specification | Current Allocation |
|-----------|--------------|-------------------|
| **Kubernetes Cluster** | BLR1 DOKS | 3 node pools |
| **Node Pool: General** | 4 vCPU / 8GB RAM | 3 nodes |
| **Node Pool: Database** | 8 vCPU / 32GB RAM | 2 nodes (dedicated) |
| **Node Pool: Monitoring** | 2 vCPU / 4GB RAM | 2 nodes |
| **Storage (SSD)** | 500GB per DB node | 1TB total |
| **Object Storage** | S3-compatible | 5TB allocated |
| **Network** | 1 Gbps | Shared |

### 1.2 Supabase Service Resource Allocation

| Service | CPU Request | CPU Limit | Memory Request | Memory Limit | Replicas |
|---------|-------------|-----------|----------------|--------------|----------|
| PostgreSQL | 4 cores | 8 cores | 16 GB | 28 GB | 1 (StatefulSet) |
| PgBouncer | 500m | 1000m | 256 MB | 512 MB | 2 |
| Auth (GoTrue) | 500m | 1000m | 512 MB | 1 GB | 3 |
| Realtime | 500m | 1000m | 512 MB | 1 GB | 2 |
| Storage | 500m | 1000m | 512 MB | 1 GB | 2 |
| Kong | 500m | 1000m | 512 MB | 1 GB | 2 |
| Monitoring Stack | 1 core | 2 cores | 2 GB | 4 GB | Varies |

### 1.3 Database Configuration Limits

| Parameter | Current Value | Maximum Possible |
|-----------|--------------|------------------|
| max_connections | 100 | 500 (hardware limited) |
| shared_buffers | 4 GB | 8 GB |
| effective_cache_size | 12 GB | 24 GB |
| work_mem | 32 MB | 64 MB |
| maintenance_work_mem | 512 MB | 1 GB |
| max_worker_processes | 8 | 16 |
| max_parallel_workers | 4 | 8 |
| wal_buffers | 16 MB | 32 MB |

### 1.4 Current Utilization Baseline

```yaml
# Measured baseline (Feb 2026)
baseline_metrics:
  database:
    connections_avg: 25
    connections_peak: 45
    connections_max: 100
    storage_used_gb: 127
    storage_total_gb: 500
    storage_growth_monthly_gb: 15
    
  api_requests:
    requests_per_minute_avg: 450
    requests_per_minute_peak: 1200
    error_rate_avg: 0.02%
    p95_latency_ms: 85
    
  realtime:
    active_connections_avg: 180
    active_connections_peak: 420
    messages_per_second_avg: 25
    
  authentication:
    logins_per_day: 2800
    active_sessions: 850
    token_refresh_rate: 12/min
```

### 1.5 Connection Pool Configuration

| Pool | Size | Max Client Conn | Reserve |
|------|------|-----------------|---------|
| Default | 20 | 10000 | 5 |
| Auth | 25 | 5000 | 3 |
| Realtime | 15 | 5000 | 3 |
| Storage | 20 | 5000 | 3 |

---

## 2. Growth Projections

### 2.1 Business Growth Assumptions

| Metric | Current | 6 Months | 12 Months | 24 Months |
|--------|---------|----------|-----------|-----------|
| Hospitals | 3 | 8 | 15 | 30 |
| Active Patients | 12,000 | 35,000 | 75,000 | 180,000 |
| Daily Appointments | 450 | 1,200 | 2,800 | 6,500 |
| Healthcare Staff | 180 | 480 | 1,100 | 2,600 |
| Documents/Day | 850 | 2,400 | 5,600 | 13,000 |

### 2.2 Data Growth Projections

| Data Type | Current/Month | 6 Months | 12 Months | 24 Months |
|-----------|---------------|----------|-----------|-----------|
| Database Growth | 15 GB | 35 GB | 80 GB | 200 GB |
| Document Storage | 45 GB | 120 GB | 280 GB | 650 GB |
| Audit Logs | 8 GB | 20 GB | 45 GB | 110 GB |
| Backup Size (Full) | 127 GB | 300 GB | 680 GB | 1.6 TB |
| **Total Projected** | **195 GB** | **475 GB** | **1.1 TB** | **2.5 TB** |

### 2.3 Traffic Projections

| Metric | Current | 6 Months | 12 Months | 24 Months |
|--------|---------|----------|-----------|-----------|
| API Requests/Min | 450 | 1,200 | 2,800 | 6,500 |
| Peak Requests/Min | 1,200 | 3,200 | 7,500 | 17,000 |
| Realtime Connections | 180 | 500 | 1,200 | 2,800 |
| Concurrent Users | 850 | 2,400 | 5,600 | 13,000 |
| Auth Events/Min | 12 | 35 | 80 | 190 |

### 2.4 Projected Resource Requirements

```yaml
# 6-Month Projection (Aug 2026)
projection_6m:
  database:
    cpu_cores_needed: 8
    memory_gb_needed: 32
    storage_gb_needed: 500
    connections_needed: 200
    
  application:
    auth_replicas: 5
    realtime_replicas: 4
    storage_replicas: 3
    kong_replicas: 3
    
  infrastructure:
    node_pool_db_nodes: 2
    node_pool_app_nodes: 4
    
# 12-Month Projection (Feb 2027)
projection_12m:
  database:
    cpu_cores_needed: 16
    memory_gb_needed: 64
    storage_gb_needed: 1000
    connections_needed: 300
    read_replicas: 2
    
  application:
    auth_replicas: 8
    realtime_replicas: 6
    storage_replicas: 5
    kong_replicas: 5
    
  infrastructure:
    node_pool_db_nodes: 3
    node_pool_app_nodes: 6
    load_balancer: dedicated
    
# 24-Month Projection (Feb 2028)
projection_24m:
  database:
    cpu_cores_needed: 32
    memory_gb_needed: 128
    storage_gb_needed: 2500
    connections_needed: 500
    read_replicas: 4
    sharding: required
    
  application:
    auth_replicas: 15
    realtime_replicas: 12
    storage_replicas: 10
    kong_replicas: 8
    
  infrastructure:
    node_pool_db_nodes: 5
    node_pool_app_nodes: 10
    multi_region: true
    cdn: enabled
```

---

## 3. Scaling Triggers

### 3.1 Automatic Scaling Thresholds

| Resource | Warning Threshold | Critical Threshold | Action |
|----------|-------------------|-------------------|--------|
| **CPU** | >70% for 5 min | >85% for 2 min | Scale up / Alert |
| **Memory** | >80% for 5 min | >90% for 2 min | Scale up / Alert |
| **Disk** | >75% used | >90% used | Expand / Alert |
| **Connections** | >70% of max | >90% of max | Pool expansion |
| **API Latency (P95)** | >200ms | >500ms | Investigate |
| **Error Rate** | >0.5% | >2% | Page on-call |
| **Replication Lag** | >1 second | >5 seconds | Alert |

### 3.2 Prometheus Alert Rules for Scaling

```yaml
# ConfigMap: scaling-alerts.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: scaling-alerts
  namespace: monitoring
data:
  scaling.rules: |
    groups:
      - name: capacity_scaling_triggers
        rules:
          # CPU Scaling Trigger
          - alert: DatabaseCPUHigh_ScaleTrigger
            expr: |
              avg(rate(container_cpu_usage_seconds_total{pod=~"supabase-postgres.*"}[5m])) > 0.7
            for: 5m
            labels:
              severity: warning
              action: scale_up
            annotations:
              summary: "Database CPU high - consider scaling"
              description: "Database CPU usage >70% for 5 minutes"
          
          # Memory Scaling Trigger
          - alert: DatabaseMemoryHigh_ScaleTrigger
            expr: |
              container_memory_usage_bytes{pod=~"supabase-postgres.*"} / 
              container_spec_memory_limit_bytes > 0.8
            for: 5m
            labels:
              severity: warning
              action: scale_up
            annotations:
              summary: "Database memory high - consider scaling"
              description: "Database memory usage >80% for 5 minutes"
          
          # Storage Scaling Trigger
          - alert: DatabaseStorageHigh_ScaleTrigger
            expr: |
              pg_database_size_bytes / (500 * 1024^3) > 0.75
            for: 5m
            labels:
              severity: warning
              action: expand_storage
            annotations:
              summary: "Database storage >75% - plan expansion"
              description: "Database using {{ $value | humanizePercentage }} of 500GB"
          
          # Connection Pool Scaling Trigger
          - alert: ConnectionPoolHigh_ScaleTrigger
            expr: |
              pg_stat_activity_count / pg_settings_max_connections > 0.7
            for: 5m
            labels:
              severity: warning
              action: increase_max_connections
            annotations:
              summary: "Connection pool >70% - plan increase"
              description: "Using {{ $value | humanizePercentage }} of max connections"
```

### 3.3 Scaling Decision Matrix

| Current State | Metric Value | Recommended Action | Lead Time |
|--------------|--------------|-------------------|-----------|
| **Green** | <50% utilization | Monitor only | - |
| **Yellow** | 50-70% utilization | Plan scaling | 2-4 weeks |
| **Orange** | 70-85% utilization | Execute scaling | 1 week |
| **Red** | >85% utilization | Emergency scaling | Immediate |

---

## 4. Scaling Procedures

### 4.1 Vertical Scaling (Increase Node Size)

#### Scale PostgreSQL Node Pool

```bash
#!/bin/bash
# Scale PostgreSQL to larger node size

echo "=== PostgreSQL Vertical Scaling ==="

# Current configuration
echo "Current node pool:"
doctl kubernetes node-pool get <cluster-id> db-pool

# 1. Create new larger node pool (blue)
echo "Creating new node pool..."
doctl kubernetes node-pool create <cluster-id> \
    --name db-pool-new \
    --size db-s-8vcpu-32gb \
    --count 2 \
    --label app=postgres,tier=database

# 2. Cordon old nodes
echo "Cordoning old nodes..."
kubectl get nodes -l app=postgres -o name | xargs kubectl cordon

# 3. Schedule maintenance window
echo "Notify: Database migration scheduled"

# 4. Migrate PostgreSQL (requires downtime for StatefulSet)
kubectl scale statefulset/supabase-postgres --replicas=0 -n supabase
# Wait for shutdown...

# 5. Update node selector and restart
kubectl patch statefulset supabase-postgres -n supabase -p '{
  "spec": {
    "template": {
      "spec": {
        "nodeSelector": {
          "doks.digitalocean.com/node-pool": "db-pool-new"
        }
      }
    }
  }
}'

kubectl scale statefulset/supabase-postgres --replicas=1 -n supabase

# 6. Verify
echo "Verifying..."
kubectl rollout status statefulset/supabase-postgres -n supabase
kubectl exec -it svc/supabase-postgres -n supabase -- psql -c "SELECT version();"

# 7. Delete old node pool (after verification)
echo "Deleting old node pool..."
doctl kubernetes node-pool delete <cluster-id> db-pool

echo "Scaling complete!"
```

### 4.2 Horizontal Scaling (Add Read Replicas)

#### Add PostgreSQL Read Replica

```bash
#!/bin/bash
# Add read replica for read scaling

REPLICA_NAME="supabase-postgres-replica-$(date +%s)"

echo "Creating read replica: $REPLICA_NAME"

# 1. Create replica StatefulSet
cat <<EOF | kubectl apply -f -
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: $REPLICA_NAME
  namespace: supabase
spec:
  serviceName: $REPLICA_NAME
  replicas: 1
  selector:
    matchLabels:
      app: supabase-postgres
      role: replica
  template:
    metadata:
      labels:
        app: supabase-postgres
        role: replica
    spec:
      containers:
        - name: postgres
          image: supabase/postgres:15.1.0
          env:
            - name: POSTGRES_USER
              valueFrom:
                secretKeyRef:
                  name: supabase-postgres
                  key: username
            - name: POSTGRES_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: supabase-postgres
                  key: password
            - name: POSTGRES_DB
              value: postgres
            - name: PGDATA
              value: /var/lib/postgresql/data/pgdata
            - name: REPLICATE_FROM
              value: supabase-postgres-0.supabase-postgres
          volumeMounts:
            - name: data
              mountPath: /var/lib/postgresql/data
  volumeClaimTemplates:
    - metadata:
        name: data
      spec:
        accessModes: ["ReadWriteOnce"]
        resources:
          requests:
            storage: 500Gi
EOF

# 2. Wait for replica to sync
echo "Waiting for replica to initialize..."
sleep 60

# 3. Verify replication status
kubectl exec -it $REPLICA_NAME-0 -n supabase -- psql -U postgres -c "
    SELECT pg_is_in_recovery();
"

# 4. Create service for replica
cat <<EOF | kubectl apply -f -
apiVersion: v1
kind: Service
metadata:
  name: $REPLICA_NAME
  namespace: supabase
  labels:
    app: supabase-postgres
    role: replica
spec:
  selector:
    app: supabase-postgres
    role: replica
  ports:
    - port: 5432
      targetPort: 5432
EOF

echo "Read replica created successfully!"
```

### 4.3 Application Horizontal Scaling

#### Scale Auth Service

```bash
# Scale Auth based on load
kubectl scale deployment/supabase-auth -n supabase --replicas=5

# Verify
kubectl get pods -l app=supabase-auth -n supabase -w

# Update HPA
kubectl patch hpa supabase-auth -n supabase -p '{
  "spec": {
    "minReplicas": 5,
    "maxReplicas": 15
  }
}'
```

#### Scale Realtime Service

```bash
# Realtime requires careful scaling due to WebSocket connections
# Scale up during low-traffic periods

# Check current connections
kubectl logs -l app=supabase-realtime -n supabase --tail=10 | grep "connections"

# Rolling scale up
kubectl scale deployment/supabase-realtime -n supabase --replicas=4

# Monitor connection redistribution
kubectl logs -l app=supabase-realtime -n supabase -f | grep "connected"
```

### 4.4 Storage Expansion

#### Expand PostgreSQL PVC

```bash
#!/bin/bash
# Expand PostgreSQL storage

NEW_SIZE="1000Gi"

echo "Expanding PostgreSQL storage to $NEW_SIZE"

# 1. Edit PVC
kubectl patch pvc data-supabase-postgres-0 -n supabase -p '{
  "spec": {
    "resources": {
      "requests": {
        "storage": "'$NEW_SIZE'"
      }
    }
  }
}'

# 2. Verify expansion
kubectl get pvc data-supabase-postgres-0 -n supabase

# 3. Resize filesystem inside pod
kubectl exec -it supabase-postgres-0 -n supabase -- resize2fs /dev/sdb

# 4. Verify new size
kubectl exec -it supabase-postgres-0 -n supabase -- df -h
```

### 4.5 Connection Pool Scaling

#### Increase max_connections

```bash
#!/bin/bash
# Increase PostgreSQL max_connections

NEW_MAX_CONNECTIONS=200

echo "Increasing max_connections to $NEW_MAX_CONNECTIONS"

# 1. Update ConfigMap
kubectl patch configmap supabase-postgres-config -n supabase -p '{
  "data": {
    "max_connections": "'$NEW_MAX_CONNECTIONS'",
    "shared_buffers": "8GB"
  }
}'

# 2. Rolling restart (downtime required for max_connections)
kubectl rollout restart statefulset/supabase-postgres -n supabase
kubectl rollout status statefulset/supabase-postgres -n supabase

# 3. Verify
kubectl exec -it svc/supabase-postgres -n supabase -- psql -U postgres -c "SHOW max_connections;"
```

---

## 5. Cost Implications

### 5.1 Current Monthly Costs (Estimated)

| Component | Current | Unit Cost | Monthly Cost |
|-----------|---------|-----------|--------------|
| **DOKS Cluster** | | | |
| General Nodes (3x) | 3 | $48/node | $144 |
| Database Nodes (2x) | 2 | $160/node | $320 |
| Monitoring Nodes (2x) | 2 | $24/node | $48 |
| Load Balancer | 1 | $12/LB | $12 |
| **Block Storage** | | | |
| PostgreSQL (500GB x2) | 1000 GB | $0.10/GB | $100 |
| Backups | 500 GB | $0.05/GB | $25 |
| **Object Storage** | | | |
| S3 Storage | 200 GB | $0.02/GB | $4 |
| S3 Requests | 10M | $0.004/1K | $40 |
| **Bandwidth** | | | |
| Data Transfer | 500 GB | $0.01/GB | $5 |
| **Monitoring** | | | |
| Datadog/Grafana Cloud | - | - | $100 |
| **Total Monthly** | | | **$798** |

### 5.2 Projected Costs by Milestone

| Timeframe | Infrastructure | Storage | Network | Monitoring | **Total** |
|-----------|---------------|---------|---------|------------|-----------|
| **Current** | $524 | $129 | $45 | $100 | **$798** |
| **6 Months** | $840 | $320 | $120 | $150 | **$1,430** |
| **12 Months** | $1,450 | $680 | $280 | $250 | **$2,660** |
| **24 Months** | $2,800 | $1,500 | $650 | $400 | **$5,350** |

### 5.3 Cost Optimization Strategies

| Strategy | Implementation | Savings |
|----------|---------------|---------|
| Reserved Instances | 1-year commit | 20-30% |
| Storage Tiering | Move old backups to cold | 40-50% |
| Connection Pooling | Optimize PgBouncer | 15-20% |
| Read Replicas | Offload read queries | 10-15% |
| CDN for Storage | Cache frequently accessed files | 10-20% |

### 5.4 Budget Alert Thresholds

```yaml
# Budget alerts
budget_alerts:
  warning:   $1000/month  # 125% of current
  critical:  $1500/month  # 190% of current
  emergency: $2000/month  # 250% of current
  
notification_channels:
  - email: finance@khanect.internal
  - slack: #platform-costs
  - pagerduty: low-priority
```

---

## 6. Capacity Monitoring

### 6.1 Key Capacity Metrics Dashboard

```json
{
  "dashboard": {
    "title": "Supabase Capacity Planning",
    "panels": [
      {
        "title": "Resource Utilization Trends",
        "targets": [
          {
            "expr": "avg(rate(container_cpu_usage_seconds_total{pod=~\"supabase-postgres.*\"}[5m]))",
            "legendFormat": "DB CPU %"
          },
          {
            "expr": "container_memory_usage_bytes{pod=~\"supabase-postgres.*\"} / container_spec_memory_limit_bytes",
            "legendFormat": "DB Memory %"
          },
          {
            "expr": "pg_database_size_bytes / (500 * 1024^3)",
            "legendFormat": "DB Storage %"
          }
        ]
      },
      {
        "title": "Growth Projection",
        "targets": [
          {
            "expr": "predict_linear(pg_database_size_bytes[30d], 2592000)",
            "legendFormat": "30-day Storage Projection"
          }
        ]
      },
      {
        "title": "Connection Growth",
        "targets": [
          {
            "expr": "pg_stat_activity_count",
            "legendFormat": "Active Connections"
          },
          {
            "expr": "pg_settings_max_connections",
            "legendFormat": "Max Connections"
          }
        ]
      }
    ]
  }
}
```

### 6.2 Weekly Capacity Review Checklist

- [ ] Review CPU utilization trends (target: <70%)
- [ ] Review memory utilization trends (target: <80%)
- [ ] Review storage growth rate (track vs projection)
- [ ] Review connection pool utilization (target: <70%)
- [ ] Check replication lag on all replicas
- [ ] Review API latency trends (target: P95 <200ms)
- [ ] Check error rates (target: <0.1%)
- [ ] Update capacity forecast spreadsheet
- [ ] Review upcoming scaling triggers

### 6.3 Monthly Capacity Report Template

```markdown
## Capacity Report - [Month Year]

### Executive Summary
- Current status: [Green/Yellow/Orange/Red]
- Actions taken: [List]
- Planned actions: [List]

### Resource Utilization
| Resource | Current | Capacity | % Used | Trend |
|----------|---------|----------|--------|-------|
| CPU | X cores | Y cores | Z% | ↑/↓/→ |
| Memory | X GB | Y GB | Z% | ↑/↓/→ |
| Storage | X GB | Y GB | Z% | ↑/↓/→ |
| Connections | X | Y | Z% | ↑/↓/→ |

### Growth vs Projection
| Metric | Projected | Actual | Variance |
|--------|-----------|--------|----------|
| Storage Growth | X GB | Y GB | Z% |
| Traffic Growth | X req/min | Y req/min | Z% |

### Recommendations
1. [Recommendation 1 with timeline]
2. [Recommendation 2 with timeline]

### Budget Impact
- Current monthly: $X
- Projected next month: $Y
- Variance: Z%
```

---

## Document Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-02-27 | SRE Team | Initial capacity planning guide |

---

**Next Review Date:** 2026-03-27  
**Document Owner:** SRE Team  
**Approved By:** [Platform Lead]
