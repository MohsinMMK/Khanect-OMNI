# Postmortem Template
## Khanect Omni Health - Incident Retrospective

**Document Classification:** Internal - Engineering  
**Template Version:** 1.0.0  
**Last Updated:** 2026-02-27  

---

<!-- 
INSTRUCTIONS FOR USING THIS TEMPLATE:
1. Copy this template for each incident requiring a postmortem
2. Rename file: postmortem-INC-[ID]-[YYYY-MM-DD].md
3. Fill in all sections completely
4. Share with all relevant stakeholders
5. Schedule review meeting within due date
6. Track action items to completion

REMEMBER: This is a BLAMELESS postmortem. Focus on system improvements,
not individual fault. Never use names to assign blame.
-->

---

## Postmortem Header

| Field | Value |
|-------|-------|
| **Postmortem ID** | PM-[INCIDENT-ID]-[YYYYMMDD] |
| **Incident ID** | INC-2026-02-27-001 |
| **Incident Date** | YYYY-MM-DD |
| **Severity** | P1 / P2 / P3 |
| **Incident Duration** | HH:MM:SS |
| **Detection Time** | HH:MM IST |
| **Resolution Time** | HH:MM IST |
| **Time to Detect** | HH:MM |
| **Time to Resolve** | HH:MM |
| **Postmortem Due** | YYYY-MM-DD |
| **Postmortem Author** | [Name] |
| **Incident Commander** | [Name] |
| **Review Meeting** | Scheduled: YYYY-MM-DD HH:MM IST |

---

## Executive Summary (TL;DR)

### One-Sentence Summary
<!-- Describe the incident in one sentence that anyone could understand -->
[Example: A configuration change caused the patient data API to return 503 errors for 45 minutes, affecting all web and mobile users.]

### Impact Overview
<!-- High-level summary of what was affected -->
- **Services Affected:** [List services]
- **Users Affected:** [Number or percentage]
- **Data Impact:** [Any data loss/corruption?]
- **Financial Impact:** [Revenue loss if applicable]
- **SLA Impact:** [SLA breach?]

### Root Cause (One Line)
<!-- The fundamental cause, not just the trigger -->
[Example: Database connection pool was exhausted due to a connection leak introduced in v2.3.1]

### Resolution
<!-- How was the incident resolved? -->
[Example: Rolled back to v2.3.0 and restarted connection pool, then applied hotfix v2.3.2]

---

## Timeline

<!-- 
Minute-by-minute account of the incident.
Be precise with timestamps. Include:
- Detection time
- Key actions taken
- External communications
- When symptoms appeared/disappeared
-->

### Pre-Incident

| Time (IST) | Event | Notes |
|------------|-------|-------|
| HH:MM | [Event before incident] | [Context] |

### Incident Timeline

| Time (IST) | Event | Actor | Notes |
|------------|-------|-------|-------|
| 14:32 | Deployment v2.3.1 completed | Deployment Bot | New version with auth optimization |
| 14:35 | Alert: HighErrorRate triggered | Alertmanager | 5% error rate detected |
| 14:36 | On-call engineer acknowledged | @oncall-primary | PagerDuty acknowledgment |
| 14:38 | Investigation started | @oncall-primary | Checked application logs |
| 14:42 | Error rate increased to 15% | Monitoring | Degradation accelerating |
| 14:45 | Decision to rollback | @oncall-primary | Identified deployment correlation |
| 14:47 | Rollback initiated | @oncall-primary | kubectl rollout undo |
| 14:50 | Error rate decreasing | Monitoring | Rollback taking effect |
| 14:55 | Error rate returned to normal | Monitoring | <1% error rate |
| 14:58 | Incident declared resolved | @oncall-primary | Monitoring stable |
| 15:05 | Postmortem template created | @oncall-primary | Documentation started |

### Post-Incident

| Time (IST) | Event | Notes |
|------------|-------|-------|
| HH:MM | [Follow-up actions] | [Details] |

---

## Root Cause Analysis

