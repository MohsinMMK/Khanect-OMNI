# Incident Response Runbooks
## Khanect Omni Health - Phase 09: Observability and Incident Baseline

**Document ID:** EVID-P09-sre-incident-runbooks-20260227  
**Version:** 1.0.0  
**Target:** BLR1 DOKS Cluster  
**Last Updated:** 2026-02-27  
**Owner:** SRE Team  
**Classification:** Internal - Operational  

---

## Table of Contents

1. [Incident Response Process](#1-incident-response-process)
2. [Service Down Runbook](#2-service-down-runbook)
3. [Database Unavailable Runbook](#3-database-unavailable-runbook)
4. [High Error Rate Runbook](#4-high-error-rate-runbook)
5. [Security Incident Runbook](#5-security-incident-runbook)
6. [Data Integrity Issue Runbook](#6-data-integrity-issue-runbook)
7. [Communication Templates](#7-communication-templates)
8. [Stakeholder Notification Matrix](#8-stakeholder-notification-matrix)

---

## 1. Incident Response Process

### Overview

All incidents follow the DTRCS process: **Detection → Triage → Response → Communication → Resolution → Postmortem**

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│  DETECTION  │───▶│   TRIAGE    │───▶│  RESPONSE   │
│             │    │             │    │             │
│ • Alert     │    │ • Severity  │    │ • Mitigate  │
│ • Customer  │    │ • Impact    │    │ • Fix       │
│ • Monitoring│    │ • Scope     │    │ • Verify    │
└─────────────┘    └─────────────┘    └──────┬──────┘
       ▲                                     │
       │       ┌─────────────────────────────┘
       │       │
       │       ▼
       │  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
       └──│ POSTMORTEM  │◄───│  RESOLUTION │◄───│ COMMUNICATION│
          │             │    │             │    │             │
          • 24h (P1)    │    • Verify fix  │    • Status page │
          • 48h (P2)    │    • Monitor     │    • Stakeholders│
          • Action items│    • Close       │    • Customers   │
          └─────────────┘    └─────────────┘    └─────────────┘
```

### Severity-Based Timelines

| Phase | P1 (Critical) | P2 (High) | P3 (Medium) | P4 (Low) |
|-------|---------------|-----------|-------------|----------|
| **Acknowledge** | 15 min | 30 min | 4 hours | 1 day |
| **Initial Response** | 30 min | 1 hour | 4 hours | 2 days |
| **Status Update** | 30 min | 1 hour | 4 hours | Daily |
| **Target Resolution** | 1 hour | 4 hours | 24 hours | 1 week |
| **Postmortem Due** | 24 hours | 48 hours | 1 week | Optional |

### Incident Commander Roles

| Role | Responsibility | Primary | Backup |
|------|---------------|---------|--------|
| **Incident Commander (IC)** | Overall incident coordination | Primary On-Call | Secondary On-Call |
| **Technical Lead** | Technical investigation & fix | SME/Service Owner | Senior Engineer |
| **Communications Lead** | Internal/external communication | SRE Manager | On-Call Engineer |
| **Scribe** | Timeline documentation | Any available | Auto-logging |

### Severity Assessment Guide

```
                    IMPACT SEVERITY MATRIX
┌────────────────────────────────────────────────────────────────┐
│                    IMPACT SEVERITY                             │
│  ┌────────────────┬────────────────┬────────────────┐         │
│  │     LOW        │    MEDIUM      │     HIGH       │         │
│  │  (Limited)     │  (Significant) │  (Critical)    │         │
│  ├────────────────┼────────────────┼────────────────┤         │
│  │ Single user    │ Department     │ Organization   │         │
│  │ Non-core       │ Core feature   │ Core service   │ HIGH    │
│  │ No revenue     │ <25% revenue   │ >25% revenue   │ IMPACT  │
│  │ Cosmetic       │ Workaround     │ No workaround  │         │
│  │                │ exists         │                │         │
│  ├────────────────┼────────────────┼────────────────┤         │
│  │ Multiple depts │ Core service   │ Patient safety │         │
│  │ <10% users     │ 10-50% users   │ >50% users     │ MEDIUM  │
│  │ Temporary      │ Degraded       │ Unavailable    │ IMPACT  │
│  │ degradation    │ performance    │                │         │
│  ├────────────────┼────────────────┼────────────────┤         │
│  │ No immediate   │ Minor feature  │ Single user    │         │
│  │ impact         │ issue          │ minor issue    │ LOW     │
│  │                │                │                │ IMPACT  │
│  └────────────────┴────────────────┴────────────────┘         │
│                                                                │
│  SEVERITY ASSIGNMENT:                                          │
│  • High Impact + Any Urgency = P1                              │
│  • Medium Impact + High Urgency = P2                           │
│  • Low Impact + Any Urgency = P3/P4                            │
│  • Patient Safety = Always P1                                  │
└────────────────────────────────────────────────────────────────┘
```

---

## 2. Service Down Runbook

### Trigger Conditions
- Alert: `SupabaseDown`, `AuthServiceDown`, `CoreServicesDown`, `KubernetesClusterDown`
- Customer reports: "App not loading", "Cannot login", "Service unavailable"
- Monitoring: 0% availability, connection refused errors

### Immediate Actions (First 5 Minutes)

```markdown
1. ACKNOWLEDGE ALERT in PagerDuty
   → Prevents escalation
   → Signals investigation started

2. JOIN INCIDENT BRIDGE
   → https://meet.khanect.health/incident-bridge
   → Post in #incidents-active: "IC: @oncall-primary investigating [INCIDENT-ID]"

3. CREATE INCIDENT CHANNEL
   → /incident start
   → Name: #incident-YYYY-MM-DD-service-down
```

### Diagnostic Checklist

#### Step 1: Verify Scope (2 min)
```bash
# Check if global or localized
curl -s https://khanect.health/health | jq .
curl -s https://api.khanect.health/health | jq .

# Check multiple regions/cities (via VPN if available)
# Check from mobile network vs office network
```

#### Step 2: Check Infrastructure (5 min)
```bash
# Kubernetes cluster status
kubectl get nodes
kubectl get pods -A | grep -v Running
kubectl get events --sort-by='.lastTimestamp' | tail -20

# Check for recent deployments
kubectl get deployments -A --sort-by='.metadata.creationTimestamp' | tail -10

# Check resource pressure
kubectl top nodes
kubectl top pods -A --sort-by=cpu
```

#### Step 3: Check Dependencies (5 min)
```bash
# Supabase connectivity
psql $DATABASE_URL -c "SELECT 1;"

# Auth service
kubectl get pods -l app=supabase-auth
kubectl logs -l app=supabase-auth --tail=100

# Network
kubectl get svc
kubectl get ingress
```

#### Step 4: Check Recent Changes (5 min)
```bash
# Recent deployments
kubectl rollout history deployment/khanect-web
kubectl rollout history deployment/khanect-api

# Recent config changes
kubectl get configmaps -o yaml | diff - previous-config.yaml

# Infrastructure changes (Terraform)
# Check Terraform Cloud runs
```

### Common Causes and Fixes

| Symptom | Likely Cause | Quick Fix |
|---------|--------------|-----------|
| All pods pending | Resource exhaustion | Scale nodes or reduce requests |
| ImagePullBackOff | Registry issue / bad image | Rollback deployment |
| CrashLoopBackOff | App error / bad config | Rollback or fix config |
| Connection refused | Service not ready | Check readiness probes |
| 503 errors | Ingress/backend issue | Restart ingress controller |
| DB connection failed | Connection pool | Restart app pods or increase pool |

### Resolution Verification

```bash
# Verify health endpoints
for i in {1..10}; do
  curl -s https://khanect.health/health | jq -r '.status'
done

# Check error rates
# Look at Grafana dashboard for 5xx rate < 1%

# Verify from external monitoring
# Check DataDog synthetic tests
```

### Communication Template

**Initial (Acknowledgment)**
```
🚨 INCIDENT ALERT - [P1/P2] - Service Down
Status: Investigating
Impact: [Description of affected services]
Started: [Timestamp]
Actions: Engineering team investigating
ETA: Update in 15 minutes
Incident ID: [ID]
```

**Update (Every 15 min for P1)**
```
📋 INCIDENT UPDATE - [INCIDENT-ID]
Status: [Investigating/Identified/Monitoring/Resolved]
Progress: [What we've found/done]
Next Steps: [What's being done next]
ETA: [Updated estimate]
```

**Resolution**
```
✅ INCIDENT RESOLVED - [INCIDENT-ID]
Status: Resolved
Duration: [X minutes]
Resolution: [Brief description of fix]
Impact: [Summary of user impact]
Postmortem: Scheduled for [Date/Time]
```

---

## 3. Database Unavailable Runbook

### Trigger Conditions
- Alert: `SupabaseDown`, `PostgresPrimaryDown`, `DatabaseConnectionExhaustion`
- Errors: "connection refused", "too many connections", "timeout"
- Monitoring: Connection pool exhausted, high query times

### Immediate Actions

```markdown
⚠️ CRITICAL: DO NOT RESTART DATABASE WITHOUT CONFIRMATION
Patient data integrity is paramount. Consult DBA for any database-level actions.
```

### Diagnostic Steps

#### Step 1: Check Connection Status
```bash
# Test direct connection
psql $DATABASE_URL -c "SELECT version(), now();"

# Check connection count
psql $DATABASE_URL -c "SELECT count(*) FROM pg_stat_activity;"

# Check max connections setting
psql $DATABASE_URL -c "SHOW max_connections;"
```

#### Step 2: Identify Blocking Queries
```bash
# Find long-running queries
psql $DATABASE_URL << 'EOF'
SELECT 
    pid,
    now() - query_start AS duration,
    state,
    query
FROM pg_stat_activity
WHERE state != 'idle'
    AND query_start < now() - interval '5 minutes'
ORDER BY duration DESC;
EOF

# Check for locks
psql $DATABASE_URL -c "SELECT * FROM pg_locks WHERE NOT granted;"
```

#### Step 3: Check Resource Usage
```bash
# Check database resource metrics in Grafana
# Look for:
# - CPU usage
# - Memory usage
# - Disk I/O wait
# - Replication lag (if read replicas)
```

### Common Causes and Actions

| Symptom | Cause | Action |
|---------|-------|--------|
| Connection refused | Max connections reached | Kill idle connections, increase pool |
| Slow queries | Missing index / bad query | Kill query, add index post-incident |
| High CPU | Complex query / high load | Identify and optimize or kill query |
| Disk full | Logs / temp files | Clean up, expand storage |
| Replication lag | Network / replica issue | Check network, consider failover |

### Connection Exhaustion Recovery

```bash
# 1. Identify and terminate idle connections
psql $DATABASE_URL << 'EOF'
SELECT pg_terminate_backend(pid)
FROM pg_stat_activity
WHERE state = 'idle'
    AND state_change < now() - interval '10 minutes';
EOF

# 2. If still exhausted, identify long-running queries
# Consider terminating non-critical queries

# 3. Emergency connection increase (requires restart)
# Only with DBA approval!
```

### Failover Procedures

If primary database is truly down and failover is needed:

```markdown
1. CONFIRM primary is unrecoverable
2. NOTIFY: DBA, Engineering Director
3. ACTIVATE standby via Supabase dashboard or:
   # Manual promotion (last resort)
   pg_ctl promote
4. UPDATE connection strings in applications
5. VERIFY replication is working
6. MONITOR for data consistency issues
```

### Post-Recovery Verification

```bash
# Verify data integrity
psql $DATABASE_URL -c "SELECT pg_is_in_recovery();"
psql $DATABASE_URL -c "SELECT count(*) FROM patients LIMIT 1;"

# Check recent transactions
psql $DATABASE_URL -c "SELECT max(created_at) FROM audit_logs;"

# Verify indexes
psql $DATABASE_URL -c "SELECT schemaname, tablename FROM pg_tables WHERE tablename = 'patients';"
```

---

## 4. High Error Rate Runbook

### Trigger Conditions
- Alert: `HighErrorRate`, `MobileSyncFailures`, `SupabaseRealtimeIssues`
- Threshold: >5% 5xx errors for 5 minutes
- Customer reports: "Getting errors", "Can't save data"

### Diagnostic Steps

#### Step 1: Identify Error Patterns
```bash
# Check error logs
kubectl logs -l app=khanect-api --tail=1000 | grep -E "ERROR|5[0-9]{2}"

# Check specific error codes
curl -s https://grafana.khanect.health/api/datasources/proxy/1/loki/api/v1/query_range \
  --data-urlencode 'query={app="khanect-api"} |= "error"' \
  --data-urlencode 'limit=1000'
```

#### Step 2: Correlate with Deployments
```bash
# Check deployment times vs error spike
kubectl get pods -l app=khanect-api -o wide
kubectl describe pods -l app=khanect-api | grep -A5 "Events"

# Check if rollback needed
kubectl rollout history deployment/khanect-api
```

#### Step 3: Analyze Error Distribution

Look for patterns in Grafana:
- Error rate by endpoint
- Error rate by status code
- Error rate over time
- Geographic distribution

### Common Causes and Fixes

| Error Pattern | Likely Cause | Fix |
|---------------|--------------|-----|
| 500 spikes | Application bug | Rollback or hotfix |
| 502/503 | Gateway timeout | Check upstream, increase timeout |
| 504 | Upstream timeout | Check database/API latency |
| 429 | Rate limiting | Check for abuse or adjust limits |
| Auth errors | Token/Session issue | Check auth service health |
| RLS errors | Permission issue | Check RLS policies |

### Rollback Decision Matrix

```
IF error_rate > 10% AND deployment_in_last_30_min:
    → IMMEDIATE ROLLBACK
    
IF error_rate > 5% AND duration > 10_min:
    → CONSIDER ROLLBACK after quick fix attempt
    
IF error_rate > 5% AND no_deployment:
    → INVESTIGATE dependency failure
```

### Rollback Procedure

```bash
# Rollback web
cd apps/web
kubectl rollout undo deployment/khanect-web
kubectl rollout status deployment/khanect-web

# Rollback API
kubectl rollout undo deployment/khanect-api
kubectl rollout status deployment/khanect-api

# Verify
kubectl get pods -l app=khanect-web
kubectl get pods -l app=khanect-api
```

---

## 5. Security Incident Runbook

### Trigger Conditions
- Alert: `SecurityBreachDetected`
- Indicators: Unauthorized access attempts, unusual data access patterns, malware detection
- Reports: Suspicious activity from customers or staff

### ⚠️ CRITICAL: Security Incident Response

```
╔══════════════════════════════════════════════════════════════════╗
║  IMMEDIATE ACTIONS (Within 5 minutes of detection)              ║
╠══════════════════════════════════════════════════════════════════╣
║  1. PAGE SECURITY ON-CALL IMMEDIATELY                           ║
║  2. DO NOT TOUCH affected systems yet (preserve forensics)      ║
║  3. CREATE PRIVATE INCIDENT CHANNEL (#incident-security-XXXX)   ║
║  4. NOTIFY: CISO, Legal, Compliance                             ║
║  5. DOCUMENT everything before taking action                    ║
╚══════════════════════════════════════════════════════════════════╝
```

### Classification Framework

| Type | Indicators | Response |
|------|------------|----------|
| **Data Breach** | Unauthorized PHI access, bulk data download | P1, immediate containment |
| **Ransomware** | File encryption, ransom note | P1, isolate, do NOT pay |
| **DDoS** | Traffic spike, service degradation | P1, activate Cloudflare |
| **Insider Threat** | Privilege abuse, data exfiltration | P1, HR/Legal involved |
| **Malware** | Infected systems, suspicious processes | P2, isolate and clean |
| **Credential Compromise** | Failed logins from new locations | P2, force password reset |

### Containment Procedures

#### For Unauthorized Access
```bash
# 1. Identify compromised account
# Query auth logs for suspicious patterns

# 2. Disable account immediately
supabase auth admin delete-user [USER_ID]  # Or disable

# 3. Revoke all sessions
supabase auth admin sign-out [USER_ID]

# 4. Check data accessed
# Query audit_logs for user's access history

# 5. Reset credentials
# Force password reset on next login
```

#### For DDoS Attack
```bash
# 1. Activate Cloudflare DDoS protection
# Login to Cloudflare dashboard
# Enable "Under Attack" mode

# 2. Scale infrastructure
kubectl scale deployment khanect-web --replicas=10
kubectl scale deployment khanect-api --replicas=10

# 3. Enable rate limiting
# Update WAF rules in Cloudflare

# 4. Contact DigitalOcean if needed
# Enterprise support for infrastructure DDoS
```

### Evidence Preservation

```bash
# Before making any changes, collect:

# 1. Snapshot of affected systems
# Create VM snapshots / pod logs
kubectl logs [AFFECTED_POD] --previous > /tmp/evidence-[timestamp].log

# 2. Export audit logs
psql $DATABASE_URL -c "\COPY (SELECT * FROM audit_logs WHERE created_at > NOW() - INTERVAL '1 hour') TO '/tmp/audit-evidence.csv' CSV"

# 3. Network captures (if applicable)
# tcpdump or cloud VPC flow logs

# 4. Screenshot/dashboards
# Capture metrics showing incident timeline
```

### Regulatory Notification Requirements

| Regulation | Trigger | Timeline | Contact |
|------------|---------|----------|---------|
| **DPDP (India)** | Personal data breach | 72 hours to Data Protection Board | legal@khanect.health |
| **HIPAA (US PHI)** | PHI breach >500 individuals | 60 days to HHS, 60 days to individuals | compliance@khanect.health |
| **ISO 27001** | Security incident | Per incident response plan | iso-auditor@external |

### Post-Containment Actions

```markdown
1. FORENSIC ANALYSIS
   → Preserve all evidence
   → Engage external forensics if needed
   → Determine scope of breach

2. NOTIFICATIONS
   → Affected users (within regulatory timeline)
   → Regulatory bodies (as required)
   → Board of Directors (for significant incidents)

3. REMEDIATION
   → Patch vulnerabilities
   → Rotate all credentials
   → Review and update security controls
   → Additional monitoring

4. DOCUMENTATION
   → Detailed incident report
   → Evidence chain of custody
   → Legal/Compliance sign-off
```

---

## 6. Data Integrity Issue Runbook

### Trigger Conditions
- Alert: `DataCorruptionDetected`
- Symptoms: Inconsistent data, missing records, checksum failures
- Reports: Users seeing wrong data, data appearing/disappearing

### Immediate Response

```
⚠️ STOP WRITES if corruption is confirmed
Data corruption can spread quickly. Immediate action required.
```

### Assessment Steps

#### Step 1: Verify Corruption Scope
```bash
# Check integrity of critical tables
psql $DATABASE_URL << 'EOF'
-- Verify row counts are reasonable
SELECT 
    'patients' as table_name, count(*) as row_count
FROM patients
UNION ALL
SELECT 'appointments', count(*) FROM appointments
UNION ALL
SELECT 'audit_logs', count(*) FROM audit_logs;
EOF

# Check for duplicate primary keys
psql $DATABASE_URL -c "SELECT id, COUNT(*) FROM patients GROUP BY id HAVING COUNT(*) > 1;"
```

#### Step 2: Identify Corruption Source
```bash
# Check recent errors in PostgreSQL logs
# Look for:
# - Disk full errors
# - Checksum failures
# - Write errors
# - Hardware errors
```

#### Step 3: Determine Recovery Point
```bash
# Find last known good state
psql $DATABASE_URL -c "SELECT max(created_at) FROM audit_logs WHERE checksum_valid = true;"

# Check backup timestamps
# Verify backup integrity before any restore
```

### Recovery Options

| Scenario | Recovery Method | RTO | RPO |
|----------|-----------------|-----|-----|
| Minor corruption, known scope | Manual data repair | 1-4 hours | 0 |
| Table-level corruption | Table restore from backup | 2-8 hours | Last backup |
| Database-wide corruption | Full restore | 4-24 hours | Last backup |
| Point-in-time recovery | PITR | 2-8 hours | Minutes |

### Recovery Procedure (with DBA approval)

```bash
# 1. Create pre-recovery backup (even if corrupt)
pg_dump $DATABASE_URL > /tmp/pre-recovery-backup-[timestamp].sql

# 2. Stop application writes
# Enable maintenance mode in app

# 3. Restore from backup
# Point-in-time recovery
pg_restore --jobs=4 /backups/khanect-[timestamp].backup

# 4. Verify data integrity
psql $DATABASE_URL -c "SELECT count(*) FROM patients;"
psql $DATABASE_URL -c "SELECT max(updated_at) FROM appointments;"

# 5. Resume operations
# Disable maintenance mode
# Monitor closely
```

### Communication Template

```
🔒 DATA INTEGRITY ALERT - [P1/P2]
Status: Investigating potential data issue
Impact: Possible data inconsistency in [scope]
Actions: 
- Writes temporarily restricted as precaution
- Investigating scope and cause
- Backup verification in progress
No Action Required from Users at this time.
Updates: Every 30 minutes
```

---

## 7. Communication Templates

### Initial Alert (Internal)

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🚨 INCIDENT ALERT - [P1/P2] - [SEVERITY]
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Incident ID: INC-[YYYY-MM-DD]-[NNN]
Started: [Timestamp]
Detected by: [Alert/Customer/Monitoring]

IMPACT:
• Service: [Affected service]
• Scope: [User impact description]
• Severity: [P1/P2/P3/P4]

CURRENT STATUS:
• Status: [Investigating/Identified/Monitoring/Resolved]
• Assigned: @oncall-primary (IC)

ACTIONS IN PROGRESS:
• [List of ongoing actions]

NEXT UPDATE: [Timestamp]
Incident Channel: #incident-[ID]
Bridge: https://meet.khanect.health/incident-bridge
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

### Status Page Update

**Investigating:**
```
We are currently investigating reports of [issue description]. 
Some users may experience [symptoms]. 
We will provide an update within [timeframe].

Posted: [Time]
Status: Investigating
```

**Identified:**
```
We have identified the cause of [issue] and are actively working on a fix. 
The issue is related to [brief technical description].
We expect resolution within [timeframe].

Posted: [Time]
Status: Identified
```

**Monitoring:**
```
A fix has been implemented and we are monitoring the results. 
Services should be returning to normal. 
We will confirm full resolution shortly.

Posted: [Time]
Status: Monitoring
```

**Resolved:**
```
The issue has been resolved. All services are now functioning normally.
We apologize for any inconvenience caused. A postmortem will be published within [timeframe].

Duration: [X minutes/hours]
Posted: [Time]
Status: Resolved
```

### Customer Communication

**Email Template (Significant Impact):**
```
Subject: Service Issue Resolved - Khanect Omni Health

Dear [Customer Name],

We are writing to inform you of a service issue that affected [Khanect Omni Health] 
on [Date] from [Start Time] to [End Time] IST.

What happened:
[Brief, honest description of the issue]

Impact:
[What customers may have experienced]

Resolution:
[How the issue was resolved]

Preventive measures:
[What we're doing to prevent recurrence]

We sincerely apologize for any inconvenience this may have caused. If you have 
any questions or concerns, please contact our support team at support@khanect.health.

Best regards,
Khanect Omni Health Team
```

### Executive Summary

```
INCIDENT EXECUTIVE SUMMARY
═══════════════════════════════════════════════════════════════

Incident: INC-[ID]
Date: [Date]
Duration: [Duration]
Severity: [P1/P2]

BUSINESS IMPACT:
• Users affected: [Number/Percentage]
• Revenue impact: [Amount if applicable]
• SLA impact: [Yes/No - details]
• Regulatory impact: [Yes/No - details]

ROOT CAUSE (Preliminary):
[One paragraph summary]

RESOLUTION:
[How it was fixed]

PREVENTIVE ACTIONS:
• [Action item 1] - Owner - Due date
• [Action item 2] - Owner - Due date

LESSONS LEARNED:
[Key takeaways]

═══════════════════════════════════════════════════════════════
```

---

## 8. Stakeholder Notification Matrix

### Notification Triggers and Recipients

| Severity | Stakeholder | Timing | Channel | Content |
|----------|-------------|--------|---------|---------|
| **P1** | On-Call Engineer | Immediate | PagerDuty | Alert details |
| **P1** | SRE Manager | +15 min if unack | SMS + Call | Escalation |
| **P1** | Engineering Director | +25 min if unack | Call | Escalation |
| **P1** | CTO | +30 min if unack | Call | Escalation |
| **P1** | CISO | Immediate | Slack + SMS | If security-related |
| **P1** | All Engineering | +30 min | #general | High-level summary |
| **P1** | Customer Success | +30 min | Slack | Customer impact |
| **P1** | Legal | If data breach | Secure channel | Compliance requirements |
| **P2** | On-Call Engineer | Immediate | PagerDuty | Alert details |
| **P2** | SRE Manager | +45 min if unack | Slack + SMS | Escalation |
| **P2** | Engineering Director | +60 min if unack | Call | Escalation |
| **P3** | On-Call Engineer | Business hours | Slack | Alert summary |
| **P4** | On-Call Engineer | Business hours | Slack | Alert summary |

### Customer Communication Thresholds

| Impact Level | Customer Notification | Timing |
|--------------|----------------------|--------|
| >50% users affected | Status page + Email | Within 30 min |
| 10-50% users affected | Status page | Within 1 hour |
| <10% users affected | Status page if prolonged | After 2 hours |
| Data breach | Direct email to affected | Per regulatory requirements |
| Security incident | Status page if affects service | Within 1 hour |

### External Communication Approval

| Communication Type | Approver Required |
|-------------------|-------------------|
| Status page update | On-Call Engineer |
| Social media post | Marketing + Legal |
| Customer email | Customer Success Lead |
| Press statement | CEO + Legal |
| Regulatory notification | Legal + Compliance |
| Partner notification | Partnerships Lead |

---

## Appendices

### A. Quick Reference Commands

```bash
# Get all pod statuses
kubectl get pods -A -o wide | grep -v Running

# Check recent events
kubectl get events --sort-by='.lastTimestamp' | tail -50

# Get logs from all pods of a service
kubectl logs -l app=khanect-api --tail=100 --prefix

# Port forward for local debugging
kubectl port-forward svc/khanect-api 8080:80

# Check resource usage
kubectl top pods -A --sort-by=cpu
kubectl top nodes

# Check ingress
kubectl get ingress -A
```

### B. Important URLs

| Resource | URL |
|----------|-----|
| Grafana | https://grafana.khanect.health |
| Alertmanager | https://alertmanager.khanect.health |
| PagerDuty | https://khanect.pagerduty.com |
| Status Page | https://status.khanect.health |
| Incident Bridge | https://meet.khanect.health/incident-bridge |
| Runbooks Wiki | https://wiki.khanect.health/runbooks |
| Supabase Dashboard | https://app.supabase.com/project/[ID] |
| DigitalOcean | https://cloud.digitalocean.com |
| Cloudflare | https://dash.cloudflare.com |

### C. Contact List

| Role | Name | Primary Contact | Backup Contact |
|------|------|-----------------|----------------|
| Primary On-Call | Rotation | PagerDuty | - |
| Secondary On-Call | Rotation | PagerDuty | - |
| SRE Manager | TBD | +91-XXXXX-XXXXX | sre-manager@khanect.health |
| Engineering Director | TBD | +91-XXXXX-XXXXX | director@khanect.health |
| CISO | TBD | +91-XXXXX-XXXXX | ciso@khanect.health |
| CTO | TBD | +91-XXXXX-XXXXX | cto@khanect.health |

### D. Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0.0 | 2026-02-27 | SRE Team | Initial version |

---

**END OF DOCUMENT**

---

**Blameless Culture Reminder:**
> Incidents are opportunities to learn and improve our systems. 
> We focus on systemic issues, not individual blame. 
> All team members are encouraged to report issues without fear.
> 
> "Every incident is a gift - it shows us where our systems need to be stronger."
