# Super-Phase: v0.18 Advanced Analytics & BI

## Context
Executive dashboards, revenue analytics, clinical outcomes, predictive occupancy, ALOS, custom reports, exports. 12 domains.

## Blockers from v0.16/v0.17 Review Pattern (MUST FIX)
1. **Missing RLS** — all 12 tables need `ENABLE ROW LEVEL SECURITY` + policies
2. **Missing FKs** — reference columns need `REFERENCES` clauses
3. **Missing updated_at triggers** — tables with updated_at need `ON UPDATE` trigger
4. **Wrong RBAC** — uses `PermRecordView` instead of `PermAnalyticsView`
5. **rows.Err() unchecked** — all list handlers ignore `rows.Err()` after loop
6. **Scan errors swallowed** — `if err := rows.Scan(...); err == nil` silently drops bad rows
7. **[]byte for JSONB** — `DashboardConfig` and `ReportConfig` should use `json.RawMessage`

## Plan

### Wave 1 — Parallel Fix Workers
| Worker | Task | Files |
|--------|------|-------|
| W1 | Fix migration: add RLS, FKs, updated_at triggers | `migrations/017_analytics.up.sql`, `.down.sql` |
| W2 | Fix API: RBAC → PermAnalyticsView, check rows.Err, propagate scan errors | `api_analytics.go` |
| W3 | Fix types: []byte → json.RawMessage for JSONB fields | `types_analytics.go` |
| W4 | Add RBAC perm `PermAnalyticsView` / `PermAnalyticsWrite` | `rbac/permissions.go` |
| W5 | Add auth types `analytics.read` / `analytics.write`, OpenFGA tuples | `auth/types.ts`, `auth/tuples.ts` |

### Wave 2 — Serial Integration
- Verify go build, encore check, tsc, lint
- Write server functions for web routes
- Wire mobile screens

### Wave 3 — Verify
- `go build ./...`
- `encore check --tests`
- `tsc --noEmit`
- `vp lint`
- `pnpm test:run`

### Wave 4 — Review
- Parallel fresh-context reviewers

### Wave 5 — Complete
- SUMMARY.md, commit, STATE.md update, tag
