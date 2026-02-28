# CI/CD Automated Rollback Procedures

**Phase 10: Launch & Handoff**  
**Document ID:** EVID-P10-ci-rollback-20260227  
**Date:** 2026-02-27  
**Compliance:** HIPAA, DPDP Act 2023, ABDM  
**Classification:** Internal - Production Operations

---

## Executive Summary

This document defines comprehensive rollback procedures for Khanect Omni Health's production environment. Given the healthcare context where system availability directly impacts patient care, rollback procedures must be reliable, fast, and fully automated where possible.

---

## 1. Rollback Strategy Overview

### 1.1 Rollback Types

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         ROLLBACK DECISION MATRIX                             │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  SEVERITY        │  DETECTION TIME  │  ROLLBACK TYPE    │  RTO            │
│  ─────────────────────────────────────────────────────────────────────────  │
│  Critical (P0)   │  < 5 min         │  Automatic        │  < 3 minutes    │
│  High (P1)       │  < 15 min        │  Semi-Automatic   │  < 5 minutes    │
│  Medium (P2)     │  < 1 hour        │  Manual           │  < 15 minutes   │
│  Low (P3)        │  > 1 hour        │  Scheduled Fix    │  Next window    │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 1.2 Rollback Scope Levels

| Level | Scope | Use Case | Execution Time |
|-------|-------|----------|----------------|
| **L1** | Feature Flag | Single feature issue | Immediate |
| **L2** | Application | Code rollback | 2-3 minutes |
| **L3** | Infrastructure | Config/infra change | 3-5 minutes |
| **L4** | Database | Migration rollback | 5-15 minutes |
| **L5** | Full System | Disaster recovery | 15-30 minutes |

---

## 2. Automatic Rollback Triggers

### 2.1 Health Metric Triggers

```yaml
# .github/rollback-config.yml
automatic_rollback:
  enabled: true
  environment: production
  
  triggers:
    # Error Rate Trigger
    error_rate:
      threshold: 5.0          # 5% error rate
      baseline: 1.0           # Normal is 1%
      window: 2m              # 2-minute evaluation window
      consecutive_periods: 2  # Must breach for 2 periods
      action: automatic_rollback
      severity: P0
      
    # Latency Trigger
    latency_p95:
      threshold: 2000         # 2 seconds
      baseline: 500           # Normal is 500ms
      window: 5m
      consecutive_periods: 3
      action: automatic_rollback
      severity: P0
      
    # Availability Trigger
    availability:
      threshold: 99.0         # 99% uptime
      window: 1m
      consecutive_periods: 1
      action: automatic_rollback
      severity: P0
      
    # Business Metric Trigger (Alert Only)
    conversion_rate:
      drop_percentage: 20     # 20% drop
      window: 10m
      action: alert_only      # Manual decision required
      severity: P1
      
    # Security Trigger
    security_incident:
      pattern: data_exfiltration_attempt
      action: immediate_rollback
      severity: P0
      notification: security_team
```

### 2.2 Automated Rollback Workflow

