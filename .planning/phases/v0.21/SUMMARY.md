# v0.21 Telemedicine & Remote Care — SUMMARY

## Delivered
- **Migration:** `020_telemedicine` — 12 tables (consultations, prescriptions, monitoring, SOAP notes, virtual wards, tele-ICU, caregivers, remote vitals, digital referrals, schedules, recordings, billing) with RLS, triggers, indexes
- **Types:** `types_telemedicine.go` — 12 structs matching SQL schema (pointers for nullable, json.RawMessage for JSONB)
- **API:** `api_telemedicine.go` — 12 list endpoints with tenant scoping, rows.Err checks, scan error propagation
- **Routes:** 12 lazy web route shells under `/telemedicine/*`
- **Auth:** `telemedicine.read` / `telemedicine.write` in types.ts and tuples.ts

## Verification
- `go build ./...` ✅
- `encore check --tests` ✅
- `tsc --noEmit` ✅
- `vp lint` ✅ (0 errors, 702 files)

## Notes
- Read-only foundation; write APIs deferred