### Trigger Event
<!-- What started the incident? -->
[Example: Deployment of v2.3.1 which included a new authentication middleware]

### Contributing Factors
<!-- What conditions allowed the incident to occur? -->
1. [Factor 1: e.g., Insufficient connection pool testing in staging]
2. [Factor 2: e.g., Connection pool size was at 80% capacity during normal operations]
3. [Factor 3: e.g., No circuit breaker for database connections]

### The Five Whys

**Problem:** [Service was down / Data was corrupted / etc.]

| Why | Answer |
|-----|--------|
| **Why 1:** Why did [the problem] happen? | [Answer] |
| **Why 2:** Why did [answer to why 1] happen? | [Answer] |
| **Why 3:** Why did [answer to why 2] happen? | [Answer] |
| **Why 4:** Why did [answer to why 3] happen? | [Answer] |
| **Why 5:** Why did [answer to why 4] happen? (Root Cause) | [Answer] |

**Root Cause Summary:**
[2-3 sentences summarizing the fundamental issue that needs to be addressed]

### Technical Deep Dive
<!-- Detailed technical explanation for engineering audience -->

```
[Provide detailed technical explanation here]

Include:
- Architecture diagrams if helpful
- Code snippets (sanitized)
- Log excerpts
- Metrics/graphs references
- Configuration details
```

---

## Impact Assessment

### Service Impact

| Service | Impact | Duration | Severity |
|---------|--------|----------|----------|
| Web Application | Degraded performance | 23 minutes | High |
| Mobile API | Intermittent failures | 23 minutes | High |
| Patient Portal | Unavailable | 15 minutes | Critical |
| Staff Dashboard | Degraded | 23 minutes | High |
| Database | High load | 30 minutes | Medium |

### User Impact

| User Type | Affected | Impact Description |
|-----------|----------|-------------------|
| Patients (Web) | ~2,500 | Could not book appointments for 15 min |
| Patients (Mobile) | ~1,800 | Sync failures, slow load times |
| Doctors | ~150 | Delayed access to patient records |
| Admin Staff | ~75 | Billing operations delayed |

### Data Impact

| Aspect | Status | Details |
|--------|--------|---------|
| Data Loss | None | No data was lost |
| Data Corruption | None | No corruption detected |
| Stale Data | Yes | Mobile sync delayed by 30 min |
| Audit Trail | Complete | All actions logged |

### Business Impact

| Metric | Value | Notes |
|--------|-------|-------|
| Estimated Revenue Impact | ₹0 | No transactions failed |
| SLA Breach | Yes | 99.9% availability target missed |
| Customer Complaints | 12 | Via support chat |
| Support Tickets | 8 | Created during incident |
| Reputational Risk | Low | Quick resolution, no data loss |

### Compliance Impact

| Regulation | Impact | Notes |
|------------|--------|-------|
| DPDP (India) | None | No personal data breach |
| HIPAA | None | No PHI exposed |
| ISO 27001 | None | Within acceptable downtime |
| SOC 2 | Minor | Documented in availability metrics |

---

## Response Evaluation

### What Went Well ✅

| Item | Description |
|------|-------------|
| Fast Detection | Alertmanager detected issue within 3 minutes of onset |
| Quick Rollback | Rollback decision made within 10 minutes |
| Clear Communication | Regular updates posted to status page |
| Monitoring | Metrics clearly showed correlation with deployment |
| [Add more...] | |

### What Could Have Gone Better ⚠️

| Item | Description | Impact |
|------|-------------|--------|
| Detection Gap | Connection pool exhaustion not directly monitored | Could have prevented customer impact |
| Longer Recovery | Rollback took 8 minutes to complete | Extended impact duration |
| Missing Runbook | No specific runbook for connection pool issues | Delayed initial response |
| Staging Gap | Issue not caught in staging | Connection pool usage different in prod |
| [Add more...] | | |

### Metrics

