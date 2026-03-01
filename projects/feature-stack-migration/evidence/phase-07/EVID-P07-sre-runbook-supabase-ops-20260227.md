# Supabase Operations Runbook

**Project:** Khanect Omni Health - Hospital Management SaaS  
**Phase:** 07 - Self-Hosted Supabase Platform Build  
**Platform:** Supabase on BLR1 DOKS  
**Document:** EVID-P07-sre-runbook-supabase-ops-20260227.md  
**Version:** 1.0  
**Last Updated:** 2026-02-27  

---

## Table of Contents

1. [Service Overview and Architecture](#1-service-overview-and-architecture)
2. [Common Operations](#2-common-operations)
3. [Troubleshooting](#3-troubleshooting)
4. [Escalation Matrix](#4-escalation-matrix)
5. [Emergency Procedures](#5-emergency-procedures)
6. [Compliance and Audit](#6-compliance-and-audit)

---

## 1. Service Overview and Architecture

### 1.1 Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              BLR1 DOKS Cluster                              │
│                                                                             │
│  ┌──────────────┐                                                          │
│  │   Ingress    │  SSL/TLS termination, rate limiting                      │
│  │  Controller  │                                                          │
│  └──────┬───────┘                                                          │
│         │                                                                   │
│  ┌──────▼───────┐  ┌─────────────────────────────────────────────────────┐ │
│  │     Kong     │  │           Supabase Namespace                          │ │
│  │   Gateway    │──│  ┌──────────┐  ┌──────────┐  ┌──────────┐           │ │
│  │   (8000)     │  │  │   Auth   │  │ Realtime │  │  Storage │           │ │
│  └──────────────┘  │  │  (9999)  │  │  (4000)  │  │  (5000)  │           │ │
│                    │  └────┬─────┘  └────┬─────┘  └────┬─────┘           │ │
│                    │       │             │             │                  │ │
│                    │  ┌────┴─────────────┴─────────────┴─────┐            │ │
│                    │  │           PgBouncer (6543)            │            │ │
│                    │  │      Connection Pool (100 pool)       │            │ │
│                    │  └───────────────┬───────────────────────┘            │ │
│                    │                  │                                    │ │
│                    │  ┌───────────────▼───────────────────────┐            │ │
│                    │  │      PostgreSQL 15 (5432)             │            │ │
│                    │  │   ┌─────────────────────────────┐     │            │ │
│                    │  │   │  Databases:                 │     │            │ │
│                    │  │   │  - supabase (main)          │     │            │ │
│                    │  │   │  - postgres (admin)         │     │            │ │
│                    │  │   └─────────────────────────────┘     │            │ │
│                    │  └───────────────────────────────────────┘            │ │
│                    └───────────────────────────────────────────────────────┘ │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │                        Monitoring Stack                               │  │
│  │  Prometheus │ Grafana │ Alertmanager │ Kuberhealthy │ postgres_exporter│ │
│  └──────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 1.2 Service Inventory

| Service | Port | Protocol | Purpose | Pod Label |
|---------|------|----------|---------|-----------|
| PostgreSQL | 5432 | TCP | Primary database | `app=supabase-postgres` |
| PgBouncer | 6543 | TCP | Connection pooler | `app=supabase-pgbouncer` |
| Auth (GoTrue) | 9999 | HTTP | Authentication service | `app=supabase-auth` |
| Realtime | 4000 | HTTP/WebSocket | Real-time subscriptions | `app=supabase-realtime` |
| Storage | 5000 | HTTP | File/object storage | `app=supabase-storage` |
| Kong | 8000/8001 | HTTP | API Gateway | `app=supabase-kong` |
| Kong Admin | 8001 | HTTP | Admin API | `app=supabase-kong` |

### 1.3 Critical Dependencies

| Service | Depends On | Impact if Down |
|---------|------------|----------------|
| Auth | PostgreSQL | Users cannot authenticate |
| Realtime | PostgreSQL | Live updates fail |
| Storage | PostgreSQL, S3 | File uploads/downloads fail |
| Kong | All services | Entire API unavailable |
| PgBouncer | PostgreSQL | All DB connections fail |

---

## 2. Common Operations

### 2.1 Restart a Service

#### Restart PostgreSQL (Use with extreme caution!)

```bash
# 1. Check current connections
kubectl exec -it svc/supabase-postgres -n supabase -- psql -U postgres -c "
    SELECT count(*), state 
    FROM pg_stat_activity 
    GROUP BY state;
"

# 2. Notify team (critical service)
# Post in #incidents channel: "Restarting Postgres for maintenance"

# 3. Rolling restart (if using StatefulSet with replicas)
kubectl rollout restart statefulset/supabase-postgres -n supabase

# 4. Wait for ready
kubectl rollout status statefulset/supabase-postgres -n supabase --timeout=300s

# 5. Verify health
kubectl exec -it svc/supabase-postgres -n supabase -- psql -U postgres -c "SELECT version();"
```

**⚠️ WARNING:** PostgreSQL restart causes brief downtime. Schedule during maintenance window.

#### Restart Auth Service

```bash
# Rolling restart (zero downtime with multiple replicas)
kubectl rollout restart deployment/supabase-auth -n supabase

# Wait for completion
kubectl rollout status deployment/supabase-auth -n supabase --timeout=120s

# Verify
kubectl get pods -l app=supabase-auth -n supabase
```

#### Restart Realtime Service

```bash
# Rolling restart
kubectl rollout restart deployment/supabase-realtime -n supabase

# Monitor WebSocket connections during restart
kubectl logs -l app=supabase-realtime -n supabase -f | grep -i "connection"
```

### 2.2 Scale Postgres Connections

#### Current Connection Settings

```bash
# Check current max_connections
kubectl exec -it svc/supabase-postgres -n supabase -- psql -U postgres -c "SHOW max_connections;"

# Check current connections by state
kubectl exec -it svc/supabase-postgres -n supabase -- psql -U postgres -c "
    SELECT state, count(*)
    FROM pg_stat_activity
    GROUP BY state
    ORDER BY count(*) DESC;
"
```

#### Increase max_connections (Requires restart)

```bash
# 1. Edit ConfigMap
kubectl edit configmap supabase-postgres-config -n supabase

# 2. Modify or add:
#   max_connections = "200"  # Increase from default 100

# 3. Rolling restart
kubectl rollout restart statefulset/supabase-postgres -n supabase
```

#### Scale PgBouncer Pool Size

```bash
# 1. Check current pool configuration
kubectl get configmap supabase-pgbouncer-config -n supabase -o yaml

# 2. Edit pool configuration
kubectl edit configmap supabase-pgbouncer-config -n supabase

# 3. Update pool settings:
#   default_pool_size = 20
#   max_client_conn = 10000
#   reserve_pool_size = 5

# 4. Rolling restart
kubectl rollout restart deployment/supabase-pgbouncer -n supabase
```

### 2.3 Clear Connection Pool

#### Identify and Terminate Idle Connections

```bash
# View all connections
kubectl exec -it svc/supabase-postgres -n supabase -- psql -U postgres -c "
    SELECT pid, usename, application_name, client_addr, state, state_change
    FROM pg_stat_activity
    WHERE datname = 'supabase'
    ORDER BY state_change;
"

# Terminate idle connections older than 1 hour
kubectl exec -it svc/supabase-postgres -n supabase -- psql -U postgres -c "
    SELECT pg_terminate_backend(pid)
    FROM pg_stat_activity
    WHERE state = 'idle'
      AND state_change < NOW() - INTERVAL '1 hour'
      AND pid <> pg_backend_pid();
"

# Terminate specific connection by PID
kubectl exec -it svc/supabase-postgres -n supabase -- psql -U postgres -c "
    SELECT pg_terminate_backend(12345);
"
```

#### Emergency: Restart PgBouncer (Clears all pooled connections)

```bash
# This drops all pooled connections - clients will reconnect
kubectl rollout restart deployment/supabase-pgbouncer -n supabase
```

### 2.4 Manual Failover (Primary-Replica Setup)

#### Current Replication Status

```bash
# Check replication status
kubectl exec -it svc/supabase-postgres -n supabase -- psql -U postgres -c "
    SELECT 
        client_addr,
        state,
        sent_lsn,
        write_lsn,
        flush_lsn,
        replay_lsn,
        write_lag,
        flush_lag,
        replay_lag
    FROM pg_stat_replication;
"
```

#### Promote Replica to Primary (Disaster Recovery)

```bash
# 1. Verify replica is caught up
kubectl exec -it svc/supabase-postgres-replica-0 -n supabase -- psql -U postgres -c "
    SELECT pg_is_in_recovery();
"  # Should return 't' (true)

# 2. Stop writes to primary (if accessible)
# 3. Promote replica
kubectl exec -it svc/supabase-postgres-replica-0 -n supabase -- psql -U postgres -c "
    SELECT pg_promote();
"

# 4. Verify promotion
kubectl exec -it svc/supabase-postgres-replica-0 -n supabase -- psql -U postgres -c "
    SELECT pg_is_in_recovery();
"  # Should return 'f' (false)

# 5. Update service endpoints
# 6. Update application connection strings
```

---

## 3. Troubleshooting

### 3.1 Connection Pool Exhaustion

#### Symptoms
- Application errors: "too many connections"
- PgBouncer logs show "max client connections reached"
- High latency on database queries

#### Diagnosis

```bash
# Check connection counts
kubectl exec -it svc/supabase-postgres -n supabase -- psql -U postgres -c "
    SELECT count(*), state, wait_event_type
    FROM pg_stat_activity
    GROUP BY state, wait_event_type
    ORDER BY count(*) DESC;
"

# Check PgBouncer pool status
kubectl exec -it svc/supabase-pgbouncer -n supabase -- psql -U pgbouncer -p 6543 pgbouncer -c "
    SHOW POOLS;
"
```

#### Resolution

1. **Immediate relief:**
   ```bash
   # Terminate idle connections
   kubectl exec -it svc/supabase-postgres -n supabase -- psql -U postgres -c "
       SELECT pg_terminate_backend(pid)
       FROM pg_stat_activity
       WHERE state = 'idle in transaction'
         AND state_change < NOW() - INTERVAL '5 minutes';
   "
   ```

2. **Scale PgBouncer:**
   ```bash
   kubectl scale deployment/supabase-pgbouncer -n supabase --replicas=3
   ```

3. **Long-term fix:** Review connection pooling in application code

### 3.2 Slow Query Diagnosis

#### Identify Slow Queries

```bash
# Top 10 slowest queries by total time
kubectl exec -it svc/supabase-postgres -n supabase -- psql -U postgres -c "
    SELECT 
        substring(query, 1, 100) as query_preview,
        calls,
        round(total_exec_time::numeric, 2) as total_time_ms,
        round(mean_exec_time::numeric, 2) as mean_time_ms,
        round(stddev_exec_time::numeric, 2) as stddev_ms,
        rows
    FROM pg_stat_statements
    ORDER BY total_exec_time DESC
    LIMIT 10;
"
```

#### Analyze Specific Query

```bash
# Get query execution plan
kubectl exec -it svc/supabase-postgres -n supabase -- psql -U postgres -c "
    EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)
    SELECT * FROM appointments 
    WHERE scheduled_at > NOW() - INTERVAL '30 days'
    ORDER BY scheduled_at DESC;
"
```

#### Kill Long-Running Query

```bash
# Find and terminate query by PID
kubectl exec -it svc/supabase-postgres -n supabase -- psql -U postgres -c "
    SELECT pg_terminate_backend(pid)
    FROM pg_stat_activity
    WHERE pid = 12345;
"
```

### 3.3 Auth Token Issues

#### Symptoms
- Users can't log in
- "Invalid JWT" errors
- Token validation failures in logs

#### Diagnosis

```bash
# Check Auth service health
kubectl exec -it deploy/supabase-auth -n supabase -- wget -qO- http://localhost:9999/health

# Check Auth logs
kubectl logs -l app=supabase-auth -n supabase --tail=100 | grep -i error

# Verify JWT secret configuration
kubectl get secret supabase-auth-jwt -n supabase -o jsonpath='{.data.JWT_SECRET}' | base64 -d
```

#### Resolution

1. **Check JWT expiry:**
   ```bash
   # Decode and inspect JWT (requires jwt-cli)
   echo "<jwt_token>" | jwt decode -
   ```

2. **Restart Auth service if JWT secret was rotated:**
   ```bash
   kubectl rollout restart deployment/supabase-auth -n supabase
   ```

3. **Clear Auth cache:**
   ```bash
   kubectl exec -it deploy/supabase-auth -n supabase -- rm -rf /tmp/auth-cache/*
   ```

### 3.4 Realtime Subscription Failures

#### Symptoms
- Live updates not working
- WebSocket connection errors
- "Subscription failed" in client logs

#### Diagnosis

```bash
# Check Realtime service health
kubectl exec -it deploy/supabase-realtime -n supabase -- wget -qO- http://localhost:4000/health

# Check Realtime logs
kubectl logs -l app=supabase-realtime -n supabase --tail=200 | grep -i "error\|subscription\|connection"

# Check database replication slot for Realtime
kubectl exec -it svc/supabase-postgres -n supabase -- psql -U postgres -c "
    SELECT slot_name, plugin, slot_type, active, restart_lsn
    FROM pg_replication_slots
    WHERE slot_name LIKE 'realtime%';
"
```

#### Resolution

1. **Restart Realtime service:**
   ```bash
   kubectl rollout restart deployment/supabase-realtime -n supabase
   ```

2. **Recreate replication slot if corrupted:**
   ```bash
   # Drop existing slot
   kubectl exec -it svc/supabase-postgres -n supabase -- psql -U postgres -c "
       SELECT pg_drop_replication_slot('realtime');
   "
   
   # Restart Realtime to recreate
   kubectl rollout restart deployment/supabase-realtime -n supabase
   ```

3. **Check RLS policies:**
   ```bash
   kubectl exec -it svc/supabase-postgres -n supabase -- psql -U postgres -d supabase -c "
       SELECT schemaname, tablename, policyname, permissive, roles, cmd
       FROM pg_policies
       WHERE tablename IN ('appointments', 'patients', 'tasks');
   "
   ```

### 3.5 Storage Upload Failures

#### Symptoms
- File uploads timeout or fail
- "Storage service unavailable" errors
- S3 connectivity issues

#### Diagnosis

```bash
# Check Storage service health
kubectl exec -it deploy/supabase-storage -n supabase -- wget -qO- http://localhost:5000/health

# Check Storage service status
kubectl exec -it deploy/supabase-storage -n supabase -- wget -qO- http://localhost:5000/status

# Check Storage logs
kubectl logs -l app=supabase-storage -n supabase --tail=100 | grep -i "error\|upload\|s3"

# Test S3 connectivity
kubectl exec -it deploy/supabase-storage -n supabase -- sh -c "
    nc -zv \$S3_HOST 443
"
```

#### Resolution

1. **Restart Storage service:**
   ```bash
   kubectl rollout restart deployment/supabase-storage -n supabase
   ```

2. **Verify S3 credentials:**
   ```bash
   kubectl get secret supabase-storage-s3 -n supabase -o yaml
   ```

3. **Check bucket permissions:**
   ```bash
   # Exec into storage pod
   kubectl exec -it deploy/supabase-storage -n supabase -- sh
   
   # Test S3 operations
   aws s3 ls s3://khanect-storage --endpoint-url=https://$S3_HOST
   ```

4. **Check storage quota:**
   ```bash
   kubectl exec -it svc/supabase-postgres -n supabase -- psql -U postgres -d supabase -c "
       SELECT name, owner, file_size_limit, allowed_mime_types
       FROM storage.buckets;
   "
   ```

---

## 4. Escalation Matrix

### 4.1 Severity Levels

| Level | Description | Response Time | Examples |
|-------|-------------|---------------|----------|
| SEV1 | Critical - Service down | 15 minutes | Postgres down, all auth failing |
| SEV2 | High - Major degradation | 30 minutes | Slow queries, some features broken |
| SEV3 | Medium - Minor issues | 2 hours | Single replica down, warnings |
| SEV4 | Low - Questions, requests | 24 hours | Documentation, feature requests |

### 4.2 Escalation Path

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         Escalation Flow                                  │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐          │
│  │  On-Call │───▶│  SRE     │───▶│  Platform│───▶│  CTO     │          │
│  │  Engineer│    │  Lead    │    │  Lead    │    │          │          │
│  └──────────┘    └──────────┘    └──────────┘    └──────────┘          │
│       │               │               │               │                 │
│       ▼               ▼               ▼               ▼                 │
│   15 min            30 min          1 hour          2 hours            │
│   (SEV1)            (SEV1/2)        (SEV1/2)        (SEV1)             │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### 4.3 Contact Information

| Role | Name | Slack | Phone | Email |
|------|------|-------|-------|-------|
| On-Call SRE | Rotating | #sre-oncall | +91-XXXX-SRE-ONCALL | sre-oncall@khanect.internal |
| SRE Lead | [Name] | @sre-lead | +91-XXXXXXXXXX | sre-lead@khanect.internal |
| Platform Lead | [Name] | @platform-lead | +91-XXXXXXXXXX | platform@khanect.internal |
| CTO | [Name] | @cto | +91-XXXXXXXXXX | cto@khanect.internal |
| Security Lead | [Name] | @security | +91-XXXXXXXXXX | security@khanect.internal |

### 4.4 External Vendor Contacts

| Vendor | Support Channel | Escalation |
|--------|-----------------|------------|
| DigitalOcean | support@digitalocean.com | Premium Support Portal |
| Supabase Enterprise | enterprise@supabase.com | Account Manager |
| Sentry | support@sentry.io | Business Plan Support |

---

## 5. Emergency Procedures

### 5.1 Complete Platform Outage

```bash
#!/bin/bash
# Emergency platform recovery checklist

echo "=== EMERGENCY PLATFORM RECOVERY ==="
echo "$(date): Starting recovery procedure"

# 1. Check cluster status
echo "[1/10] Checking cluster status..."
kubectl get nodes
kubectl get pods -n supabase

# 2. Check storage
echo "[2/10] Checking persistent volumes..."
kubectl get pv,pvc -n supabase

# 3. Restart Kong (entry point)
echo "[3/10] Restarting Kong Gateway..."
kubectl rollout restart deployment/supabase-kong -n supabase
kubectl rollout status deployment/supabase-kong -n supabase

# 4. Check Postgres
echo "[4/10] Checking PostgreSQL..."
kubectl get pods -l app=supabase-postgres -n supabase

# 5. If Postgres is down, check logs
echo "[5/10] Checking Postgres logs..."
kubectl logs -l app=supabase-postgres -n supabase --tail=50

# 6. Restart dependent services
echo "[6/10] Restarting dependent services..."
kubectl rollout restart deployment/supabase-auth -n supabase
kubectl rollout restart deployment/supabase-realtime -n supabase
kubectl rollout restart deployment/supabase-storage -n supabase

# 7. Wait for all services
echo "[7/10] Waiting for services..."
kubectl rollout status deployment/supabase-auth -n supabase
kubectl rollout status deployment/supabase-realtime -n supabase
kubectl rollout status deployment/supabase-storage -n supabase

# 8. Test connectivity
echo "[8/10] Testing connectivity..."
kubectl exec -it deploy/supabase-health-checker -n supabase -- /health-checks/combined-health.sh

# 9. Verify external access
echo "[9/10] Verifying external access..."
curl -sf https://api.khanect.health/health || echo "External health check failed"

echo "[10/10] Recovery procedure complete"
echo "$(date): Recovery status - Verify all services manually"
```

### 5.2 Data Loss Recovery

```bash
# 1. Identify last good backup
LATEST_BACKUP=$(ls -t /backups/postgres/ | head -1)
echo "Latest backup: $LATEST_BACKUP"

# 2. Stop writes
echo "Stopping all writes..."
kubectl scale deployment/supabase-auth -n supabase --replicas=0
kubectl scale deployment/supabase-realtime -n supabase --replicas=0
kubectl scale deployment/supabase-storage -n supabase --replicas=0

# 3. Restore from backup
# (Follow restore procedure from backup runbook)

# 4. Resume services
echo "Resuming services..."
kubectl scale deployment/supabase-auth -n supabase --replicas=3
kubectl scale deployment/supabase-realtime -n supabase --replicas=3
kubectl scale deployment/supabase-storage -n supabase --replicas=3
```

---

## 6. Compliance and Audit

### 6.1 Required Audit Logs

| Action | Retention | Location |
|--------|-----------|----------|
| Database queries | 6 years | `audit_logs` table |
| Authentication events | 6 years | `auth.audit_log_entries` |
| Connection events | 6 years | PostgreSQL logs |
| Schema changes | 6 years | `pgAudit` logs |
| Backup/restore | 6 years | Cloud storage + local |

### 6.2 Log Retention Verification

```bash
# Check audit log table size
kubectl exec -it svc/supabase-postgres -n supabase -- psql -U postgres -d supabase -c "
    SELECT 
        schemaname,
        relname,
        pg_size_pretty(pg_total_relation_size(relid)) as size
    FROM pg_stat_user_tables
    WHERE relname LIKE '%audit%'
    ORDER BY pg_total_relation_size(relid) DESC;
"
```

### 6.3 Compliance Checklist

- [ ] All database connections use SSL
- [ ] RLS policies enforced on all PHI tables
- [ ] Audit logging enabled
- [ ] Encryption at rest enabled
- [ ] Backup encryption enabled
- [ ] Access logs retained for 6 years
- [ ] Regular penetration testing scheduled

---

## Document Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-02-27 | SRE Team | Initial version for Phase 07 |

---

**Next Review Date:** 2026-03-27  
**Document Owner:** SRE Team  
**Approval:** [Platform Lead Signature Required]
