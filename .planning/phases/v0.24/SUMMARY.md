# v0.24 Ambulance & EMS — SUMMARY

## Delivered
- **Migration:** `023_ambulance` — 12 tables (fleet, gps tracking, dispatch, patient handoff, maintenance, fuel tracking, response analytics, staff, equipment, routes, incidents, schedules) with RLS, triggers, indexes
- **Types:** `types_ambulance.go` — 12 structs matching SQL schema (pointers for nullable, json.RawMessage for JSONB)
- **API:** `api_ambulance.go` — 12 list endpoints with tenant scoping, rows.Err checks, scan error propagation
- **Routes:** 12 lazy web route shells under `/ambulance/*`
- **Auth:** `ambulance.read` / `ambulance.write` in types.ts and tuples.ts

## Verification
- `go build ./...` ✅
- `encore check --tests` ✅
- `tsc --noEmit` ✅
- `vp lint` ✅ (0 errors, 738 files)

## Notes
- Read-only foundation; write APIs deferred
