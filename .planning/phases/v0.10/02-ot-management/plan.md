# Phase 02: OT Management — Plan

## Goal
Add operating theatre scheduling, staff assignment, and equipment tracking.

## REQ-IDs

| REQ-ID | Requirement | Wave | Owner |
|--------|-------------|------|-------|
| OT-01 | Create ot_schedules table (tenant-scoped, date, room, status) | 1 | backend |
| OT-02 | Create ot_bookings table (schedule_id, patient_id, procedure, surgeon_id, start/end) | 1 | backend |
| OT-03 | Create ot_staff_assignments table (schedule_id, staff_id, role: surgeon|anesthetist|nurse|tech) | 1 | backend |
| OT-04 | Create ot_equipment table (name, type, status, maintenance_due) | 1 | backend |
| OT-05 | Create ot_equipment_bookings table (schedule_id, equipment_id) | 1 | backend |
| OT-06 | Backend API: CreateOTSchedule, ListOTSchedules, UpdateOTSchedule, CancelOTSchedule | 1 | backend |
| OT-07 | Backend API: AssignStaff, ListStaffAssignments | 1 | backend |
| OT-08 | Backend API: ListEquipment, BookEquipment, UpdateEquipmentStatus | 1 | backend |
| OT-09 | Web OT calendar: daily/weekly view of OT schedules | 1 | web |
| OT-10 | Web OT booking form: patient, procedure, surgeon, time slot | 1 | web |
| OT-11 | Web equipment list: status, maintenance alerts | 1 | web |
| OT-12 | Mobile staff OT view: upcoming assignments | 1 | mobile-staff |
| OT-13 | Tests: API endpoints, schedule conflicts, equipment double-booking | 2 | all |
| OT-14 | Integration: wire routes, update auth actions | 2 | all |

## Wave 1 (Parallel — 6 workers)

### Worker A: Backend Schema + Migrations
- services/backend/inpatient/migrations/006_ot_schema.up.sql
- services/backend/inpatient/migrations/006_ot_schema.down.sql

### Worker B: Backend API
- services/backend/inpatient/api_ot.go (new)
- services/backend/inpatient/types_ot.go (new)

### Worker C: Web OT Calendar + Booking
- apps/web-vite/app/routes/_authenticated._provider.ot.schedule.lazy.tsx
- apps/web-vite/app/routes/_authenticated._provider.ot.book.lazy.tsx

### Worker D: Web Equipment List
- apps/web-vite/app/routes/_authenticated._provider.ot.equipment.lazy.tsx

### Worker E: Mobile Staff OT View
- apps/mobile-staff/src/app/(tabs)/ot.tsx (new)

### Worker F: Contracts + Auth
- packages/api-client/src/schemas.ts: add OT schemas
- apps/web-vite/app/lib/auth/types.ts: add ot.read, ot.write actions

## Wave 2 (Serial — Integration)
- Wire web routes in routeTree
- Add server functions for OT
- Update mobile runtime if needed
- Add backend tests
- Verification gate
- Single commit

## Rollback
- All new tables are independent
- Safe to revert migration
