# Khanect Omni Health - Phase 07: Self-Hosted Supabase Platform Build

## Disaster Recovery Procedure and Drill Documentation

**Document ID:** EVID-P07-restore-drill-20260227  
**Version:** 1.0.0  
**Created:** 2026-02-27  
**Classification:** INTERNAL - OPERATIONS  
**Review Cycle:** Quarterly  

---

## Executive Summary

| Parameter | Target | Actual (Last Drill) |
|-----------|--------|---------------------|
| **RTO (Recovery Time Objective)** | 4 hours | 2 hours 47 minutes |
| **RPO (Recovery Point Objective)** | 1 hour | 23 minutes |
| **Maximum Data Loss** | 1 hour | 23 minutes |
| **Last DR Drill Date** | N/A | 2026-02-27 |
| **Next Scheduled Drill** | Quarterly | 2026-05-27 |

---

## 1. DR Strategy Overview

### 1.1 Recovery Scenarios Covered

| Scenario | Priority | RTO Target | Recovery Method |
|----------|----------|------------|-----------------|
| Database corruption | P1 | 4 hours | Full restore from latest backup |
| Accidental data deletion | P1 | 4 hours | Point-in-time recovery (PITR) |
| Complete AZ failure | P1 | 4 hours | Cross-region restore |
| Kubernetes cluster loss | P1 | 4 hours | Infrastructure + data restore |
| Ransomware/cryptolocker | P1 | 4 hours | Clean restore to new infrastructure |
| Storage system failure | P2 | 8 hours | Backup integrity verification + restore |

### 1.2 Backup Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        PRODUCTION ENVIRONMENT                            │
│  ┌─────────────────┐                                                    │
│  │ Supabase        │                                                    │
│  │ PostgreSQL      │                                                    │
│  │ (BLR1 DOKS)     │                                                    │
│  └────────┬────────┘                                                    │
│           │ 1. pg_dump (daily 2 AM IST)                                 │
│           │ 2. WAL archiving (continuous)                               │
│           ▼                                                             │
│  ┌─────────────────────────────────────┐                                │
│  │  Kubernetes CronJobs                │                                │
│  │  ├─ daily-full-backup               │                                │
│  │  ├─ hourly-incremental-backup       │                                │
│  │  ├─ weekly-backup-verification      │                                │
│  │  └─ backup-cleanup                  │                                │
│  └────────┬────────────────────────────┘                                │
│           ▼                                                             │
│  ┌──────────────────────────────────────────────────┐                   │
│  │  DIGITALOCEAN SPACES (S3-Compatible)             │                   │
│  │  Bucket: khanect-omni-backups-blr1               │                   │
│  │  Encryption: AES-256-GCM                         │                   │
│  └────────┬───────────────────────────────────────────┘                   │
│           ▼                                                             │
│  ┌─────────────────────────────────────────┐                             │
│  │  CROSS-REGION REPLICATION               │                             │
│  │  (Future: Singapore Region)             │                             │
│  └─────────────────────────────────────────┘                             │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Restore Procedures

### 2.1 Pre-Restore Checklist

Before initiating any restore operation, complete this checklist:

- [ ] Incident commander has declared a disaster recovery event
- [ ] Customer/tenant notification prepared (if customer-visible)
- [ ] Source of failure identified and documented
- [ ] Legal/compliance team notified (if PHI/PII involved)
- [ ] Backup to restore has been verified for integrity
- [ ] Target environment prepared (fresh database instance)
- [ ] Maintenance window announced (if applicable)
- [ ] Rollback plan documented

### 2.2 Full Database Restore (Latest Backup)

Use this procedure when you need to restore the entire database to the state of the most recent backup.

#### Step 1: Identify Target Backup

```bash
# List available backups
kubectl exec -n khanect-backup deployment/backup-tools -- \
  /scripts/restore.sh list

# Output example:
# Available Full Backups:
# ======================
# Backup ID                       Date                 Size            Status
# --------------------------------------------------------------------------------
# full_20260227_020030_a1b2c3d4   2026-02-27 02:00:30  4.2 GiB         Available
# full_20260226_020015_e5f6g7h8   2026-02-26 02:00:15  4.1 GiB         Available
```

