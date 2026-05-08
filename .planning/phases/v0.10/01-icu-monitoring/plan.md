# Phase 01: ICU Monitoring — Plan

## Goal
Add ICU-specific vital tracking, alarm thresholds, and nurse station dashboard to the existing inpatient infrastructure.

## REQ-IDs

| REQ-ID | Requirement | Wave | Owner |
|--------|-------------|------|-------|
| ICU-01 | Add ICU fields to patient_vitals (CVP, EtCO2, FiO2, PEEP, GCS, source, bed_id, admission_id) | 1 | backend |
| ICU-02 | Add ward_type to wards table (general|icu|nicu|picu|hdu) | 1 | backend |
| ICU-03 | Create icu_alarm_thresholds table (per-tenant, per-vital, min/max) | 1 | backend |
| ICU-04 | Create icu_alarms table (triggered alarms with severity) | 1 | backend |
| ICU-05 | Create icu_alarm_acknowledgments table | 1 | backend |
| ICU-06 | Backend API: RecordIcuVital, ListIcuAlarms, AcknowledgeAlarm, GetAlarmThresholds, UpdateAlarmThresholds | 1 | backend |
| ICU-07 | Web nurse station dashboard: bed board with vital signs and alarm indicators | 1 | web |
| ICU-08 | Mobile ICU vital view: enhanced vital display with ICU-specific fields | 1 | mobile-staff |
| ICU-09 | Alarm evaluation logic: compare vitals against thresholds, create alarms | 2 | backend |
| ICU-10 | Tests: backend alarm logic, API endpoints, web dashboard rendering | 2 | all |

## Wave 1 (Parallel — 6 workers)

### Worker A: Backend Schema + Migrations
- migrations: add ward_type to wards, ICU fields to patient_vitals, new tables (icu_alarm_thresholds, icu_alarms, icu_alarm_acknowledgments)
- Modify inpatient/types.go: WardType enum, BedType

### Worker B: Backend API
- services/backend/inpatient/api_icu.go (new): RecordIcuVital, ListIcuAlarms, AcknowledgeAlarm, GetAlarmThresholds, UpdateAlarmThresholds
- services/backend/inpatient/types_icu.go (new): request/response types

### Worker C: Web Nurse Station Dashboard
- apps/web-vite/app/routes/icu/nurse-station.tsx (new): bed board grid, vital cards, alarm indicators
- apps/web-vite/app/routes/icu/alarm-panel.tsx (new): active alarms list with ack buttons

### Worker D: Mobile Staff ICU Vital View
- apps/mobile-staff/src/app/(tabs)/patients/[id]/icu-vitals.tsx (new): enhanced vital display with ICU fields
- apps/mobile-staff/src/components/vitals/IcuVitalForm.tsx (new): form for ICU-specific vitals

### Worker E: Alarm Threshold Config UI
- apps/web-vite/app/routes/icu/thresholds.tsx (new): configure min/max thresholds per vital

### Worker F: Contracts + Schemas
- packages/api-client/src/schemas.ts: add ICU vital schemas, alarm schemas
- packages/data-layer/src/contracts/icu.ts (new): valibot contracts for ICU types

## Wave 2 (Serial — Integration)
- Wire alarm evaluation logic into RecordVital/RecordIcuVital
- Update mobile-staff API to call new endpoints
- Add tests for alarm evaluation
- Verification gate
- Single commit

## Rollback
- All new columns are nullable
- New tables have no existing data
- Safe to revert migration
