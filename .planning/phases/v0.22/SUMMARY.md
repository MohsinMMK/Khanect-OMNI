# v0.22 Home Care & Post-discharge — SUMMARY

## Delivered
- **Migration:** `021_home_care` — 12 tables with RLS, triggers, indexes
- **Types:** `types_home_care.go` — 12 structs matching SQL schema
- **API:** `api_home_care.go` — 12 list endpoints with tenant scoping, rows.Err, scan errors
- **Routes:** 12 lazy web route shells under `/home-care/*`
- **Auth:** `home_care.read` / `home_care.write` in types.ts and tuples.ts

## Verification
- `go build ./...` ✅
- `encore check --tests` ✅
- `tsc --noEmit` ✅
- `vp lint` ✅ (0 errors, 714 files)
