# Billing Task Area

## Domain
PDF invoice export, claims workflow, compliance component wiring (audit logs, consents, anonymization).

## Files Owned
- `apps/web-vite/app/components/billing/`
- `apps/web-vite/app/components/claims/`
- `apps/web-vite/app/components/compliance/`
- `apps/web-vite/app/routes/_authenticated._admin.compliance*.tsx`
- `apps/web-vite/app/components/shell/admin-sidebar-config.ts`

## Standards
- Client-side PDF generation (jsPDF or html2canvas)
- Claims status machine: draft → submitted → approved → paid
- Wire orphaned components to routes + sidebar

## Next Task ID
WB-001

## Active Tasks
- (none)
