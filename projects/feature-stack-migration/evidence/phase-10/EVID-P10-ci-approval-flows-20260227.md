# CI/CD Production Approval Flows

**Phase 10: Launch & Handoff**  
**Document ID:** EVID-P10-ci-approval-flows-20260227  
**Date:** 2026-02-27  
**Compliance:** HIPAA, DPDP Act 2023, ABDM  
**Classification:** Internal - Production Operations

---

## Executive Summary

This document defines the multi-stage approval workflows required for deploying Khanect Omni Health to production environments. Given the healthcare context handling PHI (Protected Health Information), all production deployments require explicit human approval with proper audit trails.

---

## 1. Approval Matrix

### 1.1 Environment-Specific Approvals

| Environment | Deployment Type | Approvers Required | Auto-Deploy | SLA |
|-------------|-----------------|-------------------|-------------|-----|
| **Development** | Every commit | None | ✅ Yes | Immediate |
| **Staging** | Every PR merge | 1 Engineer | ✅ Yes | < 5 min |
| **Production** | Release branch | 2 (1 Tech Lead + 1 Product Owner) | ❌ No | < 4 hrs |
| **Production Hotfix** | Emergency patch | 1 On-call Lead + Post-hoc Review | ⚠️ Conditional | < 30 min |
| **DR Site** | Failover only | 1 SRE Lead + 1 Security Lead | ❌ No | < 2 hrs |

### 1.2 Role-Based Approval Authority

| Role | Dev | Staging | Production | Hotfix | Notes |
|------|-----|---------|------------|--------|-------|
| Junior Developer | ✅ | ❌ | ❌ | ❌ | Can deploy to dev only |
| Senior Developer | ✅ | ✅ | ❌ | ❌ | Can merge to staging |
| Tech Lead | ✅ | ✅ | ✅ | ✅ | Primary production approver |
| Product Owner | ❌ | ❌ | ✅ | ✅ | Business approval required |
| Security Lead | ❌ | ❌ | ✅ | ✅ | Security sign-off |
| SRE Lead | ✅ | ✅ | ✅ | ✅ | Infrastructure approval |
| CISO | ❌ | ❌ | ✅ | ✅ | High-risk changes only |

---

## 2. Production Deployment Approval Workflow

### 2.1 Pre-Approval Requirements

Before requesting production approval, the following must be verified:

```
┌─────────────────────────────────────────────────────────────────┐
│                    PRE-APPROVAL CHECKLIST                        │
├─────────────────────────────────────────────────────────────────┤
│ ☐ Security scan passed (SAST, SCA, Secrets)                     │
│ ☐ All automated tests passing (unit, integration, e2e)          │
│ ☐ Performance benchmarks within acceptable thresholds           │
│ ☐ Database migrations reviewed and tested in staging            │
│ ☐ Rollback plan documented and tested                           │
│ ☐ Feature flags configured for gradual rollout                  │
│ ☐ Monitoring and alerting configured for new features           │
│ ☐ Documentation updated (API docs, runbooks)                    │
│ ☐ HIPAA/DPDP compliance review completed                        │
│ ☐ Change Advisory Board (CAB) notified (if major change)        │
└─────────────────────────────────────────────────────────────────┘
```

### 2.2 Approval Request Process

#### Step 1: Create Release Candidate
```bash
# Release manager creates release branch
git checkout -b release/v1.x.x develop

# Update version and changelog
bun run version:bump minor

# Push for CI validation
git push origin release/v1.x.x
```

#### Step 2: Staging Validation (Automated)
- CI pipeline runs full test suite
- Security gates execute
- Staging deployment automatic
- Smoke tests execute

#### Step 3: Production Approval Request

**GitHub Environment Protection Rule:**
```yaml
# .github/workflows/deploy-production.yml
environment: production
concurrency: production
```

**Approval Request Template:**
```markdown
## Production Deployment Request

**Release:** v1.x.x
**Requester:** @developer-name
**Requested:** YYYY-MM-DD HH:MM IST

### Changes Summary
- [List key changes]
- [Link to changelog]

### Risk Assessment
- [ ] Low Risk - Bug fixes only
- [ ] Medium Risk - New features with feature flags
- [ ] High Risk - Breaking changes or infrastructure updates

### Testing Evidence
- Staging URL: https://staging.khanect.health
- Test Results: [Link to CI run]
- Security Scan: [Link to report]

### Rollback Plan
- Previous version: v1.x.x-1
- Rollback command: `vercel --rollback`
- Estimated rollback time: 5 minutes

### Approvers Required
- [ ] @tech-lead (Technical)
- [ ] @product-owner (Business)
```

