# v0.25 Research & Clinical Trials — SUMMARY

## Delivered
- **Migration:** `024_research` — 12 tables (studies, participants, informed consent, adverse events, randomization, regulatory submissions, data collection, protocols, ethics approval, publications, grants, analytics) with RLS, triggers, indexes
- **Types:** `types_research.go` — 12 structs matching SQL schema (pointers for nullable, json.RawMessage for JSONB)
- **API:** `api_research.go` — 12 list endpoints with tenant scoping, rows.Err checks, scan error propagation
- **Routes:** 12 lazy web route shells under `/research/*`
- **Auth:** `research.read` / `research.write` in types.ts and tuples.ts

## Verification
- `go build ./...` ✅
- `encore check --tests` ✅
- `tsc --noEmit` ✅
- `vp lint` ✅ (0 errors, 750 files)

## Notes
- Read-only foundation; write APIs deferred
