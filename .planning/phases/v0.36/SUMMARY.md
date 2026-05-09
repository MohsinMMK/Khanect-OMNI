# v0.36 Maternity & NICU — SUMMARY

## Delivered
- **Migration:** `035_maternity` — 12 tables (antenatal_registration, anc_visits, high_risk, labor_delivery, nicu_admission, neonatal_vitals, lactation_support, postpartum_care, newborn_screening, prenatal_diagnostics, ward, pharmacy) with RLS, triggers, indexes
- **Types:** `types_maternity.go` — 12 structs matching SQL schema (pointers for nullable, []byte for JSONB)
- **API:** `api_maternity.go` — 12 list endpoints with tenant scoping, rows.Err checks, scan error propagation
- **Routes:** 12 lazy web route shells under `/maternity/*`
- **Auth:** `maternity.read` / `maternity.write` in types.ts and tuples.ts

## Verification
- `go build ./...` ✅
- `encore check --tests` ✅
- `tsc --noEmit` ✅
- `vp lint` ✅ (0 errors, 882 files)
