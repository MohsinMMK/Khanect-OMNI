# Phase 05 Context: Billing & Compliance

**Phase:** 05 — Billing & Compliance  
**Milestone:** v0.7 — Feature Velocity Sprint  
**Created:** 2026-05-05  
**Status:** Ready for execution

---

## Scope

Add PDF invoice export, claims workflow, and wire orphaned compliance components to routes.

---

## Current State

- **Billing**: Has `BillingTable`, `PaymentSheet`, `StatsCards`
- **Claims**: Has `ClaimsTable`, `CreateClaimSheet`, `ClaimDetailSheet`
- **Compliance components exist but are orphaned**:
  - `AnonymizationManager.tsx` — not routed
  - `AuditLogViewer.tsx` — not routed
  - `ConsentManager.tsx` — not routed
- **No PDF export** exists
- **No claims workflow** status machine exists

---

## Key Decisions

1. **PDF export uses client-side generation** — `jspdf` or `html2canvas` (no backend dependency)
2. **Claims workflow is status-driven** — draft → submitted → approved → paid
3. **Compliance components are wired to existing routes** — add to sidebar config
4. **Audit logs show mock data** — real logs in v0.8
