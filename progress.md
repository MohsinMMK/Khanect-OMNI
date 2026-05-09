# Progress — v0.46 Medical Tourism

## Completed

### Backend
- [x] Migration `045_medical_tourism.up.sql` + `.down.sql` — 12 tables with RLS, triggers, indexes
- [x] `types_medical_tourism.go` — 12 structs matching SQL schema (pointers for nullable, []byte for JSONB)
- [x] `api_medical_tourism.go` — 12 list endpoints with:
  - tenant scoping via `requireTenant(ctx)`
  - RBAC `PermRecordView` with TODO
  - `rows.Err()` checked after every `Next()` loop
  - scan errors propagated (return on error, not silently dropped)
  - `sql.Null[T]` for all nullable columns

### Frontend
- [x] 12 lazy route shells under `/medical-tourism/*`
- [x] Auth types: `medical_tourism.read`, `medical_tourism.write`
- [x] OpenFGA tuples in `auth/tuples.ts`

## Validation
- `go build ./...` ✅ clean
- `encore check --tests` ✅ clean
- `tsc --noEmit` ✅ no errors
- `vp lint` ✅ 0 errors, 1002 files

## Files Changed
| File | Action |
|------|--------|
| `services/backend/inpatient/migrations/045_medical_tourism.up.sql` | created |
| `services/backend/inpatient/migrations/045_medical_tourism.down.sql` | created |
| `services/backend/inpatient/types_medical_tourism.go` | rewritten |
| `services/backend/inpatient/api_medical_tourism.go` | rewritten |
| `apps/web-vite/app/routes/_authenticated._provider.medical-tourism.*.lazy.tsx` | ×12 created |
| `apps/web-vite/app/lib/auth/types.ts` | updated |
| `apps/web-vite/app/lib/auth/tuples.ts` | updated |