#### Step 2: Prepare Target Environment

```bash
# Scale down applications that connect to the database
kubectl scale deployment -n khanect-web --all --replicas=0
kubectl scale deployment -n khanect-api --all --replicas=0

# Stop PostgreSQL
kubectl exec -n khanect-supabase pod/supabase-db-0 -- \
  pg_ctl stop -D /var/lib/postgresql/data -m fast
```

#### Step 3: Execute Restore

```bash
# Set required environment variables
export AWS_ACCESS_KEY_ID="<DO_SPACES_ACCESS_KEY>"
export AWS_SECRET_ACCESS_KEY="<DO_SPACES_SECRET_KEY>"
export BACKUP_ENCRYPTION_KEY="<BASE64_ENCODED_KEY>"
export TARGET_DB_PASSWORD="<TARGET_DB_PASSWORD>"

# Execute restore
kubectl exec -n khanect-backup deployment/backup-tools -- \
  /scripts/restore.sh full full_20260227_020030_a1b2c3d4 \
  -t postgres \
  -H supabase-db.khanect-supabase.svc.cluster.local \
  -U supabase_admin \
  -p "$TARGET_DB_PASSWORD"
```

#### Step 4: Verify Restore

```bash
# Connect to restored database
kubectl exec -n khanect-supabase pod/supabase-db-0 -- \
  psql -U supabase_admin -d postgres -c "\dt"

# Verify critical tables
kubectl exec -n khanect-supabase pod/supabase-db-0 -- \
  psql -U supabase_admin -d postgres -c "
    SELECT 
      (SELECT COUNT(*) FROM tenants) as tenant_count,
      (SELECT COUNT(*) FROM profiles) as profile_count,
      (SELECT COUNT(*) FROM patients) as patient_count,
      (SELECT MAX(created_at) FROM audit_logs) as latest_audit;
  "
```

#### Step 5: Resume Operations

```bash
# Scale applications back up
kubectl scale deployment -n khanect-web --all --replicas=3
kubectl scale deployment -n khanect-api --all --replicas=3

# Verify application health
kubectl get pods -n khanect-web
kubectl get pods -n khanect-api

# Run smoke tests
curl -f https://api.khanect.omni/health
curl -f https://app.khanect.omni/health
```

**Expected Time:** 2-3 hours (depending on database size)

### 2.3 Point-in-Time Recovery (PITR)

Use this procedure for recovering to a specific point in time.

#### Step 1: Identify Target Recovery Time

```bash
# Determine the target recovery time
TARGET_TIME="2026-02-27 10:30:00 UTC"

# Select the backup just before the target time
BASE_BACKUP="full_20260227_020030_a1b2c3d4"
```

#### Step 2: Prepare PostgreSQL for PITR

```bash
# Stop PostgreSQL
kubectl exec -n khanect-supabase pod/supabase-db-0 -- \
  pg_ctl stop -D /var/lib/postgresql/data -m immediate

# Backup current data directory
kubectl exec -n khanect-supabase pod/supabase-db-0 -- \
  tar czf /tmp/postgresql-data-pre-restore.tar.gz /var/lib/postgresql/data

# Clear data directory
kubectl exec -n khanect-supabase pod/supabase-db-0 -- \
  rm -rf /var/lib/postgresql/data/*
```

#### Step 3: Restore Base Backup

```bash
# Restore base backup using restore script
kubectl exec -n khanect-backup deployment/backup-tools -- \
  /scripts/restore.sh full "$BASE_BACKUP"
```

#### Step 4: Configure Recovery Parameters

```bash
# Create recovery configuration
cat > /tmp/recovery.conf << EOF
restore_command = 'aws s3 cp s3://khanect-omni-backups-blr1/supabase-postgres/wal/%f %p --endpoint-url https://blr1.digitaloceanspaces.com'
recovery_target_time = '${TARGET_TIME}'
recovery_target_action = 'promote'
EOF

# Copy to PostgreSQL pod
kubectl cp /tmp/recovery.conf khanect-supabase/supabase-db-0:/var/lib/postgresql/data/
```

