# Phase 16 Validation Strategy

## Test Coverage

### Backend Tests
- billing_access_test.go - Role matrix validation
- feature_flags_test.go - Billing access levels
- tools_test.go - Billing tool catalog

### Web Service Tests
- service.test.ts - Patient billing summary
- Router tests - tRPC endpoints

### Web Component Tests
- StaffBillingCopilotSidebar.test.tsx - UI behavior

### Mobile Tests
- Billing summary display
- Self-read enforcement

## Verification Steps

1. **Access Control**
   - Verify Patient can only READ billing
   - Verify Staff can CREATE/MODIFY billing
   - Verify unauthorized access blocked

2. **Data Scoping**
   - Verify patient can only see own invoices
   - Verify staff can see tenant-scoped billing

3. **Audit**
   - Verify billing mutations logged
   - Verify PII not in audit logs

4. **UI/UX**
   - Verify staff sidebar functional
   - Verify mobile billing display
