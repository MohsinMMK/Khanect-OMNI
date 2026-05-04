# Phase 03 Plan: Patient Management Enhancements

**Phase:** 03 — Patient Management Enhancements  
**Milestone:** v0.7 — Feature Velocity Sprint  
**Created:** 2026-05-05  
**Status:** Ready for execution

---

## Requirements

| ID | Requirement | Priority | Review Level |
|----|-------------|----------|--------------|
| WP-001 | Advanced Patient Filters — multi-column filters with saved presets | Medium | L1 |
| WP-002 | Bulk Patient Actions — select multiple, bulk export CSV, bulk status update | Medium | L1 |
| WP-003 | Patient Vitals Tracking Widget — BP, HR, temp, SpO2 with sparklines | Medium | L0 |
| WP-004 | Patient Clinical Notes Tab — rich text notes with author, timestamp, audit | Medium | L1 |
| WP-005 | Patient Medication History Widget — dosage, frequency, prescribing doctor | Medium | L0 |

---

## Task Breakdown

### WP-001: Advanced Patient Filters
**What:** Extend existing `PatientFilterSheet` with department, priority, admission status filters. Add saved filter presets.

**Steps:**
1. Extend `PatientFilters` interface with `department`, `status`, `priority`
2. Add UI controls in `PatientFilterSheet` for new filters
3. Add "Save Preset" functionality (already partially exists)
4. Update `countActiveFilters` to include new fields
5. Add tests

### WP-002: Bulk Patient Actions
**What:** Add row selection to `PatientDataTable`, bulk action bar for export and status update.

**Steps:**
1. Add checkbox column to `PatientDataTable`
2. Add `selectedRows` state management
3. Create bulk action bar (appears when rows selected)
4. Add "Export CSV" bulk action
5. Add "Update Status" bulk action (dropdown)
6. Add tests

### WP-003: Patient Vitals Widget
**What:** Dashboard widget showing latest vitals with sparkline trends.

**Steps:**
1. Create `PatientVitalsWidget.tsx`
2. Show BP, HR, temp, SpO2 with mock data
3. Register in widget registry
4. Use semantic status colors for abnormal values
5. Add tests

### WP-004: Patient Clinical Notes Tab
**What:** Rich text notes in patient detail with author, timestamp, soft-delete.

**Steps:**
1. Create `ClinicalNotesTab.tsx` in `components/patient/tabs/`
2. Note list with author avatar, timestamp, content
3. Add note form with `Textarea`
4. Soft-delete (mark as deleted, don't remove)
5. Add tests

### WP-005: Patient Medication History Widget
**What:** Medication list widget for patient detail or dashboard.

**Steps:**
1. Create `MedicationHistoryWidget.tsx`
2. Show medication name, dosage, frequency, doctor, status
3. Use `Badge` for status (active, discontinued, pending)
4. Mock data with 5-8 medications
5. Add tests

---

## Dependency Graph

```
WP-001 ──┐
WP-002 ──┤ (independent)
WP-003 ──┤
WP-004 ──┤
WP-005 ──┘
```

**All 5 tasks are independent** → can run in parallel across 5 lanes.

---

## Verification Checklist

- [ ] WP-001: New filter fields work, presets save/load
- [ ] WP-002: Row selection works, bulk export produces CSV, bulk status updates
- [ ] WP-003: Widget renders with mock vitals, abnormal values highlighted
- [ ] WP-004: Notes CRUD works, soft-delete preserves history
- [ ] WP-005: Medication list shows with correct status badges
- [ ] Lint, typecheck, tests, build all pass
