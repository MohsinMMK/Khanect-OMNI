# v0.33 Cardiology & Cath Lab — SUMMARY

## Delivered
- **Migration:** `032_cardiology` — 12 tables with RLS, triggers, indexes
- **Types:** `types_cardiology.go` — 12 structs matching SQL schema
- **API:** `api_cardiology.go` — 12 list endpoints with tenant scoping, rows.Err, scan errors
- **Routes:** 12 lazy web route shells under `/cardiology/*`
- **Auth:** `cardiology.read` / `cardiology.write` in types.ts and tuples.ts

## Verification
- `go build ./...` ✅
- `encore check --tests` ✅
- `tsc --noEmit` ✅
- `vp lint` ✅ (0 errors, 846 files)