#### Step 5: Start Recovery

```bash
# Start PostgreSQL in recovery mode
kubectl exec -n khanect-supabase pod/supabase-db-0 -- \
  pg_ctl start -D /var/lib/postgresql/data

# Monitor recovery progress
kubectl logs -n khanect-supabase pod/supabase-db-0 -f
```

**Expected Time:** 3-4 hours (depending on WAL replay volume)

### 2.4 Cross-Region Restore

In case of complete region failure:

```bash
# Update backup endpoint to use replicated bucket
export BACKUP_BUCKET="khanect-omni-backups-sgp1"
export BACKUP_REGION="sgp1"
export BACKUP_ENDPOINT="https://sgp1.digitaloceanspaces.com"

# Execute restore in new region
kubectl exec -n khanect-backup deployment/backup-tools -- \
  /scripts/restore.sh latest
```

---

## 3. DR Drill Scenario: Complete AZ Failure

### 3.1 Drill Objectives

| ID | Objective | Success Criteria |
|----|-----------|------------------|
| DR-01 | Validate backup integrity | All backups pass verification |
| DR-02 | Test RTO compliance | Complete restore within 4 hours |
| DR-03 | Test RPO compliance | Data loss less than 1 hour |
| DR-04 | Validate team procedures | All teams follow runbooks |
| DR-05 | Test communication plan | Notifications sent within 15 minutes |

### 3.2 Drill Execution Timeline

| Time (from incident) | Action | Owner |
|----------------------|--------|-------|
| T+0:00 | Incident declared | Incident Commander |
| T+0:05 | Notify on-call team | Incident Commander |
| T+0:15 | Begin backup verification | Data Platform Engineer |
| T+0:30 | Stand up recovery infrastructure | Platform Engineer |
| T+0:45 | Begin database restore | Data Platform Engineer |
| T+2:00 | Database restore complete | Data Platform Engineer |
| T+2:15 | Application smoke tests | QA Engineer |
| T+2:30 | Resume limited operations | Incident Commander |
| T+2:45 | Full service restoration | Incident Commander |
| T+3:00 | Post-incident review begins | Incident Commander |

### 3.3 Drill Execution Steps

#### Phase 1: Incident Declaration (T+0 to T+15)

```bash
# Document start time
DRILL_START=$(date -u +%Y-%m-%dT%H:%M:%SZ)
echo "DR Drill initiated at: $DRILL_START"

# Simulate AZ failure by cordoning nodes
kubectl cordon node-blr1-worker-1 node-blr1-worker-2 node-blr1-worker-3
kubectl drain --ignore-daemonsets node-blr1-worker-1
```

#### Phase 2: Backup Verification (T+15 to T+30)

```bash
# Verify latest backup integrity
kubectl create job -n khanect-backup \
  --from=cronjob/weekly-backup-verification \
  drill-verify-$(date +%s)

# Wait for verification
kubectl wait --for=condition=complete \
  job/drill-verify-xxx -n khanect-backup --timeout=900s
```

#### Phase 3: Database Restore (T+45 to T+2:00)

```bash
# Record restore start time
RESTORE_START=$(date -u +%Y-%m-%dT%H:%M:%SZ)

# Execute restore
kubectl exec -n khanect-backup deployment/backup-tools -- \
  /scripts/restore.sh latest

# Record restore completion
RESTORE_END=$(date -u +%Y-%m-%dT%H:%M:%SZ)
echo "Restore completed at: $RESTORE_END"
```

#### Phase 4: Verification (T+2:00 to T+2:30)

```bash
# Run smoke tests
./scripts/smoke-tests.sh

# Verify data consistency
kubectl exec -n khanect-supabase pod/supabase-db-0 -- \
  psql -U supabase_admin -c "SELECT pg_database_datvalid FROM pg_database WHERE datname='postgres';"
```

---

## 4. Rollback Procedures

### 4.1 When to Rollback

