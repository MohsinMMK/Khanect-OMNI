# Plan 41-03 Summary: Backend Agent Cleanup - Billing/Reports Stub TODOs

**Phase:** 41-backend-agent-cleanup  
**Plan:** 03  
**Type:** execute  
**Wave:** 1  
**Executed:** 2026-03-30

---

## Objective

Explicitly mark billing and reports service stubs as intentional scaffolding with TODO markers, ensuring no stub returns hardcoded success that could mask real failures.

---

## Tasks Executed

### Task 1: Mark GetInvoicePDF with explicit TODO ✓

**File:** `services/backend/billing/invoice.go`

**Changes:**
- Updated function comment to include `TODO(Billing-v2)` marker
- Added note about implementing PDF generation using gotenberg or similar
- Changed return from `s.GetInvoice(ctx, id)` to explicit error:
  ```go
  return nil, fmt.Errorf("PDF generation not yet implemented (see TODO Billing-v2)")
  ```

**Commit:** `663dacbb4`

---

### Task 2: Harden UploadClaimDocument stub ✓

**File:** `services/backend/billing/claim.go`

**Changes:**
- Updated function comment to include `TODO(Billing-v2)` marker
- Replaced fake placeholder data return with explicit error
- Removed placeholder `ClaimDocument` construction with "placeholder.pdf"
- New implementation:
  ```go
  return nil, fmt.Errorf("document upload not yet implemented (see TODO Billing-v2)")
  ```

**Commit:** `caf740e64`

---

### Task 3: Update scheduled reports TODO marker ✓

**File:** `services/backend/reports/service.go`

**Changes:**
- Updated section header from:
  ```go
  // ---- Scheduled Reports (stub implementations for Phase 16) ----
  ```
- To:
  ```go
  // ---- Scheduled Reports (TODO: Phase 22 - Nurse Clinical Tools) ----
  ```

**Commit:** `a2f523fd9`

---

## Verification

| Check | Status | Notes |
|-------|--------|-------|
| Build verification | ✅ Pass | `go build ./billing/... ./reports/...` succeeds |
| TODO markers present | ✅ Pass | All three files have appropriate TODO markers |
| No fake placeholder data | ✅ Pass | Stubs now return explicit errors |
| Tests | ⚠️ N/A | Encore runtime required for tests |

---

## Files Modified

1. `services/backend/billing/invoice.go` - GetInvoicePDF updated
2. `services/backend/billing/claim.go` - UploadClaimDocument hardened
3. `services/backend/reports/service.go` - Scheduled reports TODO updated

---

## Decisions

None - all tasks executed as specified in plan.

---

## Next Steps

- Plan 41-03 complete
- Wave 1 of Phase 41 continues with other parallel plans
- Phase closeout (plan 41-04) will handle documentation updates
