# v0.28 Marketing & Patient Acquisition — SUMMARY

## Delivered
- **Migration:** `027_marketing` — 12 tables (campaigns, leads, referral programs, referrals, health packages, online widgets, patient CRM, analytics, landing pages, email campaigns, social media posts, performance tracking) with RLS, triggers, indexes
- **Types:** `types_marketing.go` — 12 structs matching SQL schema (pointers for nullable, json.RawMessage for JSONB, []string for TEXT[])
- **API:** `api_marketing.go` — 12 list endpoints with tenant scoping, rows.Err checks, scan error propagation
- **Routes:** 12 lazy web route shells under `/marketing/*`
- **Auth:** `marketing.read` / `marketing.write` in types.ts and tuples.ts

## Verification
- `go build ./...` ✅
- `encore check --tests` ✅
- `tsc --noEmit` ✅
- `vp lint` ✅ (0 errors, 786 files)

## Notes
- Read-only foundation; write APIs deferred
