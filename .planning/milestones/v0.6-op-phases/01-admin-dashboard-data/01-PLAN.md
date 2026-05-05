# Phase 01 Plan: Admin Dashboard Real-Time Data

**Phase:** 01 — Admin Dashboard Real-Time Data  
**Milestone:** v0.6-op — Production Hardening  
**Created:** 2026-04-30  
**Status:** Ready for execution

---

## Requirements (from ROADMAP.md)

| ID | Requirement | Priority |
|----|-------------|----------|
| DASH-01 | InpatientOverviewCard queries real monthly patient admission data | High |
| DASH-02 | DepartmentOccupancyCard queries real bed occupancy per department | High |
| DASH-03 | AverageWaitTimeCard queries real appointment wait times | Medium |
| DASH-04 | DepartmentRevenueCard queries real revenue per department | Medium |
| DASH-05 | Add `alerts-feed` widget showing active alerts | High |
| DASH-06 | Add `bed-occupancy` widget showing live bed status | High |

---

## Task Breakdown

### Task 1: Wire InpatientOverviewCard to real data
**Files:** `apps/web-vite/app/components/dashboard/InpatientOverviewCard.tsx`
**What:** Replace `PATIENT_DATA` constant with `useQuery` call to stats API.
**Steps:**
1. Import `statisticsOverviewQueryOptions` and `createWebRuntime`
2. Query for monthly patient admission trends
3. Map API response to chart data format
4. Remove `PATIENT_DATA` constant from dashboard page

### Task 2: Wire DepartmentOccupancyCard to real data
**Files:** `apps/web-vite/app/components/dashboard/DepartmentOccupancyCard.tsx`
**What:** Replace `DEPARTMENT_OCCUPANCY` constant with real bed occupancy query.
**Steps:**
1. Query inpatient service for department-level bed status
2. Compute occupancy percentage from `occupied / total`
3. Remove `DEPARTMENT_OCCUPANCY` constant from dashboard page

### Task 3: Wire AverageWaitTimeCard to real data
**Files:** `apps/web-vite/app/components/dashboard/AverageWaitTimeCard.tsx`
**What:** Replace `WAIT_TIME_DATA` constant with real appointment wait times.
**Steps:**
1. Query schedule service for completed appointment wait times
2. Bucket by period (this-week, last-week, last-month)
3. Remove `WAIT_TIME_DATA` constant from dashboard page

### Task 4: Wire DepartmentRevenueCard to real data
**Files:** `apps/web-vite/app/components/dashboard/DepartmentRevenueCard.tsx`
**What:** Replace `DEPARTMENT_REVENUE` constant with real department revenue.
**Steps:**
1. Query billing service for revenue grouped by department
2. Map to chart data format
3. Remove `DEPARTMENT_REVENUE` constant from dashboard page

### Task 5: Add alerts-feed widget
**Files:**
- New: `apps/web-vite/app/components/dashboard/widgets/AlertsFeedWidget.tsx`
- Modify: `apps/web-vite/app/components/dashboard/widgets/registry.ts`
- Modify: `apps/web-vite/app/lib/dashboard/useDashboardLayout.ts`
**What:** New widget showing active alerts from alerts + fulfillment_alerts tables.
**Steps:**
1. Create widget component with `useQuery` for alerts list
2. Register in widget registry (1×2 default, max 2×3)
3. Add to default layout (lg: row 3, md: row 4, sm: row 9)
4. Update widget picker test

### Task 6: Add bed-occupancy widget
**Files:**
- New: `apps/web-vite/app/components/dashboard/widgets/BedOccupancyWidget.tsx`
- Modify: `apps/web-vite/app/components/dashboard/widgets/registry.ts`
- Modify: `apps/web-vite/app/lib/dashboard/useDashboardLayout.ts`
**What:** New widget showing live bed occupancy with visual indicator.
**Steps:**
1. Create widget component querying inpatient beds
2. Show occupancy bar + available/total count
3. Register in widget registry (2×1 default, max 3×2)
4. Add to default layout

### Task 7: Fix statistics-data.ts unbounded Promise.all
**Files:** `apps/web-vite/app/lib/server/statistics-data.ts`
**What:** Replace parallel queries with sequential await to protect connection pool.
**Steps:**
1. Replace `Promise.all([...12 queries])` with sequential `await`
2. Verify all stats still compute correctly

### Task 8: Update tests and verify
**Files:** All test files in `app/components/dashboard/`
**What:** Update mocks, verify all 8 widgets render, tests pass.
**Steps:**
1. Update `DashboardGrid.test.tsx` widget IDs
2. Update `WidgetPicker.test.tsx` for 8 widgets
3. Run `vp test --run app/components/dashboard/`
4. Run `tsc --noEmit`
5. Run `vp lint`
6. Run `vp build`

---

## Verification Checklist

- [ ] All 4 chart widgets query real APIs (no hardcoded data)
- [ ] 2 new widgets registered and appear in widget picker
- [ ] Default layouts updated for lg/md/sm breakpoints
- [ ] `statistics-data.ts` uses sequential await
- [ ] Dashboard tests pass (≥ 29 tests)
- [ ] TypeScript compiles clean
- [ ] Lint passes (0 errors, 0 warnings)
- [ ] Build succeeds

---

## Notes

- The stats overview endpoint already returns most aggregate data needed. Check if it has department-level breakdowns before adding new endpoints.
- If department-level data isn't in stats overview, add lightweight endpoints rather than expanding the 12-query monolith.
- Bed availability widget should replace the hardcoded "68 / 120" in the BedAvailabilityWidget component.
