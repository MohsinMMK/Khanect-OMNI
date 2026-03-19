# Phase 18: Mobile & Compliance Enhancement - Context

**Gathered:** 2026-03-19
**Status:** Ready for planning
**Source:** Post-Phase 17 enhancement request

---

## Domain

### Phase Boundary

This phase extends the Compliance Agent and mobile experience with:
1. **Mobile Patient Compliance View** - Patients can view their own compliance status (DPDP right to access)
2. **Mobile Billing Access** - Patients can view billing summary in mobile app
3. **Automated Compliance Alerts** - Notifications for compliance violations, consent expiry
4. **Scheduled Compliance Audits** - Automated daily/weekly audit runs
5. **Compliance Report Scheduling** - Automated report generation and delivery

### Mobile Enhancement Scope

**Patient Mobile App (`apps/mobile-patient/`):**
- Compliance status screen (consent, DPDP, ABDM)
- Billing summary screen (invoices, payments, balance)
- Push notifications for compliance events
- Voice call improvements (if any)

**Staff Mobile App (`apps/mobile-staff/`):**
- Provider compliance view for assigned patients
- Admin compliance dashboard (simplified)
- Billing operations for staff

### Compliance Enhancement Scope

**Backend:**
- Automated audit scheduling (cron-like)
- Alert system for compliance violations
- Report scheduling and email delivery
- Webhook notifications for compliance events

**Frontend:**
- Alert configuration UI
- Scheduled report management
- Compliance notification center

---

## Implementation Decisions

### Mobile
- Use existing React Native / Expo patterns
- Reuse web components where possible
- Leverage existing tRPC mobile contracts
- Follow Phase 16-17 mobile service patterns

### Compliance Automation
- Use existing `admin-service.ts` functions
- Add scheduling via database jobs or external scheduler
- Email delivery via existing notification infrastructure
- Webhook support for external compliance systems

### Claude's Discretion
- Specific UI layouts for mobile screens
- Alert threshold configuration
- Schedule frequency options
- Notification priority levels

---

## Canonical References

### Mobile Patterns
- `apps/mobile-patient/src/app/voice-history.tsx` - Screen pattern
- `apps/mobile-patient/src/lib/trpc.ts` - tRPC client setup
- `apps/mobile-patient/src/components/voice/` - Component patterns

### Compliance Patterns
- `apps/web/src/lib/compliance/admin-service.ts` - Admin service
- `apps/web/src/lib/compliance/service.ts` - Patient service
- `apps/web/src/features/compliance/components/` - UI patterns

### Backend Patterns
- `services/backend/agent/audit.go` - Audit logging
- `services/backend/jobs/` - Job queue (if scheduling needed)

---

## Specific Ideas

### Mobile Screens
1. **PatientComplianceScreen** - Consent status, DPDP rights, ABDM linkage
2. **PatientBillingScreen** - Invoice list, payment history, balance
3. **ComplianceAlertsScreen** - Notifications for compliance events

### Automation Features
1. **Daily Compliance Scan** - Check for violations, consent expiry
2. **Weekly Report Generation** - Automated compliance reports
3. **Real-time Alerts** - Webhook/push for critical violations
4. **Scheduled Audits** - Recurring DPDP/ABDM audits

---

## Deferred Ideas

- Real-time compliance monitoring dashboard
- Integration with external compliance services
- Advanced compliance analytics (trends, predictions)
- Multi-tenant compliance comparison

---

*Phase: 18-mobile-compliance-enhancement*
*Context gathered: 2026-03-19*
