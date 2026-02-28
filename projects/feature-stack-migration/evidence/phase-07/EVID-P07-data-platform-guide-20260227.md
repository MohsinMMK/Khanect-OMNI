# Khanect Omni Health - Phase 07: Self-Hosted Supabase Platform Build

## Data Platform Operations Guide

**Document ID:** EVID-P07-data-platform-guide-20260227  
**Version:** 1.0.0  
**Created:** 2026-02-27  
**Classification:** INTERNAL - OPERATIONS  
**Audience:** Data Platform Engineers, DevOps, SRE

---

## Table of Contents

1. [Backup Architecture Overview](#1-backup-architecture-overview)
2. [Manual Backup Procedures](#2-manual-backup-procedures)
3. [Point-in-Time Recovery](#3-point-in-time-recovery)
4. [Backup Integrity Verification](#4-backup-integrity-verification)
5. [Troubleshooting](#5-troubleshooting)
6. [Escalation Procedures](#6-escalation-procedures)
7. [Contact Information](#7-contact-information)

---

## 1. Backup Architecture Overview

### 1.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           KUBERNETES CLUSTER (BLR1)                         │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                      khanect-backup Namespace                        │   │
│  │  ┌────────────────────┐  ┌────────────────────┐                    │   │
│  │  │ daily-full-backup  │  │ hourly-incremental │  Every hour        │   │
│  │  │ CronJob            │  │ CronJob            │                    │   │
│  │  │ Schedule: 2 AM IST │  │ Schedule: *:00     │                    │   │
│  │  └────────┬───────────┘  └────────┬───────────┘                    │   │
│  │           │                       │                                  │   │
│  │  ┌────────▼───────────────────────▼────────┐                       │   │
│  │  │        Backup Jobs (Ephemeral)          │                       │   │
│  │  │  ├─ pg_dump (custom format)             │                       │   │
│  │  │  ├─ gzip compression (level 6)          │                       │   │
│  │  │  ├─ AES-256-GCM encryption              │                       │   │
│  │  │  └─ S3 upload (multipart)               │                       │   │
│  │  └────────────────┬────────────────────────┘                       │   │
│  │                   │                                                │   │
│  │  ┌────────────────▼────────────────────────┐                       │   │
│  │  │  weekly-backup-verification CronJob    │  Every Sunday 3 AM   │   │
│  │  │  └─ Downloads, decrypts, test restores │                       │   │
│  │  └─────────────────────────────────────────┘                       │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                    │                                        │
│                                    ▼                                        │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  khanect-supabase Namespace                                          │   │
│  │  ┌─────────────────┐        ┌─────────────────────────────────┐    │   │
│  │  │ Supabase DB Pod │        │ PostgreSQL WAL Archiving        │    │   │
│  │  │ (StatefulSet)   │◄───────┤ archive_command triggers        │    │   │
│  │  │                 │        │ continuous WAL backup           │    │   │
│  │  └─────────────────┘        └─────────────────────────────────┘    │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                    │                                        │
└────────────────────────────────────┼────────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                     DIGITALOCEAN SPACES (blr1)                              │
│                                                                             │
│  Bucket: khanect-omni-backups-blr1                                          │
│                                                                             │
│  Structure:                                                                 │
│  ├── supabase-postgres/                                                     │
│  │   ├── daily/                                                              │
│  │   │   ├── 2026/02/27/full_20260227_020030_a1b2c3d4.sql.gz.enc           │
│  │   │   ├── 2026/02/27/full_20260227_020030_a1b2c3d4.meta.json           │
│  │   │   └── 2026/02/27/full_20260227_020030_a1b2c3d4.sql.gz.enc.iv       │
│  │   └── wal/                                                               │
│  │       ├── 0000000100000001000000A1.gz.enc                                │
│  │       └── 0000000100000001000000A1.gz.enc.iv                             │
│  └── cross-region-replication/ (future)                                     │
│                                                                             │
│  Encryption: Client-side AES-256-GCM                                        │
│  Retention: 30 days (daily), 7 days (hourly)                                │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 1.2 Backup Types

| Backup Type | Frequency | Retention | Size | Use Case |
|-------------|-----------|-----------|------|----------|
| **Full (pg_dump)** | Daily @ 2 AM IST | 30 days | ~30 GB | Complete database restore |
| **Incremental (WAL)** | Hourly | 7 days | ~50 MB | Point-in-time recovery |
| **Cross-region** | Async replication | 30 days | Same as source | Regional DR |

### 1.3 Encryption Standards

- **Algorithm:** AES-256-GCM
- **Key Management:** Kubernetes Secrets (base64 encoded 32-byte key)
- **Key Rotation:** Quarterly (manual process)
- **Data in Transit:** TLS 1.3 (S3 API)
- **Data at Rest:** Client-side encryption before S3 upload

---

## 2. Manual Backup Procedures

### 2.1 Trigger On-Demand Full Backup

```bash
# Option 1: Create a Job from the CronJob template
kubectl create job -n khanect-backup \
  --from=cronjob/daily-full-backup \
  manual-backup-$(date +%Y%m%d-%H%M%S)

# Verify the job is running
kubectl get jobs -n khanect-backup
kubectl logs -n khanect-backup job/manual-backup-XXX -f

# Option 2: Direct execution (for emergency backup)
kubectl run -n khanect-backup manual-backup-$(date +%s) \
  --image=khanect/backup-tools:v1.2.0 \
  --rm -i --restart=Never \
  --env="DB_PASSWORD=$(kubectl get secret -n khanect-backup backup-credentials -o jsonpath='{.data.DB_PASSWORD}' | base64 -d)" \
  --env="AWS_ACCESS_KEY_ID=$(kubectl get secret -n khanect-backup backup-credentials -o jsonpath='{.data.AWS_ACCESS_KEY_ID}' | base64 -d)" \
  --env="AWS_SECRET_ACCESS_KEY=$(kubectl get secret -n khanect-backup backup-credentials -o jsonpath='{.data.AWS_SECRET_ACCESS_KEY}' | base64 -d)" \
  --env="BACKUP_ENCRYPTION_KEY=$(kubectl get secret -n khanect-backup backup-credentials -o jsonpath='{.data.BACKUP_ENCRYPTION_KEY}' | base64 -d)" \
  -- /scripts/backup-full.sh
```

### 2.2 Check Backup Status

```bash
# List recent backups
kubectl exec -n khanect-backup deployment/backup-tools -- \
  /scripts/restore.sh list

# Check CronJob status
kubectl get cronjobs -n khanect-backup

# View recent job executions
kubectl get jobs -n khanect-backup --sort-by=.status.startTime | tail -10

# Check job logs
kubectl logs -n khanect-backup -l app.kubernetes.io/name=daily-full-backup --tail=100

# View backup metrics
kubectl exec -n khanect-backup deployment/backup-metrics-exporter -- \
  wget -qO- http://localhost:9090/metrics | grep backup_
```

### 2.3 List Available Backups in S3

```bash
# List full backups
aws s3 ls s3://khanect-omni-backups-blr1/supabase-postgres/daily/ \
  --endpoint-url https://blr1.digitaloceanspaces.com \
  --recursive | grep '\.sql\.gz\.enc$' | tail -10

# List WAL files
aws s3 ls s3://khanect-omni-backups-blr1/supabase-postgres/wal/ \
  --endpoint-url https://blr1.digitaloceanspaces.com \
  --recursive | tail -20

# Get backup metadata
aws s3 cp s3://khanect-omni-backups-blr1/supabase-postgres/daily/2026/02/27/full_20260227_020030_a1b2c3d4.meta.json - \
  --endpoint-url https://blr1.digitaloceanspaces.com | jq .
```

---

## 3. Point-in-Time Recovery

### 3.1 Determine Recovery Point

```bash
# Check available WAL coverage
aws s3 ls s3://khanect-omni-backups-blr1/supabase-postgres/wal/ \
  --endpoint-url https://blr1.digitaloceanspaces.com \
  --recursive | awk '{print $1, $2, $4}' | sort

# Identify base backup for PITR
kubectl exec -n khanect-backup deployment/backup-tools -- \
  /scripts/restore.sh list

# The recovery point must be:
# - AFTER the base backup timestamp
# - BEFORE the last available WAL file
```

### 3.2 Execute PITR

```bash
# Step 1: Scale down applications
kubectl scale deployment -n khanect-web --all --replicas=0
kubectl scale deployment -n khanect-api --all --replicas=0

# Step 2: Stop PostgreSQL
kubectl exec -n khanect-supabase pod/supabase-db-0 -- \
  pg_ctl stop -D /var/lib/postgresql/data -m immediate

# Step 3: Backup current state (forensics)
kubectl exec -n khanect-supabase pod/supabase-db-0 -- \
  tar czf /tmp/postgresql-forensics-$(date +%Y%m%d%H%M%S).tar.gz \
  /var/lib/postgresql/data

# Step 4: Clear data directory
kubectl exec -n khanect-supabase pod/supabase-db-0 -- \
  rm -rf /var/lib/postgresql/data/*

# Step 5: Set environment variables
export TARGET_TIME="2026-02-27 10:30:00 UTC"
export BASE_BACKUP="full_20260227_020030_a1b2c3d4"

# Step 6: Execute PITR restore
kubectl exec -n khanect-backup deployment/backup-tools -- \
  /scripts/restore.sh pitr "$BASE_BACKUP" "$TARGET_TIME" -f

# Step 7: Monitor recovery
kubectl logs -n khanect-supabase pod/supabase-db-0 -f | grep -i recovery

# Step 8: Verify recovery point reached
kubectl exec -n khanect-supabase pod/supabase-db-0 -- \
  psql -U supabase_admin -c "SELECT pg_last_xact_replay_timestamp();"

# Step 9: Resume applications
kubectl scale deployment -n khanect-web --all --replicas=3
kubectl scale deployment -n khanect-api --all --replicas=3
```

### 3.3 Recovery Configuration Reference

```ini
# postgresql.auto.conf (auto-generated during PITR)
restore_command = 'aws s3 cp s3://khanect-omni-backups-blr1/supabase-postgres/wal/%f %p --endpoint-url https://blr1.digitaloceanspaces.com'
recovery_target_time = '2026-02-27 10:30:00 UTC'
recovery_target_action = 'promote'
recovery_target_inclusive = true
```

---

## 4. Backup Integrity Verification

### 4.1 Automated Verification

```bash
# Trigger weekly verification manually
kubectl create job -n khanect-backup \
  --from=cronjob/weekly-backup-verification \
  manual-verify-$(date +%Y%m%d-%H%M%S)

# Monitor verification
kubectl logs -n khanect-backup job/manual-verify-XXX -f
```

### 4.2 Manual Verification of Specific Backup

```bash
# Download and verify a specific backup
BACKUP_ID="full_20260227_020030_a1b2c3d4"

# 1. Download metadata
aws s3 cp s3://khanect-omni-backups-blr1/supabase-postgres/daily/2026/02/27/${BACKUP_ID}.meta.json \
  /tmp/verify/${BACKUP_ID}.meta.json \
  --endpoint-url https://blr1.digitaloceanspaces.com

# 2. Download encrypted backup
aws s3 cp s3://khanect-omni-backups-blr1/supabase-postgres/daily/2026/02/27/${BACKUP_ID}.sql.gz.enc \
  /tmp/verify/${BACKUP_ID}.sql.gz.enc \
  --endpoint-url https://blr1.digitaloceanspaces.com

# 3. Download IV file
aws s3 cp s3://khanect-omni-backups-blr1/supabase-postgres/daily/2026/02/27/${BACKUP_ID}.sql.gz.enc.iv \
  /tmp/verify/${BACKUP_ID}.sql.gz.enc.iv \
  --endpoint-url https://blr1.digitaloceanspaces.com

# 4. Verify checksum
EXPECTED_SHA256=$(jq -r '.checksums.sha256' /tmp/verify/${BACKUP_ID}.meta.json)
ACTUAL_SHA256=$(sha256sum /tmp/verify/${BACKUP_ID}.sql.gz.enc | awk '{print $1}')

if [ "$EXPECTED_SHA256" = "$ACTUAL_SHA256" ]; then
  echo "[PASS] Checksum verification successful"
else
  echo "[FAIL] Checksum mismatch!"
  echo "Expected: $EXPECTED_SHA256"
  echo "Actual:   $ACTUAL_SHA256"
fi

# 5. Decrypt backup
IV=$(cat /tmp/verify/${BACKUP_ID}.sql.gz.enc.iv)
openssl enc -aes-256-gcm -d \
  -in /tmp/verify/${BACKUP_ID}.sql.gz.enc \
  -out /tmp/verify/${BACKUP_ID}.sql.gz \
  -K "$(echo -n "$BACKUP_ENCRYPTION_KEY" | base64 -d | xxd -p -c 64)" \
  -iv "$IV"

# 6. Decompress
gunzip -c /tmp/verify/${BACKUP_ID}.sql.gz > /tmp/verify/${BACKUP_ID}.sql

# 7. Test restore to temporary database
# (See restore procedures above)
```

### 4.3 Verification Metrics

```bash
# Get verification metrics from Prometheus
kubectl exec -n khanect-backup deployment/backup-metrics-exporter -- \
  wget -qO- http://localhost:9090/metrics | grep -E 'backup_verification_.*'

# Expected output format:
# backup_verification_total{status="success"} 42
# backup_verification_total{status="failed"} 0
# backup_verification_duration_seconds_bucket{le="300"} 40
```

---

## 5. Troubleshooting

### 5.1 Common Issues and Solutions

#### Issue: Backup Job Fails with "Insufficient disk space"

**Symptoms:**
```
[ERROR] Insufficient disk space. Required: 10GB, Available: 2.3GB
```

**Resolution:**
```bash
# Check available space on backup nodes
kubectl describe node | grep -A 5 "Allocated resources"

# Clean up old job pods
kubectl delete pods -n khanect-backup --field-selector status.phase=Succeeded

# Increase ephemeral storage in CronJob
kubectl patch cronjob daily-full-backup -n khanect-backup --type='json' \
  -p='[{"op": "replace", "path": "/spec/jobTemplate/spec/template/spec/containers/0/resources/limits/ephemeral-storage", "value": "100Gi"}]'
```

#### Issue: S3 Upload Timeout

**Symptoms:**
```
[ERROR] Failed to upload backup to S3: Connection timeout
```

**Resolution:**
```bash
# Check network connectivity
kubectl run -n khanect-backup network-test --rm -i --restart=Never \
  --image=busybox -- wget -O- https://blr1.digitaloceanspaces.com

# Check AWS credentials
kubectl get secret -n khanect-backup backup-credentials -o yaml | \
  grep -E "AWS_ACCESS_KEY_ID|AWS_SECRET_ACCESS_KEY"

# Verify bucket permissions
aws s3 ls s3://khanect-omni-backups-blr1/ \
  --endpoint-url https://blr1.digitaloceanspaces.com

# Increase multipart chunk size for large uploads
export AWS multipart_chunksize = 100MB
```

#### Issue: PostgreSQL Connection Failed

**Symptoms:**
```
[ERROR] Cannot connect to database at supabase-db:5432
```

**Resolution:**
```bash
# Check if PostgreSQL pod is running
kubectl get pods -n khanect-supabase -l app=supabase-db

# Check PostgreSQL logs
kubectl logs -n khanect-supabase pod/supabase-db-0 --tail=50

# Verify network policy allows backup job
kubectl get networkpolicies -n khanect-backup
kubectl get networkpolicies -n khanect-supabase

# Test connectivity from backup pod
kubectl run -n khanect-backup pg-test --rm -i --restart=Never \
  --image=postgres:15 -- pg_isready -h supabase-db -p 5432 -U supabase_admin
```

#### Issue: Decryption Failure

**Symptoms:**
```
[ERROR] Decryption failed: bad decrypt
```

**Resolution:**
```bash
# Verify encryption key is correct
kubectl get secret -n khanect-backup backup-credentials \
  -o jsonpath='{.data.BACKUP_ENCRYPTION_KEY}' | base64 -d | wc -c
# Should output: 32

# Verify IV file exists and is valid
aws s3 ls s3://khanect-omni-backups-blr1/supabase-postgres/daily/2026/02/27/ \
  --endpoint-url https://blr1.digitaloceanspaces.com | grep "\.iv$"

# Check backup was not corrupted during upload/download
aws s3api head-object \
  --bucket khanect-omni-backups-blr1 \
  --key supabase-postgres/daily/2026/02/27/full_20260227_020030_a1b2c3d4.sql.gz.enc \
  --endpoint-url https://blr1.digitaloceanspaces.com \
  --query 'ContentLength,Metadata.checksum-sha256'
```

#### Issue: WAL Archiving Lag

**Symptoms:**
```
[WARNING] 47 WAL files pending archive
```

**Resolution:**
```bash
# Check archive command status
kubectl exec -n khanect-supabase pod/supabase-db-0 -- \
  psql -U supabase_admin -c "SELECT * FROM pg_stat_archiver;"

# Check for .ready files
kubectl exec -n khanect-supabase pod/supabase-db-0 -- \
  ls -la /var/lib/postgresql/data/pg_wal/archive_status/ | grep ready | wc -l

# Manually trigger WAL archive
kubectl exec -n khanect-supabase pod/supabase-db-0 -- \
  psql -U supabase_admin -c "SELECT pg_switch_wal();"

# Force manual WAL backup
kubectl create job -n khanect-backup \
  --from=cronjob/hourly-incremental-backup \
  manual-wal-$(date +%s)
```

### 5.2 Alert Response Guide

| Alert | Severity | Immediate Action | Follow-up |
|-------|----------|------------------|-----------|
| `DailyFullBackupFailed` | Critical | Check job logs, trigger manual backup | Root cause analysis |
| `HourlyIncrementalBackupFailed` | Warning | Check WAL archiving, trigger manual | Monitor for pattern |
| `BackupVerificationFailed` | Critical | Halt deployments, verify backup integrity | Escalate to DPE |
| `NoRecentFullBackup` | Critical | Trigger emergency backup, notify on-call | Assess data risk |
| `BackupJobRunningTooLong` | Warning | Check resource constraints, monitor progress | Optimize if needed |

### 5.3 Debug Mode

```bash
# Enable verbose logging
kubectl set env cronjob/daily-full-backup -n khanect-backup LOG_LEVEL=DEBUG

# Run backup with debug output
kubectl create job -n khanect-backup --from=cronjob/daily-full-backup debug-backup
kubectl logs -n khanect-backup job/debug-backup -f

# Keep work directory for inspection
kubectl set env cronjob/daily-full-backup -n khanect-backup KEEP_WORK_DIR=true

# Shell into backup container
kubectl exec -n khanect-backup job/debug-backup -it -- /bin/bash
```

---

## 6. Escalation Procedures

### 6.1 Escalation Matrix

| Severity | Time to Respond | Time to Resolve | Escalation Path |
|----------|-----------------|-----------------|-----------------|
| P1 (Critical) | 15 minutes | 4 hours | DPE -> Platform Lead -> CTO |
| P2 (High) | 30 minutes | 8 hours | DPE -> Platform Lead |
| P3 (Medium) | 2 hours | 24 hours | DPE |
| P4 (Low) | 4 hours | 72 hours | DPE (next business day) |

### 6.2 Escalation Triggers

**Immediate Escalation (P1):**
- All backups failing for > 1 hour
- Data corruption detected in production
- Recovery test failure during DR drill
- RTO/RPO SLA breach imminent

**Standard Escalation (P2):**
- Single backup failure
- Performance degradation > 50%
- Storage capacity > 80%

### 6.3 War Room Procedures

```
1. Incident Commander declares "Backup War Room"
2. Page on-call Data Platform Engineer
3. Page Platform Engineering Lead (if P1)
4. Create dedicated Slack channel: #incident-backup-YYYYMMDD
5. Start incident log document
6. Update status page (if customer-visible)
7. Every 30 minutes: Status update to stakeholders
```

---

## 7. Contact Information

### 7.1 On-Call Rotation

| Role | Primary | Secondary | Escalation |
|------|---------|-----------|------------|
| Data Platform Engineer | +91-XXXXXXXXXX | +91-XXXXXXXXXX | Platform Lead |
| Platform Engineering Lead | +91-XXXXXXXXXX | +91-XXXXXXXXXX | CTO |
| CTO | +91-XXXXXXXXXX | - | CEO |
| DigitalOcean Support | - | support@digitalocean.com | N/A |

### 7.2 Team Contacts

| Team | Email | Slack Channel |
|------|-------|---------------|
| Data Platform | data-platform@khanect.com | #data-platform |
| Platform Engineering | platform@khanect.com | #platform-engineering |
| Security | security@khanect.com | #security |
| Compliance | compliance@khanect.com | #compliance |
| On-Call | oncall@khanect.com | #incidents |

### 7.3 Vendor Contacts

| Vendor | Support URL | Emergency |
|--------|-------------|-----------|
| DigitalOcean | cloudsupport.digitalocean.com | support@digitalocean.com |
| Supabase | supabase.com/support | N/A |
| Kubernetes | github.com/kubernetes/kubernetes | N/A |

### 7.4 Documentation Links

| Resource | Location |
|----------|----------|
| Runbooks | wiki.khanect.internal/runbooks |
| Architecture Diagrams | wiki.khanect.internal/architecture |
| Incident Post-Mortems | wiki.khanect.internal/postmortems |
| Compliance Docs | drive.khanect.internal/compliance |

---

## Appendix A: Quick Reference Commands

```bash
# Status checks
kubectl get cronjobs -n khanect-backup
kubectl get jobs -n khanect-backup
kubectl logs -n khanect-backup -l app.kubernetes.io/name=daily-full-backup

# Manual operations
kubectl create job -n khanect-backup --from=cronjob/daily-full-backup manual-$(date +%s)
kubectl create job -n khanect-backup --from=cronjob/weekly-backup-verification verify-$(date +%s)

# Restore operations
kubectl exec -n khanect-backup deployment/backup-tools -- /scripts/restore.sh list
kubectl exec -n khanect-backup deployment/backup-tools -- /scripts/restore.sh latest
kubectl exec -n khanect-backup deployment/backup-tools -- /scripts/restore.sh full <backup-id>

# Cleanup
kubectl delete jobs -n khanect-backup --field-selector status.phase=Succeeded
kubectl delete pods -n khanect-backup --field-selector status.phase=Succeeded
```

## Appendix B: Backup Metrics Dashboard

Access the backup metrics dashboard at:
```
https://grafana.khanect.internal/d/backup-metrics
```

Key metrics to monitor:
- backup_success_rate (target: > 99%)
- backup_duration_seconds (target: < 2h for full)
- backup_size_bytes (trend monitoring)
- wal_archive_lag_seconds (target: < 1h)
- restore_test_success_rate (target: 100%)

---

**Document Control:**
- Review Date: Monthly
- Next Review: 2026-03-27
- Document Owner: Data Platform Team
- Distribution: Data Platform, DevOps, SRE, On-Call
