# Paging Routes and Escalation Policy
## Khanect Omni Health - Phase 09: Observability and Incident Baseline

**Document ID:** EVID-P09-sre-paging-routes-20260227  
**Version:** 1.0.0  
**Target:** BLR1 DOKS Cluster  
**Last Updated:** 2026-02-27  
**Owner:** SRE Team  
**Review Cycle:** Quarterly  

---

## Table of Contents

1. [Severity Definitions](#1-severity-definitions)
2. [On-Call Rotations](#2-on-call-rotations)
3. [Notification Channels](#3-notification-channels)
4. [Escalation Matrix](#4-escalation-matrix)
5. [Routing Configuration](#5-routing-configuration)
6. [Contact Information](#6-contact-information)
7. [Schedule Management](#7-schedule-management)

---

## 1. Severity Definitions

### P1 (Critical) 🔴

**Definition:** Complete service outage, data loss, security breach, or patient safety impact

**Response Time SLA:** 15 minutes  
**Resolution Target:** 1 hour  
**Postmortem Due:** Within 24 hours

**Examples:**
- Supabase database unreachable
- Authentication service completely down
- Patient data inaccessible
- Security breach detected
- FHIR/ABDM integration down (affecting patient care)
- All API endpoints returning 5xx errors
- Data corruption detected
- Ransomware or unauthorized access

**Business Impact:**
- Patient care disruption
- Revenue loss > ₹10L/hour
- Regulatory compliance risk
- SLA breach penalties

---

### P2 (High) 🟠

**Definition:** Degraded performance, partial outage, or significant functionality impact

**Response Time SLA:** 30 minutes  
**Resolution Target:** 4 hours  
**Postmortem Due:** Within 48 hours

**Examples:**
- High error rate (>5% for 5 minutes)
- API latency >2 seconds (p95)
- Database connection pool exhaustion
- Single AZ failure (other AZs operational)
- Backup failures
- Mobile API sync issues
- ABDM integration degraded

**Business Impact:**
- User experience degradation
- Staff workflow disruption
- Revenue impact ₹1-10L/hour

---

### P3 (Medium) 🟡

**Definition:** Non-critical issues with limited business impact

**Response Time SLA:** 4 hours (business hours)  
**Resolution Target:** 24 hours  
**Postmortem Due:** Optional, within 1 week

**Examples:**
- Elevated error rates (<5%)
- Disk usage >80%
- Non-critical certificate expiry (30 days)
- Memory pressure warnings
- Single pod restarts (not crash looping)
- Log volume approaching limits

**Business Impact:**
- Minimal user impact
- Potential future risk
- No immediate revenue impact

---

### P4 (Low) 🟢

**Definition:** Cosmetic issues, monitoring gaps, or maintenance items

**Response Time SLA:** Next business day  
**Resolution Target:** 1 week  
**Postmortem Due:** Not required

**Examples:**
- Missing dashboard panels
- Log format inconsistencies
- Documentation gaps
- Minor UI glitches
- Metric collection gaps
- Certificate expiry >60 days

**Business Impact:**
- No direct business impact
- Technical debt accumulation

---

## 2. On-Call Rotations

### Primary On-Call Rotation

**Rotation Period:** 1 week (Monday 00:00 IST to Sunday 23:59 IST)  
**Handoff Time:** Monday 09:00 IST  
**Timezone:** IST (Asia/Kolkata) - UTC+5:30

#### Current Schedule Template

| Week | Primary On-Call | Secondary On-Call | Shadow (Optional) |
|------|-----------------|-------------------|-------------------|
| W1 | SRE-1 | SRE-2 | SRE-3 |
| W2 | SRE-2 | SRE-3 | SRE-1 |
| W3 | SRE-3 | SRE-1 | SRE-2 |
| W4 | SRE-1 | SRE-2 | SRE-3 |

**Team Composition:**
- **SRE-1:** Lead SRE Engineer (Senior)
- **SRE-2:** Platform Engineer (Mid-Level)
- **SRE-3:** DevOps Engineer (Mid-Level)

### Follow-the-Sun Coverage (Future)

For 24/7 coverage without night shifts (when team expands):

| Timezone | Coverage Hours (IST) | Team |
|----------|---------------------|------|
| IST (India) | 06:00 - 15:00 | India SRE Team |
| CET (Europe) | 15:00 - 00:00 | EU SRE Team |
| PST (US West) | 00:00 - 09:00 | US SRE Team |

**Current Status:** Single timezone (IST) with 24/7 on-call  
**Transition Plan:** Evaluate follow-the-sun when team reaches 6+ members

### On-Call Responsibilities

#### Primary On-Call
- First responder for all P1 and P2 alerts
- Acknowledge alerts within SLA timeframes
- Lead incident response for assigned incidents
- Communicate status updates every 30 minutes for P1
- Coordinate with secondary if escalation needed
- Create postmortems for P1/P2 incidents
- Update incident status in PagerDuty and Slack

#### Secondary On-Call
- Backup for primary (escalation point)
- Support for complex incidents
- Handle incidents if primary is unavailable
- Review primary's incident handling
- Available within 30 minutes for P1 escalations

#### Shadow (Optional)
- Learn on-call procedures
- Observe incident response
- Handle low-priority items under supervision
- Training rotation for new team members

---

## 3. Notification Channels

### Channel by Severity

| Severity | PagerDuty | Phone Call | SMS | Slack | Email |
|----------|-----------|------------|-----|-------|-------|
| **P1** | ✅ Immediate | ✅ Yes | ✅ Yes | ✅ #alerts-p1-critical | ✅ oncall-critical@ |
| **P2** | ✅ Yes | ❌ No | ✅ Yes | ✅ #alerts-p2-high | ✅ oncall-high@ |
| **P3** | ❌ No | ❌ No | ❌ No | ✅ #alerts-p3-medium | ✅ oncall-medium@ |
| **P4** | ❌ No | ❌ No | ❌ No | ✅ #alerts-p4-low (Biz hrs) | ✅ oncall-low@ |

### Notification Details

#### P1 (Critical) - Immediate Response

**PagerDuty:**
- High urgency notification
- Push notification + SMS + Phone call
- Escalation policy: Primary (15 min) → Secondary (5 min) → Manager (5 min) → Director (5 min)
- Total escalation time: 30 minutes

**Slack:**
- Channel: `#alerts-p1-critical`
- @channel mention for all P1 alerts
- Auto-create incident channel
- Bot integration for status updates

**Phone/SMS:**
- Primary on-call receives phone call + SMS
- Secondary receives SMS
- Escalation chain receives calls if not acknowledged

#### P2 (High) - Urgent Response

**PagerDuty:**
- Low urgency notification
- Push + SMS
- Escalation policy: Primary (30 min) → Secondary (15 min) → Manager (15 min)

**Slack:**
- Channel: `#alerts-p2-high`
- @here mention
- Thread-based discussion

#### P3 (Medium) - Standard Response

**Slack:**
- Channel: `#alerts-p3-medium`
- Regular notification (no @mention)
- Business hours only

#### P4 (Low) - Business Hours

**Slack:**
- Channel: `#alerts-p4-low`
- No notifications outside 09:00-18:00 IST

### Slack Channel Structure

```
#alerts-p1-critical    - P1 Critical incidents (24/7)
#alerts-p2-high        - P2 High priority (24/7)
#alerts-p3-medium      - P3 Medium priority (Biz hrs)
#alerts-p4-low         - P4 Low priority (Biz hrs)
#incidents-active      - Active incident coordination
#incidents-review      - Post-incident reviews
#on-call-handoffs      - Shift handoff notes
#sre-team             - General SRE communication
```

---

## 4. Escalation Matrix

### Standard Escalation Chain

```
┌─────────────────────────────────────────────────────────────────────┐
│                    ESCALATION PATH - P1 CRITICAL                     │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│   Alert Fires                                                        │
│       │                                                              │
│       ▼                                                              │
│   ┌─────────────────┐  Not Acknowledged (15 min)                     │
│   │  Primary On-Call │──────────────────────────────────┐             │
│   └─────────────────┘                                   │             │
│       │ (Acknowledged)                                  │             │
│       ▼                                                 ▼             │
│   Handle Incident                               ┌─────────────────┐    │
│       │                                         │ Secondary On-Call│   │
│       ▼                                         └─────────────────┘    │
│   Resolved                                              │              │
│       │                              Not Acknowledged (5 min)         │
│       ▼                                                 ▼              │
│   Postmortem                                    ┌─────────────────┐    │
│                                                 │  SRE Manager    │    │
│                                                 └─────────────────┘    │
│                                                             │          │
│                                          Not Acknowledged (5 min)      │
│                                                             ▼          │
│                                                  ┌─────────────────┐   │
│                                                  │  Engineering    │   │
│                                                  │    Director     │   │
│                                                  └─────────────────┘   │
│                                                             │          │
│                                          Not Acknowledged (5 min)      │
│                                                             ▼          │
│                                                  ┌─────────────────┐   │
│                                                  │     CTO         │   │
│                                                  └─────────────────┘   │
│                                                                          │
└─────────────────────────────────────────────────────────────────────┘
```

### Escalation Timeframes

| Level | Role | P1 Escalation Time | P2 Escalation Time |
|-------|------|-------------------|-------------------|
| L0 | Primary On-Call | Immediate | Immediate |
| L1 | Secondary On-Call | +15 min | +30 min |
| L2 | SRE Manager | +20 min | +45 min |
| L3 | Engineering Director | +25 min | +60 min |
| L4 | CTO | +30 min | N/A |

### Special Escalation Scenarios

#### Security Incident Escalation

| Level | Contact | Timeframe | Condition |
|-------|---------|-----------|-----------|
| L0 | Security On-Call | Immediate | Any P1 security alert |
| L1 | CISO | +15 min | Data breach suspected |
| L2 | CEO + Legal | +30 min | Confirmed data breach |
| L3 | Board + PR | +2 hours | Public disclosure needed |

#### Patient Safety Incident

| Level | Contact | Timeframe | Condition |
|-------|---------|-----------|-----------|
| L0 | Clinical On-Call | Immediate | Patient care affected |
| L1 | CMO (Chief Medical Officer) | +15 min | Multiple patients affected |
| L2 | CEO + Regulatory | +30 min | Regulatory reporting required |

### Manual Escalation Triggers

Escalate immediately (bypass timeframes) if:
- Primary on-call is unreachable (no response to any channel)
- Incident scope expands beyond initial assessment
- Patient safety is at risk
- Data breach is confirmed
- Regulatory compliance issue identified
- Media attention likely
- Revenue impact exceeds ₹50L/hour

---

## 5. Routing Configuration

### Alertmanager Route Tree

```
root-route (default-receiver)
│
├── severity=p1 ────────────────────────────────► p1-critical-page
│   ├── category=security ──────────────────────► p1-security-page
│   └── category=patient-safety ────────────────► p1-clinical-page
│
├── severity=p2 ────────────────────────────────► p2-high-notify
│
├── severity=p3 ────────────────────────────────► p3-medium-notify
│   │
│   └── active_time_intervals: business-hours
│
├── severity=p4 ────────────────────────────────► p4-low-notify
│   │
│   └── active_time_intervals: business-hours
│
└── service-specific routes (continue: true)
    ├── service=database ───────────────────────► database-team
    ├── service=auth ───────────────────────────► auth-team
    ├── service=abdm|fhir ──────────────────────► integration-team
    └── service=mobile-api ─────────────────────► mobile-team
```

### Routing Examples

| Alert | Labels | Routes To |
|-------|--------|-----------|
| SupabaseDown | severity=p1, service=database | p1-critical-page + database-team |
| AuthServiceDown | severity=p1, service=auth | p1-critical-page + auth-team |
| HighErrorRate | severity=p2, service=api | p2-high-notify |
| DiskSpaceWarning | severity=p3, service=node | p3-medium-notify |
| CertificateExpiring | severity=p4, service=tls | p4-low-notify (biz hrs) |
| SecurityBreach | severity=p1, category=security | p1-security-page |

---

## 6. Contact Information

### On-Call Team

| Role | Name | PagerDuty | Phone | Slack |
|------|------|-----------|-------|-------|
| Primary On-Call | Rotation Based | oncall-primary | +91-XXXXX-XXXXX | @oncall-primary |
| Secondary On-Call | Rotation Based | oncall-secondary | +91-XXXXX-XXXXX | @oncall-secondary |
| SRE Manager | TBD | sre-manager | +91-XXXXX-XXXXX | @sre-manager |

### Escalation Contacts

| Role | Name | Phone | Email | Slack |
|------|------|-------|-------|-------|
| Engineering Director | TBD | +91-XXXXX-XXXXX | director@khanect.health | @eng-director |
| CTO | TBD | +91-XXXXX-XXXXX | cto@khanect.health | @cto |
| Security On-Call | Rotation Based | +91-XXXXX-XXXXX | security-oncall@khanect.health | @security-oncall |
| CISO | TBD | +91-XXXXX-XXXXX | ciso@khanect.health | @ciso |
| CMO | TBD | +91-XXXXX-XXXXX | cmo@khanect.health | @cmo |

### Vendor Contacts

| Vendor | Support Channel | Emergency Contact | Escalation Path |
|--------|----------------|-------------------|-----------------|
| DigitalOcean | Support Ticket | +1-XXX-XXX-XXXX | Enterprise Support |
| Supabase | Support Portal | support@supabase.com | Enterprise Plan |
| PagerDuty | Support Portal | +1-XXX-XXX-XXXX | Premium Support |
| DataDog | Support Portal | N/A | Pro Support |
| Cloudflare | Support Portal | N/A | Enterprise |

---

## 7. Schedule Management

### PagerDuty Configuration

**Schedule ID:** `khanect-oncall-primary`  
**Escalation Policy ID:** `khanect-escalation-policy`  
**Service IDs:**
- `khanect-p1-critical`
- `khanect-p2-high`
- `khanect-security-incidents`

### Schedule Override Process

1. **Planned Override:**
   - Request override at least 24 hours in advance
   - Post in #on-call-handoffs channel
   - Get approval from affected on-call engineer
   - Update PagerDuty schedule

2. **Emergency Override:**
   - Contact SRE Manager immediately
   - Manager coordinates coverage
   - Document reason in incident log

3. **Vacation/Time Off:**
   - Block dates in PagerDuty at least 1 week in advance
   - Ensure coverage is arranged
   - Update team calendar

### On-Call Handoff Checklist

**Outgoing On-Call:**
- [ ] Review all active incidents
- [ ] Document any ongoing issues
- [ ] Note any near-misses or concerns
- [ ] Update runbooks if gaps found
- [ ] Post handoff notes in #on-call-handoffs

**Incoming On-Call:**
- [ ] Review handoff notes
- [ ] Check active incidents
- [ ] Verify alert channels are working
- [ ] Acknowledge PagerDuty handoff notification
- [ ] Confirm contact information is current

### Metrics and Review

**Monthly On-Call Metrics:**
- Total alerts by severity
- Average time to acknowledge (MTTA)
- Average time to resolve (MTTR)
- Number of escalations
- On-call load distribution
- Alert fatigue indicators

**Quarterly Review:**
- Rotation effectiveness
- Escalation policy adjustments
- Coverage gaps
- Team feedback
- Schedule optimization

---

## Appendices

### A. Quick Reference Card

```
┌────────────────────────────────────────────────────────────────┐
│              ON-CALL QUICK REFERENCE                           │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  SEVERITY LEVELS:                                              │
│  P1 (Critical)  → 15 min response  → Phone + Page + Slack     │
│  P2 (High)      → 30 min response  → Page + Slack             │
│  P3 (Medium)    → 4 hr response    → Slack (business hours)   │
│  P4 (Low)       → Next day         → Slack (business hours)   │
│                                                                │
│  KEY CHANNELS:                                                 │
│  #alerts-p1-critical  - Critical incidents                    │
│  #incidents-active    - Active incident coordination          │
│  #on-call-handoffs    - Shift transitions                     │
│                                                                │
│  ESCALATION:                                                   │
│  Primary → Secondary (+15min) → Manager (+20min)              │
│                                                                │
│  IMPORTANT NUMBERS:                                            │
│  PagerDuty: https://khanect.pagerduty.com                      │
│  Incident Bridge: https://meet.khanect.health/incident-bridge │
│  Runbooks: https://wiki.khanect.health/runbooks               │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

### B. Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0.0 | 2026-02-27 | SRE Team | Initial version |

---

**END OF DOCUMENT**
