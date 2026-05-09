# v0.29 Compliance & Accreditation — SUMMARY

## Delivered
- **Migration:** `028_compliance` — 12 tables (DPDP compliance, data retention, consent audit, NABH docs, JCI docs, ISO docs, breach response, risk register, policies, training, audit schedule, corrective actions) with RLS, triggers, indexes
- **Types:** `types_compliance.go` — 12 structs matching SQL schema (pointers for nullable, []string for TEXT[])
- **API:** `api_compliance.go` — 12 list endpoints with tenant scoping, rows.Err checks, scan error propagation
- **Routes:** 12 lazy web route shells under `/compliance/*`
- **Auth:** `compliance.read` / `compliance.write` already existed in types.ts and tuples.ts

## Verification
- `go build ./...` ✅
- `encore check --tests` ✅
- `tsc --noEmit` ✅
- `vp lint` ✅ (0 errors, 798 files)

## Notes
- Read-only foundation; write APIs deferred
- Fixed type mismatch: `review_date` and `expiry_date` in policies scan used `sql.Null[time.Time]` correctly