#### Step 4: Approval SLA

| Stage | Maximum Response Time | Escalation Path |
|-------|----------------------|-----------------|
| Initial Request | 4 hours | Auto-escalate to Engineering Manager |
| First Approval | 2 hours | Auto-escalate to VP Engineering |
| Second Approval | 2 hours | Auto-escalate to CTO |
| No Response | 8 hours | Deployment blocked until business hours |

### 2.3 Approval Execution

**GitHub Actions Configuration:**
```yaml
jobs:
  deploy-production:
    environment:
      name: production
      url: https://khanect.health
    steps:
      - name: Verify Dual Approval
        run: |
          # Custom verification logic
          echo "Verifying required approvers..."
          
      - name: Deploy to Production
        run: vercel --prod --token=${{ secrets.VERCEL_TOKEN }}
        
      - name: Post-Deployment Verification
        run: |
          bun run test:smoke:production
          bun run test:e2e:production
```

---

## 3. Emergency Hotfix Approval

### 3.1 Hotfix Criteria

A deployment qualifies as an emergency hotfix if:
- 🚨 **P0:** Production outage affecting all users
- 🔒 **Security:** Active security vulnerability being exploited
- 🏥 **Compliance:** Immediate regulatory compliance issue
- 💰 **Financial:** Significant revenue impact

### 3.2 Hotfix Process

```
┌─────────────────────────────────────────────────────────────────┐
│                     HOTFIX APPROVAL FLOW                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  1. INCIDENT DECLARED                                           │
│     └── On-call engineer creates incident in PagerDuty          │
│                                                                  │
│  2. HOTFIX BRANCH CREATED                                       │
│     └── git checkout -b hotfix/INCIDENT-XXX main                │
│                                                                  │
│  3. SKIP NORMAL GATES (with justification)                      │
│     └── Document why in incident channel                        │
│                                                                  │
│  4. SINGLE APPROVER (On-call Lead)                              │
│     └── Emergency deployment approved                           │
│                                                                  │
│  5. DEPLOY TO PRODUCTION                                        │
│     └── Monitor continuously                                    │
│                                                                  │
│  6. POST-INCIDENT REVIEW (within 24 hours)                      │
│     └── Retrospective required                                  │
│     └── Formal approval retroactive                             │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 3.3 Hotfix Approval Template

```markdown
## 🚨 EMERGENCY HOTFIX APPROVAL

**Incident:** INCIDENT-XXX
**Severity:** P0 / P1
**Requested by:** @oncall-engineer
**Time:** YYYY-MM-DD HH:MM IST

### Issue Description
[Clear description of the production issue]

### Fix Summary
[What is being changed and why]

### Risk of NOT Deploying
[Business/technical impact of waiting]

### Testing Performed
- [ ] Unit tests pass
- [ ] Fix verified in staging (if applicable)
- [ ] Rollback plan confirmed

### Approval
- [ ] @oncall-lead (Immediate approval for deploy)

### Post-Deployment
- [ ] Incident resolved
- [ ] Monitoring confirms stability
- [ ] Retrospective scheduled
```

---

## 4. Audit Trail Requirements

### 4.1 Approval Logging

All approvals must be logged with:

| Field | Required | Source |
|-------|----------|--------|
| Approver Identity | ✅ | GitHub Username + SSO |
| Approval Timestamp | ✅ | UTC with IST conversion |
| Approval Context | ✅ | PR URL + Commit SHA |
| Justification | ✅ | Free text + Template |
| IP Address | ✅ | GitHub Actions runner |
| Two-Factor Verified | ✅ | GitHub 2FA status |

### 4.2 Audit Log Storage

```yaml
# Audit log destinations
primary: 
  type: Supabase
  table: deployment_approvals
  retention: 7 years  # HIPAA requirement

secondary:
  type: S3
  bucket: khanect-audit-logs
  encryption: AES-256
  
tertiary:
  type: SIEM
  destination: Splunk
  real_time: true