```yaml
# .github/workflows/auto-rollback.yml
name: Automatic Rollback

on:
  repository_dispatch:
    types: [rollback-triggered]
  workflow_dispatch:
    inputs:
      reason:
        description: 'Rollback reason'
        required: true
      trigger_type:
        description: 'Trigger type'
        required: true
        default: 'manual'
        type: choice
        options:
          - automatic
          - manual
          - scheduled

env:
  ROLLBACK_VERSION: ${{ vars.ROLLBACK_TARGET_VERSION }}
  
jobs:
  validate-rollback:
    name: Validate Rollback Safety
    runs-on: ubuntu-latest
    steps:
      - name: Check Rollback Eligibility
        run: |
          # Verify we have a valid rollback target
          if [ -z "$ROLLBACK_VERSION" ]; then
            echo "❌ No rollback target specified"
            exit 1
          fi
          
          # Check if rollback target exists and is healthy
          HEALTH_CHECK=$(curl -sf https://khanect.health/api/health?version=$ROLLBACK_VERSION || echo "FAILED")
          if [ "$HEALTH_CHECK" = "FAILED" ]; then
            echo "⚠️ Rollback target health unknown - proceeding with caution"
          fi
          
      - name: Verify Database Compatibility
        run: |
          # Check if DB migrations are compatible with rollback
          CURRENT_DB_VERSION=$(fetch_current_db_version)
          TARGET_DB_VERSION=$(fetch_target_db_version)
          
          if [ "$CURRENT_DB_VERSION" != "$TARGET_DB_VERSION" ]; then
            echo "⚠️ Database migration difference detected"
            echo "Current: $CURRENT_DB_VERSION"
            echo "Target: $TARGET_DB_VERSION"
            echo "::warning::Database rollback may be required"
          fi

  execute-rollback:
    name: Execute Rollback
    needs: validate-rollback
    runs-on: ubuntu-latest
    environment: production-emergency
    steps:
      - name: Notify Start of Rollback
        run: |
          curl -X POST ${{ secrets.SLACK_WEBHOOK }} \
            -H 'Content-Type: application/json' \
            -d '{
              "text": "🚨 AUTOMATIC ROLLBACK INITIATED",
              "attachments": [{
                "color": "danger",
                "fields": [
                  {"title": "Reason", "value": "${{ github.event.inputs.reason }}", "short": false},
                  {"title": "Trigger", "value": "${{ github.event.inputs.trigger_type }}", "short": true},
                  {"title": "Target Version", "value": "'$ROLLBACK_VERSION'", "short": true}
                ]
              }]
            }'
            
      - name: Execute Vercel Rollback
        run: |
          vercel --rollback --token=${{ secrets.VERCEL_TOKEN }} --yes
          
      - name: Verify Rollback Success
        run: |
          sleep 30
          for i in {1..10}; do
            STATUS=$(curl -s -o /dev/null -w "%{http_code}" https://khanect.health/api/health)
            if [ "$STATUS" = "200" ]; then
              echo "✅ Rollback successful - service healthy"
              exit 0
            fi
            sleep 10
          done
          echo "❌ Rollback verification failed"
          exit 1
          
      - name: Notify Rollback Complete
        if: always()
        run: |
          STATUS=$([[ ${{ job.status }} == "success" ]] && echo "✅ SUCCESS" || echo "❌ FAILED")
          curl -X POST ${{ secrets.SLACK_WEBHOOK }} \
            -H 'Content-Type: application/json' \
            -d '{"text": "'$STATUS' Rollback completed"}'
```

---

## 3. Application Rollback Procedures

### 3.1 Vercel Application Rollback

```bash
#!/bin/bash
# rollback-app.sh - Application-level rollback

set -e

ENVIRONMENT="${1:-production}"
TARGET_VERSION="${2:-previous}"
REASON="${3:-"Manual rollback requested"}"

log() {
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1"
}

rollback_application() {
  log "Starting application rollback to $TARGET_VERSION..."
  
  # Get current deployment
  CURRENT_DEPLOYMENT=$(vercel list --environment=$ENVIRONMENT --limit=1 --json | jq -r '.[0].url')
  log "Current deployment: $CURRENT_DEPLOYMENT"
  
  # Execute rollback
  if [ "$TARGET_VERSION" = "previous" ]; then
    vercel --rollback --yes
  else
    vercel --rollback --target=$TARGET_VERSION --yes
  fi
  
  # Verify rollback
  sleep 10
  NEW_DEPLOYMENT=$(vercel list --environment=$ENVIRONMENT --limit=1 --json | jq -r '.[0].url')
  log "Rolled back to: $NEW_DEPLOYMENT"
  
  # Health check
  for i in {1..12}; do
    if curl -sf https://$NEW_DEPLOYMENT/api/health > /dev/null; then
      log "✅ Health check passed"
      return 0
    fi
    log "Health check attempt $i/12..."
    sleep 5
  done
  
  log "❌ Health check failed after rollback"
  return 1
}

# Execute rollback
rollback_application

log "Rollback completed successfully"
```

