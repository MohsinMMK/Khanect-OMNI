---
plan: 16-03
phase: 16
wave: 3
status: completed
completed_at: "2026-03-19T22:45:00+05:30"
duration: 45min
commit: 756440d1c
requirements: [BILL-03, BILL-04]
---

# Summary: 16-03 — Staff Billing Workflow

## Objective
Provide staff with a billing copilot sidebar for invoice creation, payment processing, and insurance verification.

## What Was Done

### 1. StaffBillingCopilotSidebar Component
Created `apps/web/src/features/staff/components/StaffBillingCopilotSidebar.tsx`:
- **Patient billing context**: Shows patient name, ID, current balance
- **Balance display**: Formatted currency (paisa → rupees)
- **Insurance status**: Shows verified/pending/unverified with color coding
- **Quick actions**:
  - Create invoice (with icon)
  - Process payment (disabled when no outstanding balance)
  - Verify insurance (with icon)
- **Suggested prompts**: Context-aware billing task suggestions
- **Billing guardrails**: Informational section about audit logging

### 2. RightSidebarDrawer Updates
Updated `apps/web/src/components/shared/layout/RightSidebarDrawer.tsx`:
- Added `StaffBillingCopilotContext` interface
- Added `billing-copilot` to `RightSidebarPanel` type
- Added billing context to drawer state
- Added `openBillingCopilot()` and `toggleBillingCopilot()` functions
- Added billing copilot button for admin/fulfillment personas
- Integrated `StaffBillingCopilotSidebar` rendering

### 3. Component Tests
Created `apps/web/src/features/staff/components/StaffBillingCopilotSidebar.test.tsx`:
- ✓ Renders with patient context
- ✓ Displays balance information
- ✓ Shows insurance status
- ✓ Disables process payment button when no outstanding balance
- ✓ Enables process payment button when there is outstanding balance
- ✓ Renders action buttons
- ✓ Calls onClose when close button is clicked
- ✓ Renders suggested prompts
- ✓ Shows empty state when no patient context
- ✓ Displays different insurance status colors

## Verification
- TypeScript check (web): PASS
- Unit tests: 10/10 PASS

## Role Access Matrix

| Persona | Billing Copilot Access | Notes |
|---------|----------------------|-------|
| Provider | ❌ No | Uses clinical copilot |
| Admin | ✅ Yes | Full billing operations |
| Fulfillment | ✅ Yes | Full billing operations |
| Facilities | ❌ No | Uses calendar only |

## Usage

```typescript
// Open billing copilot with patient context
const { openBillingCopilot } = useRightSidebarDrawer()

openBillingCopilot({
  source: "patient-search",
  patientId: "patient-123",
  patientName: "John Doe",
  balanceDue: 50000,
  currency: "INR",
  insuranceStatus: "verified",
})
```

## UI Features

| Feature | Status |
|---------|--------|
| Patient context display | ✅ |
| Balance formatting (INR) | ✅ |
| Insurance status indicator | ✅ |
| Create invoice button | ✅ |
| Process payment button (conditional) | ✅ |
| Verify insurance button | ✅ |
| Suggested task prompts | ✅ |
| Billing guardrails notice | ✅ |

## Files Modified
- `apps/web/src/features/staff/components/StaffBillingCopilotSidebar.tsx` (new)
- `apps/web/src/features/staff/components/StaffBillingCopilotSidebar.test.tsx` (new)
- `apps/web/src/components/shared/layout/RightSidebarDrawer.tsx`

## Notes
- Staff page billing entry points and standalone billing page were not created (optional per plan)
- The sidebar is accessible from any admin/fulfillment page via the right sidebar toggle
- Patient context can be preloaded from patient search or billing dashboard

## Phase 16 Complete
All 3 waves completed:
- ✅ 16-01: Backend Billing Access Contract
- ✅ 16-02: Patient Self-Read Billing  
- ✅ 16-03: Staff Billing Workflow