| Metric | Target | Actual | Status |
|--------|--------|--------|--------|
| Time to Detect (TTD) | <5 min | 3 min | ✅ Met |
| Time to Acknowledge (TTA) | <15 min (P1) | 1 min | ✅ Met |
| Time to Mitigate (TTM) | <30 min (P1) | 12 min | ✅ Met |
| Time to Resolve (TTR) | <60 min (P1) | 23 min | ✅ Met |
| Time to Postmortem | <24h (P1) | [TBD] | ⏳ Pending |

---

## Action Items

### Immediate (This Week)

| ID | Action | Owner | Due Date | Priority | Status |
|----|--------|-------|----------|----------|--------|
| A1 | Add connection pool saturation alert | @sre-team | YYYY-MM-DD | P1 | ⬜ |
| A2 | Update rollback procedure to include connection pool restart | @sre-team | YYYY-MM-DD | P2 | ⬜ |
| A3 | Create runbook for database connection issues | @sre-team | YYYY-MM-DD | P2 | ⬜ |

### Short-Term (This Month)

| ID | Action | Owner | Due Date | Priority | Status |
|----|--------|-------|----------|----------|--------|
| A4 | Implement connection pool monitoring dashboard | @sre-team | YYYY-MM-DD | P2 | ⬜ |
| A5 | Add circuit breaker for database connections | @backend-team | YYYY-MM-DD | P1 | ⬜ |
| A6 | Improve staging environment connection pool size parity | @platform-team | YYYY-MM-DD | P2 | ⬜ |
| A7 | Load test with production-like connection patterns | @qa-team | YYYY-MM-DD | P2 | ⬜ |

### Long-Term (This Quarter)

| ID | Action | Owner | Due Date | Priority | Status |
|----|--------|-------|----------|----------|--------|
| A8 | Evaluate connection pool auto-scaling | @sre-team | YYYY-MM-DD | P3 | ⬜ |
| A9 | Implement chaos engineering for connection failures | @sre-team | YYYY-MM-DD | P3 | ⬜ |
| A10 | Review all resource pool limits across services | @sre-team | YYYY-MM-DD | P3 | ⬜ |

---

## Lessons Learned

### Technical Lessons

