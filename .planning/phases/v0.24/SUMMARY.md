# v0.24 Ambulance & EMS — SUMMARY

## Delivered
- **Migration:** `023_ambulance` — 12 tables with RLS, triggers, indexes
- **Types:** `types_ambulance.go` — 12 structs matching SQL schema
- **API:** `api_ambulance.go` — 12 list endpoints with tenant scoping, rows.Err, scan errors
- **Routes:** 12 lazy web route shells under `/ambulance/*`
- **Auth:** `ambulance.read` / `ambulance.write` in types.ts and tuples.ts

## Verification
- `go build ./...` ✅
- `encore check --tests` ✅
- `tsc --noEmit` ✅
- `vp lint` ✅ (0 errors, 822 files)
