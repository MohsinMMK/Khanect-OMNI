# v0.35 Oncology & Chemo Unit — SUMMARY

## Delivered
- **Migration:** `034_oncology` — 12 tables (cancer_registry, chemo_protocols, day_care_chemo, radiation_therapy, tumor_board, biopsy_tracking, palliative_care, immunotherapy, hormone_therapy, stem_cell_transplant, supportive_care, pharmacy) with RLS, triggers, indexes
- **Types:** `types_oncology.go` — 12 structs matching SQL schema (pointers for nullable, []byte for JSONB)
- **API:** `api_oncology.go` — 12 list endpoints with tenant scoping, rows.Err checks, scan error propagation
- **Routes:** 12 lazy web route shells under `/oncology/*`
- **Auth:** `oncology.read` / `oncology.write` in types.ts and tuples.ts

## Verification
- `go build ./...` ✅
- `encore check --tests` ✅
- `tsc --noEmit` ✅
- `vp lint` ✅ (0 errors, 870 files)