1. **Lesson:** [What we learned about our systems]
   - **Context:** [When/where this was observed]
   - **Application:** [How we'll apply this knowledge]

2. **Lesson:** [Another technical lesson]
   - **Context:** [Details]
   - **Application:** [Action items]

### Process Lessons

1. **Lesson:** [What we learned about our processes]
   - **Context:** [When this was observed]
   - **Application:** [Process changes]

### Cultural Lessons

1. **Lesson:** [Team dynamics, communication, etc.]
   - **Context:** [Situation]
   - **Application:** [Changes to make]

---

## Blameless Culture

### Our Commitment

This postmortem follows our blameless culture principles:

> **"We believe that human error is a symptom of a system problem, not a cause. 
> We focus on fixing the system, not the person."**

### What "Blameless" Means Here

| ✅ We DO | ❌ We DON'T |
|----------|-------------|
| Focus on systemic issues | Point fingers at individuals |
| Ask "How did the system allow this?" | Ask "Who caused this?" |
| Assume everyone did their best | Assume negligence |
| Look for process improvements | Look for people to blame |
| Share responsibility for fixes | Assign blame for punishment |
| Encourage honest reporting | Create fear of mistakes |

### Team Kudos

<!-- Recognize good work during the incident -->

- **[Team/Person]:** [What they did well]
  - *Example: Quick identification of deployment correlation*
  
- **[Team/Person]:** [What they did well]
  - *Example: Clear communication to stakeholders*

---

## Appendix A: Supporting Evidence

### Logs

```
[Key log entries that help tell the story]

14:35:12 ERROR [api-7d9f4b8c5-xv2p4] Database connection pool exhausted
14:35:15 WARN  [api-7d9f4b8c5-xv2p4] Waiting for available connection (timeout in 30s)
14:35:30 ERROR [api-7d9f4b8c5-xv2p4] Connection timeout - rejecting request
```

### Metrics

| Time | Error Rate | Latency (p95) | DB Connections |
|------|------------|---------------|----------------|
| 14:30 | 0.1% | 120ms | 45/100 |
| 14:35 | 5.2% | 2,500ms | 100/100 |
| 14:40 | 15.8% | 5,000ms | 100/100 |
| 14:47 | 12.1% | 4,200ms | 98/100 |
| 14:50 | 3.2% | 1,800ms | 75/100 |
| 14:55 | 0.3% | 450ms | 52/100 |

### Screenshots
<!-- Link to relevant dashboards, alerts, etc. -->
- [Grafana Dashboard - Error Rate Spike](link)
- [PagerDuty Incident Timeline](link)
- [Deployment Log](link)

---

## Appendix B: Related Information

### Similar Past Incidents

| Incident ID | Date | Similarity | Reference |
|-------------|------|------------|-----------|
| INC-2026-01-15 | 2026-01-15 | Connection pool issue | [Link] |
| INC-2025-11-03 | 2025-11-03 | Deployment rollback | [Link] |

### Related Documentation

- [Connection Pool Configuration Guide](link)
- [Database Performance Runbook](link)
- [Deployment Rollback Procedures](link)

### External References

- [PostgreSQL Connection Pooling Best Practices](link)
- [Related AWS/Azure/GCP incident reports](link)

---

## Approval and Review

### Review Meeting Attendees

| Role | Name | Attended | Feedback |
|------|------|----------|----------|
| Incident Commander | [Name] | ⬜ | |
| Technical Lead | [Name] | ⬜ | |
| SRE Manager | [Name] | ⬜ | |
| Engineering Manager | [Name] | ⬜ | |
| Product Manager | [Name] | ⬜ | |
| [Other stakeholders] | [Name] | ⬜ | |

### Sign-off

| Role | Name | Signature | Date |
|------|------|-----------|------|
| Postmortem Author | [Name] | _____________ | YYYY-MM-DD |
| SRE Manager | [Name] | _____________ | YYYY-MM-DD |
| Engineering Director | [Name] | _____________ | YYYY-MM-DD (for P1 only) |

### Distribution

- [ ] Posted to #incidents-review Slack channel
- [ ] Uploaded to incident documentation repository
- [ ] Added to monthly incident review deck
- [ ] Shared with all action item owners
- [ ] Archived in compliance system (if required)

---

## Postmortem Checklist

### Before Review Meeting

- [ ] All sections of this template completed
- [ ] Timeline verified with multiple sources
- [ ] Root cause analysis reviewed by technical peers
- [ ] Action items have clear owners and due dates
- [ ] No blame language used in document
- [ ] Supporting evidence attached

### During Review Meeting

- [ ] Timeline walked through with all attendees
- [ ] Root cause validated by subject matter experts
- [ ] Action items prioritized and committed
- [ ] Lessons learned discussed
- [ ] Process improvements identified

### After Review Meeting

- [ ] All feedback incorporated into postmortem
- [ ] Action items entered into tracking system (Jira/Linear)
- [ ] Postmortem published to appropriate channels
- [ ] Follow-up review scheduled for action items

---

## Quick Reference: Severity-Based Requirements

| Severity | Postmortem Due | Required Attendees | Director Approval |
|----------|---------------|-------------------|-------------------|
| **P1** | Within 24 hours | IC + Tech Lead + SRE Manager + EM + Optional: Director | Required |
| **P2** | Within 48 hours | IC + Tech Lead + SRE Manager + EM | Optional |
| **P3** | Within 1 week | IC + Tech Lead + EM | Not required |
| **P4** | Optional | IC + EM | Not required |

---

## Template Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0.0 | 2026-02-27 | SRE Team | Initial template based on industry best practices |

---

**END OF POSTMORTEM TEMPLATE**

---

### Postmortem Philosophy

> "Every incident is an unplanned investment in reliability. 
> The postmortem is how we cash that check."

**Remember:**
- ✅ Be thorough, but timely
- ✅ Focus on learning, not blame
- ✅ Make action items specific and trackable
- ✅ Share widely - others can learn too
- ✅ Follow up on action items

**Our Goal:** Make every mistake only once.
