# v0.39 Rehabilitation & PT/OT — SUMMARY

## Delivered
- **Migration:** `038_rehabilitation` — 12 tables (assessments, pt_sessions, ot_sessions, speech_therapy, neuro_rehab, cardiac_rehab, functional_outcomes, home_exercise, wheelchair_mobility, prosthetics_orthotics, vocational, equipment) with RLS, triggers, indexes
- **Types:** `types_rehabilitation.go` — 12 structs matching SQL schema
- **API:** `api_rehabilitation.go` — 12 list endpoints with tenant scoping, rows.Err checks, scan error propagation
- **Routes:** 12 lazy web route shells under `/rehabilitation/*`
- **Auth:** `rehabilitation.read` / `rehabilitation.write` in types.ts and tuples.ts

## Verification
- `go build ./...` ✅
- `encore check --tests` ✅
- `tsc --noEmit` ✅
- `vp lint` ✅ (0 errors, 918 files)
