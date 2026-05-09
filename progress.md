# v0.34 Orthopedics & Sports Medicine — Worker Complete

## Created Files

### Backend
| File | Description |
|------|-------------|
| `services/backend/inpatient/migrations/033_orthopedics.up.sql` | 12 tables: exams, fractures, joint_replacement, arthroscopy, sports_injuries, physio, orthotics, spine, trauma, pediatric, rehab, imaging. RLS, indexes, updated_at triggers. |
| `services/backend/inpatient/migrations/033_orthopedics.down.sql` | Drop triggers, policies, tables |
| `services/backend/inpatient/types_orthopedics.go` | 12 structs matching SQL columns exactly. Pointers for nullable. Response wrappers. |
| `services/backend/inpatient/api_orthopedics.go` | 12 list endpoints with paths `/inpatient/orthopedics-xxx`. Tenant scoping. `rows.Err()` checked. Scan errors propagated. `sql.Null[T]` for nullable. RBAC `PermRecordView` with TODO. |

### Frontend
| File | Description |
|------|-------------|
| `apps/web-vite/app/routes/_authenticated._provider.orthopedics.*.lazy.tsx` | 12 lazy route shells under `/orthopedics/*` |
| `apps/web-vite/app/lib/auth/types.ts` | Added `orthopedics.read`, `orthopedics.write` |
| `apps/web-vite/app/lib/auth/tuples.ts` | Added OpenFGA tuples for orthopedics |

## Validation Results
- `go build ./...` ✅ clean
- `encore check --tests` ✅ clean
- `tsc --noEmit` ✅ no errors
- `vp lint` ✅ 0 warnings, 0 errors (858 files)

## Notes
- Types rewritten to match migration exactly (replaced existing mismatched types file)
- API uses `sql.Null[time.Time]` for date fields and `sql.Null[string]`/`sql.Null[int]`/`sql.Null[float64]`/`sql.Null[bool]` for nullable columns
- All 12 endpoints follow cardiology pattern exactly
