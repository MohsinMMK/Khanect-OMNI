# v0.35 Oncology & Chemo Unit — SUMMARY

## Delivered
- **Migration:** `034_oncology` — 12 tables with RLS, triggers, indexes
- **Types:** `types_oncology.go` — 12 structs matching SQL schema
- **API:** `api_oncology.go` — 12 list endpoints with tenant scoping, rows.Err, scan errors
- **Routes:** 12 lazy web route shells under `/oncology/*`
- **Auth:** `oncology.read` / `oncology.write` in types.ts and tuples.ts

## Verification
- `go build ./...` ✅
- `encore check --tests` ✅
- `tsc --noEmit` ✅
- `vp lint` ✅ (0 errors, 930 files)