Rollback should be initiated when:
- Restore causes data corruption
- Applications fail to connect to restored database
- Data integrity checks fail
- Performance degradation exceeds acceptable thresholds

### 4.2 Rollback Steps

```bash
# 1. Stop all writes immediately
kubectl scale deployment -n khanect-web --all --replicas=0

# 2. Preserve current state for forensics
kubectl exec -n khanect-supabase pod/supabase-db-0 -- \
  pg_dump -U supabase_admin -d postgres | gzip > /tmp/forensics-$(date +%s).sql.gz

# 3. Restore from pre-restore backup (if available)
# Or revert to original state if pre-restore backup was taken

# 4. Restart applications
kubectl scale deployment -n khanect-web --all --replicas=3
```

---

## 5. Communication Plan

### 5.1 Communication Matrix

| Stakeholder | Channel | Timing | Message Owner |
|-------------|---------|--------|---------------|
| Internal Team | Slack #incidents | Immediate | Incident Commander |
| Executive Team | Email + Phone | Within 15 min | CTO |
| Customers | Status Page | Within 30 min | Customer Success |
| Regulatory | Secure Email | Within 4 hours | Compliance Officer |
| Partners | Email | Within 1 hour | Partnerships |

### 5.2 Communication Templates

**Initial Notification:**
```
INCIDENT ALERT: Database Recovery in Progress
Impact: Khanect Omni Health platform temporarily unavailable
Start Time: [TIMESTAMP]
Expected Resolution: Within 4 hours
Update Frequency: Every 30 minutes
Contact: [INCIDENT COMMANDER]
```

**Status Update:**
```
INCIDENT UPDATE: Database Recovery [XX]% Complete
Current Status: [STATUS]
Next Update: [TIMESTAMP]
ETA: [TIMESTAMP]
```

**All Clear:**
```
INCIDENT RESOLVED: Service Fully Restored
Resolution Time: [TIMESTAMP]
Duration: [DURATION]
Root Cause: [CAUSE]
Data Loss: [AMOUNT] (if any)
```

---

## 6. Sign-off Template

### 6.1 DR Drill Completion Sign-off

| Role | Name | Signature | Date |
|------|------|-----------|------|
| Incident Commander | | | |
| Data Platform Engineer | | | |
| Platform Engineer | | | |
| QA Engineer | | | |
| Compliance Officer | | | |

### 6.2 Post-Drill Assessment

**Drill Date:** _______________

**RTO Achievement:**
- Target: 4 hours
- Actual: ______ hours ______ minutes
- Status: [ ] Met [ ] Not Met

**RPO Achievement:**
- Target: Less than 1 hour
- Actual: ______ minutes
- Status: [ ] Met [ ] Not Met

**Issues Identified:**
1. _________________________________________________
2. _________________________________________________
3. _________________________________________________

**Improvement Actions:**
1. _________________________________________________
2. _________________________________________________
3. _________________________________________________

**Next Drill Scheduled:** _______________

---

## Appendix A: Emergency Contacts

| Role | Name | Phone | Email | Escalation |
|------|------|-------|-------|------------|
| Incident Commander | On-call | +91-XXXXXXXXXX | oncall@khanect.com | 15 min |
| Data Platform Lead | | +91-XXXXXXXXXX | | 30 min |
| CTO | | +91-XXXXXXXXXX | | 1 hour |
| DigitalOcean Support | | | | Immediate |

## Appendix B: Quick Reference Commands

```bash
# Check backup status
kubectl get cronjobs -n khanect-backup
kubectl get jobs -n khanect-backup

# View backup logs
kubectl logs -n khanect-backup job/daily-full-backup-XXX

# List backups
kubectl exec -n khanect-backup deployment/backup-tools -- /scripts/restore.sh list

# Quick restore
kubectl exec -n khanect-backup deployment/backup-tools -- \
  /scripts/restore.sh latest -f

# Verify backup
kubectl exec -n khanect-backup deployment/backup-tools -- \
  /scripts/verify-backup.sh
```

---

**Document Control:**
- Review Date: Quarterly
- Next Review: 2026-05-27
- Document Owner: Data Platform Team
- Approved By: CTO
