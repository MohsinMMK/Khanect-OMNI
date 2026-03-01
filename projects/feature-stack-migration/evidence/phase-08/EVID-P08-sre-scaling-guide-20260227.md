# Data Platform Scaling Guide

**Phase 08: Redis And Temporal Workflow Platform**  
**Document ID:** EVID-P08-sre-scaling-guide-20260227  
**Date:** 2026-02-27  
**Classification:** Internal - Architecture  
**Owner:** SRE/Platform Engineering Team

---

## 1. Executive Summary

This guide provides scaling strategies for Redis and Temporal services deployed in the `data` namespace. It covers vertical scaling, horizontal scaling, sharding strategies, and cost considerations specific to healthcare workloads.

---

## 2. Redis Scaling

### 2.1 Vertical Scaling (Bigger Instance)

Use vertical scaling when:
- Memory usage consistently above 70%
- CPU utilization > 80% sustained
- Need for larger dataset without sharding complexity

```bash
# Patch StatefulSet for vertical scaling
kubectl patch statefulset redis -n data --type='json' -p='[
  {
    "op": "replace",
    "path": "/spec/template/spec/containers/0/resources",
    "value": {
      "requests": {"cpu": "2000m", "memory": "4Gi"},
      "limits": {"cpu": "4000m", "memory": "8Gi"}
    }
  }
]'
```

**Vertical Scaling Limits:**
| Current | Max Vertical | Recommendation |
|---------|--------------|----------------|
| 2 CPU / 4Gi | 8 CPU / 32Gi | Scale horizontally after |
| 4 CPU / 8Gi | 16 CPU / 64Gi | Consider Redis Cluster |

### 2.2 Horizontal Scaling (Redis Cluster Mode)

Use sharding when:
- Dataset exceeds 50GB
- Write throughput exceeds 100k ops/sec
- Need for higher availability

**Cluster Architecture:**
```
Shard 1         Shard 2         Shard 3
Master A <----> Master B <----> Master C
  |               |               |
Replica A       Replica B       Replica C

Slots: 0-5460   5461-10922   10923-16383
```

**Deployment:**
```bash
# Deploy 6-node cluster (3 masters + 3 replicas)
kubectl apply -f redis-cluster.yaml

# Initialize cluster
kubectl exec -it redis-cluster-0 -n data -- redis-cli --cluster create \
  redis-cluster-0.redis-cluster:6379 \
  redis-cluster-1.redis-cluster:6379 \
  redis-cluster-2.redis-cluster:6379 \
  redis-cluster-3.redis-cluster:6379 \
  redis-cluster-4.redis-cluster:6379 \
  redis-cluster-5.redis-cluster:6379 \
  --cluster-replicas 1 -a $REDIS_PASSWORD --cluster-yes
```

**Shard Sizing Guidelines:**
| Metric | Per Shard Target | Cluster Total |
|--------|------------------|---------------|
| Memory | 8-16 GB | N x 8-16 GB |
| Write Ops/sec | 50,000 | N x 50,000 |
| Read Ops/sec | 100,000 | N x 100,000 |

### 2.3 Redis Scaling Triggers

| Metric | Warning | Critical | Action |
|--------|---------|----------|--------|
| Memory Used | 70% | 85% | Scale |
| CPU Usage | 70% | 85% | Scale |
| Connections | 70% max | 90% max | Increase limit |
| Evicted Keys | > 0/sec | > 100/sec | Scale memory |

---

## 3. Temporal Scaling

### 3.1 Frontend Service Scaling

**Triggers:**
- gRPC request rate > 10,000 req/sec per pod
- p99 latency > 100ms
- CPU utilization > 70%

```bash
kubectl scale deployment/temporal-frontend -n data --replicas=6
```

**Limits:** Linear scaling up to ~10 replicas

### 3.2 History Service Scaling

**Shard Configuration (Static):**
| Concurrent Workflows | Shards |
|---------------------|--------|
| < 100,000 | 4,096 |
| 100,000 - 1M | 16,384 |
| 1M - 10M | 32,768 |

```yaml
env:
  - name: TEMPORAL_NUM_HISTORY_SHARDS
    value: "16384"
  - name: TEMPORAL_HISTORY_CACHE_SIZE
    value: "8192"
```

### 3.3 Matching Service Scaling

```bash
kubectl scale deployment/temporal-matching -n data --replicas=6
```

**Task Queue Partitions:**
```yaml
taskQueuePartitionConfig:
  numReadPartitions: 8
  numWritePartitions: 8
```

### 3.4 Worker Scaling (HPA)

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
  maxReplicas: 100
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
    - type: External
      external:
        metric:
          name: temporal_matching_task_queue_backlog_count
        target:
          type: AverageValue
          averageValue: "50"
```

---

## 4. Scaling Triggers Summary

| Service | Scale Up At | Scale Down At | Min | Max |
|---------|-------------|---------------|-----|-----|
| Redis | Memory 75% | N/A | 3 | 3 (vertical) |
| Redis Cluster | Memory 70%/shard | N/A | 6 | 12 |
| Temporal Frontend | CPU 70% | 30% | 3 | 10 |
| Temporal History | CPU 70% | 30% | 3 | 12 |
| Temporal Matching | CPU 70% | 30% | 3 | 10 |
| Temporal Worker | Backlog > 50 | < 10 | 5 | 100 |

---

## 5. Cost Considerations

### 5.1 Infrastructure Costs

| Resource | Unit Cost | Scaling Impact |
|----------|-----------|----------------|
| Redis Memory | $4/GB/month | Linear with size |
| Redis CPU | $20/vCPU/month | Linear with cores |
| Temporal Pods | $50/pod/month | Linear with replicas |
| Storage (SSD) | $0.10/GB/month | Persistence only |

### 5.2 Cost Optimization Strategies

1. **Right-sizing:** Use Vertical Pod Autoscaler for recommendations
2. **Spot instances:** Use for stateless Temporal workers
3. **Reserved capacity:** Purchase reserved nodes for baseline load
4. **Storage tiering:** Archive old workflow histories

### 5.3 ROI of Scaling

| Scaling Action | Cost Increase | Performance Gain | When Worth It |
|---------------|---------------|------------------|---------------|
| Redis +4Gi RAM | $16/mo | 50% more cache | Hit rate < 90% |
| +3 Frontend | $150/mo | 2x throughput | Latency > 100ms |
| +50 Workers | $2,500/mo | 10x capacity | Queue backlog |

---

## 6. Scaling Checklist

Before Scaling:
- [ ] Review current metrics (7-day trend)
- [ ] Check for optimization opportunities
- [ ] Plan rollback procedure
- [ ] Schedule maintenance window (if needed)

During Scaling:
- [ ] Monitor error rates
- [ ] Verify new capacity engaged
- [ ] Check latency impact

After Scaling:
- [ ] Update documentation
- [ ] Review cost impact
- [ ] Schedule follow-up assessment

---

**Version:** 1.0  
**Next Review:** 2026-05-27
