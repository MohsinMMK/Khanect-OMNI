# Phase 17: Compliance Agent Implementation - Context

**Gathered:** 2026-03-19
**Status:** Ready for planning
**Source:** ROADMAP.md Phase 17 requirements

---

## Domain

### Phase Boundary

This phase implements the Compliance Agent with role-appropriate access control:
- **Provider**: READ access (view compliance reports, consent status)
- **Admin**: FULL access (run audits, generate reports, remediation)

The Compliance Agent focuses on:
1. DPDP (Digital Personal Data Protection) Act 2023 compliance tracking
2. Consent audit and management
3. ABDM (Ayushman Bharat Digital Mission) compliance verification
4. Audit report generation for administrators

### Existing Infrastructure

**Backend (services/backend/agent/)**:
- `feature_flags.go`: ComplianceEnabled flag with Provider READ / Admin FULL matrix
- `tools.go`: Two compliance tools already defined:
  - `get_compliance_report`: Read-only, AgentType="compliance"
  - `run_compliance_audit`: Mutation, Admin-only, AgentType="compliance"
- `audit.go`: Clinical mutation audit exists - needs compliance audit extension
- Database: `agent_audit_logs` table for audit trail

**Frontend Patterns (from Phase 15-16)**:
- Copilot sidebars for role-specific agent access
- tRPC endpoints for agent queries
- Mobile patient self-read services

---

## Implementation Decisions

### Architecture
- Extend existing tool catalog pattern (like Billing Agent)
- Add compliance-specific audit logging
- Provider: Read-only compliance summary view
- Admin: Full dashboard with audit execution

### DPDP Compliance Tracking
- Consent collection timestamps
- Data retention policy compliance
- Patient data access logs
- Right to deletion tracking

### ABDM Compliance
- Health ID linking status
- FHIR resource compliance
- Consent manager integration status

### Access Control
- Provider READ: View compliance reports for their patients only
- Admin FULL: Tenant-wide compliance, run audits, generate reports

### Claude's Discretion
- Specific UI layout for compliance dashboard
- Exact compliance metrics to display
- Report formatting and export options
- Real-time vs scheduled audit execution

---

## Canonical References

### Backend Patterns
- `services/backend/agent/tools.go` — Tool definition pattern
- `services/backend/agent/feature_flags.go` — Access level enforcement
- `services/backend/agent/audit.go` — Audit logging pattern
- `services/backend/agent/billing_access_test.go` — Access contract test pattern

### Frontend Patterns
- `apps/web/src/features/staff/components/StaffBillingCopilotSidebar.tsx` — Copilot sidebar pattern
- `apps/web/src/lib/mobile/billing/service.ts` — Mobile service pattern
- `apps/web/src/server/trpc/routers/mobile.ts` — tRPC mobile endpoint pattern

### Documentation
- `.planning/phases/16-billing-agent/16-01-PLAN.md` — Wave 1 pattern reference
- `.planning/phases/16-billing-agent/16-02-PLAN.md` — Wave 2 pattern reference
- `.planning/phases/16-billing-agent/16-03-PLAN.md` — Wave 3 pattern reference

---

## Specific Ideas

### Compliance Tools Needed
1. `get_consent_audit_log` - Retrieve consent collection history
2. `verify_dpdp_compliance` - Check DPDP compliance status
3. `check_abdm_status` - Verify ABDM integration compliance
4. `generate_compliance_report` - Admin-only report generation

### Compliance Audit Events
- Consent granted/revoked
- Data access by role
- Retention policy violations
- DPDP Article violations (if any)

### UI Components
- Provider: Compliance summary in patient detail sidebar
- Admin: Full compliance dashboard with:
  - Consent status overview
  - DPDP compliance metrics
  - ABDM integration status
  - Audit report generation button

---

## Deferred Ideas

- Automated compliance violation alerting (future enhancement)
- Integration with external compliance services
- Patient-facing compliance dashboard (DPDP right to access)
- Historical compliance trend analysis

---

*Phase: 17-compliance-agent*
*Context gathered: 2026-03-19 via ROADMAP analysis*
