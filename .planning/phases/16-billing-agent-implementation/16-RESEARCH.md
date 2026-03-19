# Phase 16: Billing Agent Implementation - Research

**Date:** 2026-03-19

---

## Existing Billing Infrastructure

### Database Tables
- `billing.invoices` - Invoice records
- `billing.payments` - Payment transactions
- `billing.insurance_claims` - Insurance claim tracking
- `patients.insurance_details` - Patient insurance information

### Backend Services
- `services/backend/billing/` - Billing service with Encore APIs
- Existing endpoints for invoice CRUD, payment processing

### RLS Policies
- Billing tables have tenant isolation via RLS
- Need patient-scoped policies for self-read

---

## Technical Approach

### 1. Backend Access Control (Wave 1)
**Files to modify:**
- `services/backend/agent/feature_flags.go` - Add billing to `AgentAccessLevel`
- `services/backend/agent/tools.go` - Add billing tools to catalog

**Implementation:**
```go
case "billing":
    if !f.BillingEnabled {
        return AgentAccessNone
    }
    switch role {
    case CompatRolePatient, CompatRoleNurse, CompatRoleProvider:
        return AgentAccessRead
    case CompatRoleStaff, CompatRoleAdmin:
        return AgentAccessFull
    default:
        return AgentAccessNone
    }
```

### 2. Billing Tools (Wave 1)
**New tools:**
- `get_invoice_status` - Read-only, all roles
- `get_payment_history` - Read-only, all roles
- `verify_insurance` - Read-only, all roles
- `create_invoice_draft` - Mutation, Staff/Admin only
- `process_payment` - Mutation, Staff/Admin only

### 3. Patient Self-Read Billing (Wave 2)
**Files to create:**
- `apps/web/src/lib/mobile/billing/service.ts`
- `apps/mobile-patient/src/lib/billing-summary.ts`

**Files to modify:**
- `apps/mobile-patient/src/app/(tabs)/records.tsx` - Add billing section

**Implementation pattern:** Similar to clinical summaries in Phase 15

### 4. Staff Billing Workflow (Wave 3)
**Files to create:**
- `apps/web/src/features/staff/components/StaffBillingCopilotSidebar.tsx`

**Files to modify:**
- `apps/web/src/app/(staff)/staff/page.tsx` - Add billing entry point

### 5. Audit Integration (Wave 2)
**Files to modify:**
- `services/backend/agent/audit.go` - Extend to billing mutations

---

## Testing Strategy

### Backend Tests
- `billing_access_test.go` - Role-based access matrix
- `billing_tools_test.go` - Tool availability by role

### Web Integration Tests
- Staff billing sidebar component tests
- Patient billing summary service tests

### Mobile Tests
- Billing summary display tests
- Self-read enforcement tests

---

## Dependencies

### Required
- Phase 15 complete (clinical agent patterns)
- Existing billing service APIs

### Nice to Have
- Payment gateway integration (deferred)
- Insurance API integration (deferred)