### 3.2 Feature Flag Rollback (Level 1)

```typescript
// lib/features/rollback.ts
import { createClient } from '@supabase/supabase-js';

interface RollbackConfig {
  featureName: string;
  reason: string;
  initiatedBy: string;
}

export async function disableFeatureFlag(config: RollbackConfig): Promise<void> {
  const supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  // Disable feature flag globally
  await supabase
    .from('feature_flags')
    .update({ 
      enabled: false,
      rollback_reason: config.reason,
      rolled_back_at: new Date().toISOString(),
      rolled_back_by: config.initiatedBy
    })
    .eq('name', config.featureName);

  // Broadcast to all connected clients
  await supabase.realtime.broadcast({
    channel: 'feature-flags',
    event: 'flag-disabled',
    payload: { feature: config.featureName }
  });

  // Audit log
  await supabase.from('rollback_audit_log').insert({
    type: 'feature_flag',
    target: config.featureName,
    reason: config.reason,
    initiated_by: config.initiatedBy,
    environment: process.env.VERCEL_ENV || 'unknown'
  });
}

// Emergency kill switch for critical features
export async function emergencyKillSwitch(featurePattern: string): Promise<void> {
  const supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  // Disable all features matching pattern
  await supabase
    .from('feature_flags')
    .update({ 
      enabled: false,
      emergency_disabled: true,
      disabled_at: new Date().toISOString()
    })
    .like('name', `%${featurePattern}%`);
}
```

---

## 4. Database Rollback Procedures

### 4.1 Database Rollback Strategy

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                      DATABASE ROLLBACK HIERARCHY                             │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  Level 1: Transaction Rollback                                               │
│  ├── Active transaction failure → Automatic ROLLBACK                         │
│  └── No data impact                                                          │
│                                                                              │
│  Level 2: Migration Rollback (Reversible)                                    │
│  ├── Down migration exists → `supabase migration revert`                     │
│  └── Duration: 1-5 minutes                                                   │
│                                                                              │
│  Level 3: Point-in-Time Recovery (PITR)                                      │
│  ├── Supabase PITR enabled → Restore to timestamp                            │
│  └── Duration: 5-15 minutes                                                  │
│                                                                              │
│  Level 4: Backup Restore                                                     │
│  ├── Full database restore from backup                                       │
│  └── Duration: 15-60 minutes (last resort)                                   │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 4.2 Migration Rollback Script

```bash
#!/bin/bash
# rollback-database.sh - Database migration rollback

set -e

MIGRATION_NAME="${1:-last}"
ENVIRONMENT="${2:-production}"
DRY_RUN="${3:-false}"

log() {
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1"
}

verify_rollback_safety() {
  log "Verifying rollback safety..."
  
  # Check for destructive operations in migrations being rolled back
  DESTRUCTIVE_MIGRATIONS=$(find supabase/migrations -name "*.sql" -newer supabase/migrations/.last_rollback_safe | \
    xargs grep -l "DROP TABLE\|DROP COLUMN\|DELETE FROM" || true)
  
  if [ -n "$DESTRUCTIVE_MIGRATIONS" ]; then
    log "⚠️ WARNING: Destructive migrations detected:"
    echo "$DESTRUCTIVE_MIGRATIONS"
    
    if [ "$DRY_RUN" = "false" ]; then
      read -p "Continue with rollback? (yes/no): " CONFIRM
      if [ "$CONFIRM" != "yes" ]; then
        log "Rollback cancelled by user"
        exit 1
      fi
    fi
  fi
}

create_rollback_point() {
  log "Creating rollback point..."
  
  # Create a snapshot before rollback
  BACKUP_NAME="pre_rollback_$(date +%Y%m%d_%H%M%S)"
  
  supabase db dump --data-only > "backups/${BACKUP_NAME}.sql"
  
  log "Rollback point created: backups/${BACKUP_NAME}.sql"
}

execute_rollback() {
  log "Executing database rollback..."
  
  if [ "$DRY_RUN" = "true" ]; then
    log "DRY RUN: Would execute the following:"
    supabase migration list
    exit 0
  fi
  
  # Revert the last migration
  if [ "$MIGRATION_NAME" = "last" ]; then
    supabase migration revert --linked
  else
    # Revert to specific migration
    supabase migration revert "$MIGRATION_NAME" --linked
  fi
  
  log "Database rollback completed"
}

verify_data_integrity() {
  log "Verifying data integrity post-rollback..."
  
  # Run data integrity checks
  bun run db:verify:integrity
  
  # Check critical tables have data
  CRITICAL_TABLES=("tenants" "profiles" "patients")
  for table in "${CRITICAL_TABLES[@]}"; do
    COUNT=$(psql $DATABASE_URL -t -c "SELECT COUNT(*) FROM $table;" | xargs)
    if [ "$COUNT" -eq 0 ]; then
      log "❌ CRITICAL: Table $table is empty after rollback!"
      exit 1
    fi
    log "✅ Table $table: $COUNT rows"
  done
}

# Main execution
log "Starting database rollback..."
log "Migration: $MIGRATION_NAME"
log "Environment: $ENVIRONMENT"
log "Dry Run: $DRY_RUN"

verify_rollback_safety
create_rollback_point
execute_rollback
verify_data_integrity

log "Database rollback completed successfully"
```

