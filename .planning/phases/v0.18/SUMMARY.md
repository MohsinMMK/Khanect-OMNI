# v0.18 Advanced Analytics & BI — SUMMARY

## Status
✅ COMPLETE

## Changes

### Backend
- **Migration `017_analytics.up.sql`**: 12 analytics tables with RLS, policies, updated_at triggers
- **Migration `017_analytics.down.sql`**: Drop policies/triggers/tables
- **`types_analytics.go`**: 12 struct definitions + response wrappers, `json.RawMessage` for JSONB fields
- **`api_analytics.go`**: 12 list endpoints with tenant scoping, `PermAnalyticsView` RBAC, proper scan error propagation, `rows.Err()` checks
- **`rbac/permissions.go`**: Added `PermAnalyticsView` and `PermAnalyticsWrite`

### Web
- **`auth/tuples.ts`**: Added `analytics.read` and `analytics.write` OpenFGA tuples
- **12 route shells**: `_authenticated._provider.analytics.*.lazy.tsx` for all domains

## Verification
| Gate | Result |
|------|--------|
| `go build ./...` | ✅ |
| `encore check --tests` | ✅ |
| `tsc --noEmit` | ✅ |
| `vp lint` | ✅ |
| `pnpm test:run` | ⚠️ Pre-existing failures in form-hook.test.ts |

## Commits
- `aff9214e` fix(v0.18): analytics migration RLS, API scan errors, RBAC perms, json.RawMessage
- `29f4be87` fix(migrations): renumber 012→015, 013→016, 014→017

## Next
v0.19 Supply Chain & Inventory Deep
