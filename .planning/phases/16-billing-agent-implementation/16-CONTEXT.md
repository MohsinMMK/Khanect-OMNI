# Phase 16: Billing Agent Implementation - Context

**Gathered:** 2026-03-19
**Status:** Ready for planning
**Source:** Role-to-Agent Access Matrix from v2.16 milestone

---

## Phase Boundary

Implement the Billing Agent with role-based access control that enables:
- **Staff/Admin:** FULL billing access (create invoices, process payments, verify insurance)
- **Patient:** READ-ONLY access to own invoices and payment history
- **Nurse/Provider:** READ-ONLY access to patient billing for care context

This phase extends the agent architecture established in Phase 15 (Clinical) to the billing domain.

---

## Implementation Decisions

### Access Control Model
- **Reuse Phase 15 pattern:** `AgentAccessLevel` with `none/read/full` levels
- **Billing matrix:**
  - `CompatRolePatient` → `AgentAccessRead` (own data only)
  - `CompatRoleNurse, CompatRoleProvider` → `AgentAccessRead`
  - `CompatRoleStaff, CompatRoleAdmin` → `AgentAccessFull`

### Tool Catalog
- **Read-only tools:** `get_invoice_status`, `get_payment_history`, `verify_insurance`
- **Mutation tools:** `create_invoice_draft`, `process_payment`, `apply_discount`
- **Staff-only:** Mutation tools restricted to Staff/Admin roles

### Data Scoping
- **Patient self-read:** Enforce `patient_id = self_patient_id` in service layer
- **Provider context:** Allow reading billing for assigned patients only
- **Staff/Admin:** Full tenant-scoped access with RLS policies

### Audit Requirements
- **All billing mutations** emit audit events
- **PII sanitization:** Remove PHI from audit payloads (keep correlation IDs, resource IDs)
- **Consent:** Not required for billing (operational data, not clinical)

---

## Canonical References

### Architecture
- `.planning/milestones/v2.16-ROADMAP.md` - Phase 15 implementation patterns
- `services/backend/agent/feature_flags.go` - Access level implementation
- `services/backend/agent/tools.go` - Tool catalog pattern
- `services/backend/agent/audit.go` - Audit logging pattern

### Billing Domain
- `services/backend/billing/` - Existing billing service
- `docs/architecture/agents/` - Agent system documentation

---

## Specific Ideas

### Staff Billing Workflow
- Embed billing copilot in staff dashboard
- Quick invoice creation from appointment context
- Payment processing with confirmation flow
- Insurance verification before service

### Patient Billing View
- Mobile app "Billing" tab or section in records
- View current balance, payment history, upcoming payments
- Download invoices as PDF
- Payment gateway integration (future)

### Provider Context
- Show patient billing summary in provider view
- Insurance verification status for appointment
- Outstanding balance alerts (care context only)

---

## Deferred Ideas

- **Payment processing integration** - Out of scope; focus on inquiry/read
- **Insurance claims filing** - Future phase
- **Billing analytics dashboards** - Future phase
- **Automated invoicing** - Future phase