### 4.3 Point-in-Time Recovery (PITR)

```typescript
// lib/database/pitr-recovery.ts
import { createClient } from '@supabase/supabase-js';

interface PITRRecoveryConfig {
  targetTimestamp: Date;
  reason: string;
  requestedBy: string;
}

export async function initiatePITRRecovery(config: PITRRecoveryConfig): Promise<void> {
  const supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  // Log recovery initiation
  await supabase.from('disaster_recovery_log').insert({
    type: 'pitr_recovery',
    target_timestamp: config.targetTimestamp.toISOString(),
    reason: config.reason,
    requested_by: config.requestedBy,
    status: 'initiated'
  });

  // Call Supabase Management API for PITR
  const response = await fetch(
    `${process.env.SUPABASE_API_URL}/v1/projects/${process.env.SUPABASE_PROJECT_ID}/database/backups/pitr`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        recovery_time_target: config.targetTimestamp.toISOString()
      })
    }
  );

  if (!response.ok) {
    throw new Error(`PITR recovery failed: ${await response.text()}`);
  }

  // Monitor recovery progress
  await monitorRecoveryProgress(config);
}

async function monitorRecoveryProgress(config: PITRRecoveryConfig): Promise<void> {
  const maxAttempts = 60; // 30 minutes max
  
  for (let i = 0; i < maxAttempts; i++) {
    const status = await checkRecoveryStatus();
    
    if (status === 'completed') {
      console.log('✅ PITR recovery completed');
      return;
    }
    
    if (status === 'failed') {
      throw new Error('PITR recovery failed');
    }
    
    console.log(`Recovery in progress... (${i + 1}/${maxAttempts})`);
    await new Promise(r => setTimeout(r, 30000)); // 30 second intervals
  }
  
  throw new Error('PITR recovery timeout');
}
```

---

## 5. Infrastructure Rollback

### 5.1 Infrastructure as Code Rollback

```yaml
# .github/workflows/infrastructure-rollback.yml
name: Infrastructure Rollback

on:
  workflow_dispatch:
    inputs:
      component:
        description: 'Infrastructure component to rollback'
        required: true
        type: choice
        options:
          - supabase
          - vercel
          - cdn
          - all
      target_state:
        description: 'Target state (commit hash or tag)'
        required: true

jobs:
  rollback-supabase:
    if: github.event.inputs.component == 'supabase' || github.event.inputs.component == 'all'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          ref: ${{ github.event.inputs.target_state }}
          
      - name: Rollback Supabase Config
        run: |
          supabase link --project-ref ${{ secrets.SUPABASE_PROJECT_ID }}
          supabase config push
          
      - name: Verify Supabase Health
        run: |
          supabase status

  rollback-cdn:
    if: github.event.inputs.component == 'cdn' || github.event.inputs.component == 'all'
    runs-on: ubuntu-latest
    steps:
      - name: Purge CDN Cache
        run: |
          curl -X POST "https://api.cloudflare.com/client/v4/zones/${{ secrets.CF_ZONE_ID }}/purge_cache" \
            -H "Authorization: Bearer ${{ secrets.CF_API_TOKEN }}" \
            -H "Content-Type: application/json" \
            --data '{"purge_everything":true}'
```

