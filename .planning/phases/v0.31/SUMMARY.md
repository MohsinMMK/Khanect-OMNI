# v0.31 Dental & Specialty Clinics — SUMMARY

## Delivered
- **Migration:** `030_dental` — 12 tables (charting, treatment plans, orthodontic tracking, oral surgery, endodontics, prosthodontics, imaging, periodontics, pediatric, implants, oral pathology, lab orders) with RLS, triggers, indexes
- **Types:** `types_dental.go` — 12 structs matching SQL schema
- **API:** `api_dental.go` — 12 list endpoints with tenant scoping, rows.Err, scan errors
- **Routes:** 12 lazy web route shells under `/dental/*`
- **Auth:** `dental.read` / `dental.write` in types.ts and tuples.ts

## Verification
- `go build ./...` ✅
- `encore check --tests` ✅
- `tsc --noEmit` ✅
- `vp lint` ✅ (0 errors, 822 files)