```

### 4.3 Sample Approval Log Entry

```json
{
  "id": "apr_2l8m3n4o5p6q",
  "timestamp": "2026-02-27T14:30:00.000Z",
  "timestamp_ist": "2026-02-27T20:00:00+05:30",
  "event_type": "deployment_approval",
  "environment": "production",
  
  "approver": {
    "github_username": "tech-lead-khan",
    "email": "lead@khanect.health",
    "sso_provider": "google-workspace",
    "two_factor_verified": true
  },
  
  "deployment": {
    "release": "v1.45.2",
    "commit_sha": "a1b2c3d4e5f6",
    "previous_version": "v1.45.1",
    "changes_summary": "ABDM consent API fix, UI improvements",
    "risk_level": "medium"
  },
  
  "justification": {
    "template_used": "standard_production",
    "custom_notes": "Reviewed ABDM compliance changes with security team"
  },
  
  "compliance": {
    "hipaa_relevant": true,
    "dpdp_relevant": true,
    "abdm_relevant": true,
    "phi_exposure": "none"
  },
  
  "audit": {
    "ip_address": "20.xxx.xxx.xxx",
    "user_agent": "GitHub Actions Runner",
    "correlation_id": "dep_9k0l1m2n3o4p"
  }
}
```

---

## 5. Automated Approval Enforcement

### 5.1 GitHub Repository Settings

```yaml
# Branch protection rules for main
protection_rules:
  main:
    required_pull_request_reviews:
      required_approving_review_count: 2
      dismiss_stale_reviews: true
      require_code_owner_reviews: true
      
    required_status_checks:
      strict: true
      contexts:
        - "Security Gates Pipeline"
        - "Code Quality Gates"
        - "Test Suite"
        
    restrictions:
      users: []
      teams: ["release-managers"]
      
    enforce_admins: true
    required_linear_history: true
    allow_force_pushes: false
    allow_deletions: false
```

### 5.2 Environment Protection Rules

```yaml
# Production environment protection
environments:
  production:
    protection_rules:
      - type: required_reviewers
        reviewers:
          - id: 123456  # Tech Lead team
            type: Team
          - id: 789012  # Product Owner team
            type: Team
        minimum_required_reviewers: 2
        
      - type: wait_timer
        wait_time: 60  # 1 hour minimum delay
        
      - type: deployment_branch_policy
        protected_branches: true
        allowed_branches: ["main", "hotfix/*"]
        
    deployment_branch_policy:
      protected_branches: true
      custom_branch_policies: false
      
    variables:
      - name: DATABASE_URL
        value: ${{ secrets.PROD_DATABASE_URL }}
      - name: SENTRY_ENV
        value: production
```

---

## 6. Compliance Alignment

### 6.1 HIPAA Requirements

| HIPAA Safeguard | Implementation | Evidence Location |
|-----------------|----------------|-------------------|
| Access Control (§164.312(a)) | GitHub SSO + 2FA | Identity logs |
| Audit Controls (§164.312(b)) | Approval audit trail | Supabase audit_logs |
| Integrity (§164.312(c)) | Signed commits required | Git signatures |
| Person/Entity Authentication | GitHub identity verified | SSO logs |

### 6.2 DPDP Act 2023 Requirements

| DPDP Principle | Approval Workflow Alignment |
|----------------|----------------------------|
| Consent | Explicit approval = explicit consent for deployment |
| Purpose Limitation | Approvals scoped to specific release purpose |
| Data Minimization | Only necessary approvers for each change |
| Storage Limitation | Approval logs retained per policy (7 years) |
| Reasonable Security | Multi-factor approval for production |
| Accountability | Full audit trail with approver identity |

### 6.3 ABDM Compliance

- All ABDM-related changes require additional Security Lead approval
- Consent management changes require dual approval + CISO sign-off
- Health data exchange modifications require compliance review

---

## 7. Escalation Matrix

### 7.1 Approval Blocked Scenarios

| Scenario | Escalation Path | Response Time |
|----------|-----------------|---------------|
| Approver unavailable | Engineering Manager → VP Eng → CTO | 1 hour each |
| Disagreement on approval | Engineering + Product sync meeting | 30 minutes |
| Security team blocks | Security Lead → CISO → CTO | 2 hours |
| Compliance concern | Compliance Officer → Legal → CEO | 4 hours |

### 7.2 Emergency Contacts

| Role | Primary | Secondary | Escalation |
|------|---------|-----------|------------|
| Tech Lead | @tech-lead-1 | @tech-lead-2 | @eng-manager |
| Product Owner | @product-owner | @product-director | @cto |
| Security | @security-lead | @ciso | @cto |
| SRE | @sre-lead | @sre-oncall | @eng-manager |

---

## Appendix A: Approval API

### Webhook for External Systems

```http
POST /api/v1/webhooks/deployment-approval
Content-Type: application/json
Authorization: Bearer ${WEBHOOK_SECRET}

{
  "event": "approval.granted",
  "data": {
    "deployment_id": "dep_xxx",
    "approver": "github-username",
    "environment": "production",
    "timestamp": "2026-02-27T14:30:00Z"
  }
}
```

---

## Document Control

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-02-27 | DevSecOps Team | Initial production approval flows |

**Review Schedule:** Quarterly  
**Next Review:** 2026-05-27  
**Owner:** Security & DevOps Team