---

## 6. Rollback Decision Tree

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         ROLLBACK DECISION FLOW                               │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│                    ┌─────────────────┐                                       │
│                    │  Issue Detected │                                       │
│                    └────────┬────────┘                                       │
│                             │                                                │
│              ┌──────────────┼──────────────┐                                 │
│              ▼              ▼              ▼                                 │
│        ┌─────────┐    ┌─────────┐    ┌─────────┐                            │
│        │ Security│    │  Error  │    │Business │                            │
│        │ Incident│    │  Spike  │    │ Metric  │                            │
│        └────┬────┘    └────┬────┘    └────┬────┘                            │
│             │              │              │                                  │
│             ▼              ▼              ▼                                  │
│        ┌──────────────────────────────────────┐                              │
│        │  Immediate Automatic Rollback (L2)   │                              │
│        └──────────────────┬───────────────────┘                              │
│                           │                                                │
│                           ▼                                                │
│              ┌─────────────────────────┐                                   │
│              │  Rollback Successful?   │                                   │
│              └────────────┬────────────┘                                   │
│                           │                                                │
│              ┌────────────┴────────────┐                                   │
│              ▼                         ▼                                   │
│        ┌──────────┐              ┌──────────┐                              │
│        │   YES    │              │    NO    │                              │
│        └────┬─────┘              └────┬─────┘                              │
│             │                         │                                    │
│             ▼                         ▼                                    │
│    ┌─────────────────┐      ┌─────────────────┐                            │
│    │ Incident Resolved│      │ Escalate to L3  │                            │
│    │ Post-mortem Req │      │ (Infrastructure │                            │
│    └─────────────────┘      │   Rollback)     │                            │
│                             └─────────────────┘                            │
│                                                                            │
│  ┌─────────────────────────────────────────────────────────────────────┐  │
│  │  STILL FAILING? → L4 Database Rollback or L5 Disaster Recovery     │  │
│  └─────────────────────────────────────────────────────────────────────┘  │
│                                                                            │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 7. Rollback Communication Protocol

### 7.1 Communication Channels

| Severity | Slack | PagerDuty | Email | Phone | Post-Mortem |
|----------|-------|-----------|-------|-------|-------------|
| P0 (Auto-rollback) | Immediate | Immediate | 5 min | If >10 min | Required 24h |
| P1 (Semi-auto) | Immediate | 2 min | 5 min | If >15 min | Required 48h |
| P2 (Manual) | 5 min | 10 min | 15 min | No | Required 72h |
| P3 (Scheduled) | 15 min | No | 30 min | No | Optional |

### 7.2 Rollback Notification Template

```markdown
🚨 **ROLLBACK EXECUTED** 🚨

**Status:** {{status}}
**Environment:** {{environment}}
**Trigger:** {{trigger_type}}
**Time:** {{timestamp}}

**Details:**
- From Version: {{current_version}}
- To Version: {{rollback_target}}
- Duration: {{duration}}

**Reason:**
{{rollback_reason}}

**Impact:**
- Users Affected: {{affected_users}}
- Service Degradation: {{degradation_percentage}}%

**Next Steps:**
1. Monitor system stability
2. Investigate root cause
3. Schedule post-mortem

**Incident Link:** {{incident_url}}
```

---

## 8. Rollback Testing & Validation

### 8.1 Monthly Rollback Drill

