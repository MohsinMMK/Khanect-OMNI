# v0.38 Mental Health & Psychiatry — SUMMARY

## Delivered
- **Migration:** `037_mental_health` — 12 tables (assessments, mood_tracking, therapy_notes, crisis_intervention, ect_scheduling, group_therapy, rehab_psychiatry, medication_management, suicide_risk_assessment, psychological_testing, case_management, family_therapy) with RLS, triggers, indexes
- **Types:** `types_mental_health.go` — 12 structs matching SQL schema
- **API:** `api_mental_health.go` — 12 list endpoints with tenant scoping, rows.Err checks, scan error propagation
- **Routes:** 12 lazy web route shells under `/mental-health/*`
- **Auth:** `mental_health.read` / `mental_health.write` in types.ts and tuples.ts

## Verification
- `go build ./...` ✅
- `encore check --tests` ✅
- `tsc --noEmit` ✅
- `vp lint` ✅ (0 errors, 906 files)
