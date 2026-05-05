# Phase 05 Plan: Billing & Compliance

**Phase:** 05 — Billing & Compliance  
**Milestone:** v0.7 — Feature Velocity Sprint  
**Created:** 2026-05-05  
**Status:** Ready for execution

---

## Requirements

| ID | Requirement | Priority | Review Level |
|----|-------------|----------|--------------|
| WB-001 | Invoice Export (PDF) — generate PDF from billing table | Medium | L1 |
| WB-002 | Claims Processing Workflow — status-driven workflow | Medium | L1 |
| WB-003 | Audit Log Viewer — wire existing component to route | Low | L1 |
| WB-004 | Consent Manager — wire existing component to route | Low | L1 |
| WB-005 | Anonymization Manager — wire existing component to route | Low | L1 |

---

## Task Breakdown

### WB-001: Invoice Export (PDF)
**What:** Generate and download PDF invoices from billing table.

**Steps:**
1. Add `jspdf` dependency (or use existing `html2canvas`)
2. Create `exportInvoiceToPdf()` helper
3. Add PDF button to each invoice row
4. Include hospital header, patient info, line items, totals
5. Add tests

### WB-002: Claims Processing Workflow
**What:** Status-driven claims workflow with validation.

**Steps:**
1. Define status machine: draft → submitted → under_review → approved → paid / rejected
2. Add status transition validation
3. Update `ClaimStatusBadge` with new statuses
4. Add workflow actions in `ClaimDetailSheet`
5. Add tests

### WB-003: Audit Log Viewer
**What:** Wire `AuditLogViewer` to `/compliance/audit-logs` route.

**Steps:**
1. Create route file if not exists
2. Import and render `AuditLogViewer`
3. Add to sidebar config under Compliance group
4. Mock audit log data (5-10 entries)
5. Add tests

### WB-004: Consent Manager
**What:** Wire `ConsentManager` to `/compliance/consents` route.

**Steps:**
1. Create route file if not exists
2. Import and render `ConsentManager`
3. Add to sidebar config
4. Mock consent data
5. Add tests

### WB-005: Anonymization Manager
**What:** Wire `AnonymizationManager` to `/compliance/anonymization` route.

**Steps:**
1. Create route file if not exists
2. Import and render `AnonymizationManager`
3. Add to sidebar config
4. Mock data
5. Add tests

---

## Dependency Graph

```
WB-001 ──┐
WB-002 ──┤ (independent)
WB-003 ──┤
WB-004 ──┤
WB-005 ──┘
```

**All 5 tasks are independent** → can run in parallel.

---

## Verification Checklist

- [ ] WB-001: PDF download works with correct formatting
- [ ] WB-002: Status transitions validate correctly
- [ ] WB-003-005: All compliance components accessible from sidebar
- [ ] Lint, typecheck, tests, build all pass