```yaml
# .github/workflows/rollback-drill.yml
name: Monthly Rollback Drill

on:
  schedule:
    - cron: '0 2 1 * *'  # 1st of every month at 2 AM UTC
  workflow_dispatch:

jobs:
  rollback-drill:
    runs-on: ubuntu-latest
    environment: staging
    steps:
      - name: Deploy Test Change
        run: |
          # Deploy a harmless test change
          echo "// Test change $(date)" >> apps/web/src/test-marker.ts
          vercel --target=staging
          
      - name: Execute Test Rollback
        run: |
          # Time the rollback
          START_TIME=$(date +%s)
          vercel --rollback --target=staging
          END_TIME=$(date +%s)
          
          ROLLBACK_TIME=$((END_TIME - START_TIME))
          echo "Rollback completed in ${ROLLBACK_TIME} seconds"
          
          # Verify target < 5 minutes
          if [ $ROLLBACK_TIME -gt 300 ]; then
            echo "⚠️ Rollback took longer than 5 minutes"
          fi
          
      - name: Verify Functionality
        run: |
          bun run test:smoke --environment=staging
          
      - name: Report Results
        run: |
          curl -X POST ${{ secrets.SLACK_WEBHOOK }} \
            -d '{"text":"✅ Monthly rollback drill completed successfully"}'
```

### 8.2 Rollback Metrics

| Metric | Target | Alert Threshold |
|--------|--------|-----------------|
| Rollback Time (L2) | < 3 min | > 5 min |
| Rollback Success Rate | > 99% | < 95% |
| False Positive Rate | < 5% | > 10% |
| Time to Detect Issue | < 2 min | > 5 min |
| Time to Rollback Decision | < 5 min | > 10 min |

---

## 9. Compliance Considerations

### 9.1 HIPAA Compliance

| Requirement | Rollback Implementation |
|-------------|------------------------|
| Access Control (§164.312(a)) | Rollback actions require authenticated authorization |
| Audit Controls (§164.312(b)) | All rollbacks logged with actor, timestamp, reason |
| Integrity (§164.312(c)(1)) | Rollback verification ensures data consistency |
| Person Authentication | Rollback API requires MFA for manual triggers |

### 9.2 Rollback Audit Log Schema

```sql
-- Table: rollback_audit_log
CREATE TABLE rollback_audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    timestamp TIMESTAMPTZ DEFAULT now(),
    environment TEXT NOT NULL,
    rollback_type TEXT NOT NULL, -- 'automatic', 'manual', 'scheduled'
    rollback_level INTEGER NOT NULL, -- 1-5
    
    -- Target information
    from_version TEXT NOT NULL,
    to_version TEXT NOT NULL,
    
    -- Trigger information
    trigger_type TEXT NOT NULL, -- 'error_rate', 'latency', 'manual', etc.
    trigger_details JSONB,
    
    -- Actor information
    initiated_by TEXT NOT NULL,
    automated BOOLEAN DEFAULT false,
    
    -- Reasoning
    reason TEXT NOT NULL,
    incident_id TEXT,
    
    -- Outcome
    status TEXT NOT NULL, -- 'initiated', 'completed', 'failed', 'reverted'
    duration_seconds INTEGER,
    
    -- Compliance
    hipaa_relevant BOOLEAN DEFAULT false,
    phi_accessed BOOLEAN DEFAULT false,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE rollback_audit_log ENABLE ROW LEVEL SECURITY;

-- Only service role can write
CREATE POLICY service_role_write ON rollback_audit_log
    FOR ALL TO service_role USING (true) WITH CHECK (true);
```

---

## Document Control

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-02-27 | DevSecOps Team | Initial rollback procedures |

**Review Schedule:** Monthly  
**Next Review:** 2026-03-27  
**Owner:** SRE & DevOps Team

**Rollback Command Quick Reference:**
```bash
# Application rollback
vercel --rollback

# Database rollback
supabase migration revert

# Feature flag kill switch
bun run features:disable --pattern="new-feature"

# Emergency hotline
PagerDuty: +1-XXX-XXX-XXXX
Slack: #incidents
```
