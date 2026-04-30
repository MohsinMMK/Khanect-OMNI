# Roadmap: v0.6-op — Production Hardening

**Milestone:** v0.6-op  
**Goal:** Stabilize production, resolve security gaps, harden authorization  
**Created:** 2026-04-30

---

## Phase Overview

| # | Phase | Goal | Requirements | Status |
|---|-------|------|--------------|--------|
| 01 | Admin Dashboard Real-Time Data | Replace mock data with live APIs; add new widgets; real-time updates | DASH-01–DASH-06 | ✅ Complete |
| 02 | OpenFGA Enforce Rollout | Flip authorization from shadow to enforce mode | AUTH-01–AUTH-04 | ⏸️ Blocked |
| 03 | ABDM Integration E2E | Verify government health exchange callbacks end-to-end | ABDM-01–ABDM-03 | ✅ Complete |
| 04 | Reports Service Refactor | Split monolith, add pagination, read replicas | REPT-01–REPT-04 | 📋 Planned |

---

## Phase 01: Admin Dashboard Real-Time Data

**Goal:** The dashboard currently shows hardcoded mock data in 4 of 8 widgets. This phase wires all chart widgets to real backend APIs and adds new operational widgets.

**Requirements:**
- **DASH-01:** InpatientOverviewCard queries real monthly patient admission data from Supabase
- **DASH-02:** DepartmentOccupancyCard queries real bed occupancy per department from inpatient service
- **DASH-03:** AverageWaitTimeCard queries real appointment wait times from schedule service
- **DASH-04:** DepartmentRevenueCard queries real revenue per department from billing service
- **DASH-05:** Add `alerts-feed` widget showing active alerts from alerts table + fulfillment_alerts
- **DASH-06:** Add `bed-occupancy` widget showing live bed status from inpatient service

**Success Criteria:**
1. All 8 widgets display live data (no hardcoded arrays remaining)
2. New widgets are registered, appear in widget picker, and have default layouts
3. Dashboard builds without errors; all tests pass
4. Statistics engine query pattern is safe (no unbounded Promise.all)

**Depends on:** None

---

## Phase 02: OpenFGA Enforce Rollout

**Goal:** Move OpenFGA from shadow mode (logs only) to enforce mode (denies unauthorized requests).

**Requirements:**
- **AUTH-01:** Operator reviews shadow logs for false positives
- **AUTH-02:** Fix any authorization gaps discovered in shadow logs
- **AUTH-03:** Update Kustomize overlay from `shadow` to `enforce`
- **AUTH-04:** Validate canary tenant enforcement still works

**Success Criteria:**
1. OpenFGA mode = `enforce` in production
2. No legitimate requests denied (validated via shadow log review)
3. Unauthorized requests are blocked with proper error messages

**Blocked by:** Operator review of shadow logs

---

## Phase 03: ABDM Integration E2E

**Goal:** Verify the government-mandated health data exchange (ABDM) works end-to-end.

**Requirements:**
- **ABDM-01:** Obtain sandbox credentials from Indian government health authority
- **ABDM-02:** Verify callback HMAC+ECDSA signature validation against sandbox
- **ABDM-03:** Test patient data push/pull with sandbox environment

**Success Criteria:**
1. ABDM callbacks are verified and processed correctly
2. Patient data exchange works bidirectionally
3. Error handling covers government API schema drift

**Unblocked:** Sandbox credentials obtained 2026-04-30

---

## Phase 04: Reports Service Refactor

**Goal:** Split the 1,423-line `reports/service.go` monolith into maintainable per-domain packages.

**Requirements:**
- **REPT-01:** Extract per-domain report packages (billing, inventory, fulfillment, clinical)
- **REPT-02:** Add cursor-based pagination to all report endpoints
- **REPT-03:** Route read-heavy reports to read replica
- **REPT-04:** Add tests for each extracted report package

**Success Criteria:**
1. No file over 300 lines in reports domain
2. All reports paginated with cursor-based navigation
3. Read replica routing works for heavy reports
4. Test coverage > 70% for each package

**Depends on:** CloudNativePG read replica setup (infrastructure)

---

## Requirement Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| DASH-01 | 01 | ✅ Complete |
| DASH-02 | 01 | ✅ Complete |
| DASH-03 | 01 | ✅ Complete (appointment-density proxy) |
| DASH-04 | 01 | ✅ Complete (proportional distribution) |
| DASH-05 | 01 | ✅ Complete |
| DASH-06 | 01 | ✅ Complete |
| AUTH-01 | 02 | Blocked |
| AUTH-02 | 02 | Blocked |
| AUTH-03 | 02 | Blocked |
| AUTH-04 | 02 | Blocked |
| ABDM-01 | 03 | ✅ Complete |
| ABDM-02 | 03 | ✅ Complete |
| ABDM-03 | 03 | ✅ Complete |
| REPT-01 | 04 | Planned |
| REPT-02 | 04 | Planned |
| REPT-03 | 04 | Planned |
| REPT-04 | 04 | Planned |
