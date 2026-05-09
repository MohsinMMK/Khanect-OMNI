# Progress

## Status
v0.43 Wave 1 — Backend types complete

## Tasks
- [x] Create migration 042_facilities.up.sql — 12 tables with RLS, triggers, indexes
- [x] Create migration 042_facilities.down.sql — clean rollback
- [x] Create types_facilities.go — 12 structs matching SQL exactly
- [x] Validation: go build ./... → clean ✅

## Files Changed
- services/backend/inpatient/migrations/042_facilities.up.sql
- services/backend/inpatient/migrations/042_facilities.down.sql
- services/backend/inpatient/types_facilities.go

## Notes
Types created:
1. FacilitiesHousekeeping
2. FacilitiesRoomCleaning
3. FacilitiesInfectionControl
4. FacilitiesLinen
5. FacilitiesHVAC
6. FacilitiesFireSafety
7. FacilitiesVisitor
8. FacilitiesWaste
9. FacilitiesPestControl
10. FacilitiesAssetMaintenance
11. FacilitiesParking
12. FacilitiesSecurityPatrol

Rules followed:
- NOT NULL → non-pointer
- nullable → pointer
- JSONB → json.RawMessage
- TEXT[] → []string
- 12 ListResponse wrappers defined
- Pattern from types_cafeteria.go
