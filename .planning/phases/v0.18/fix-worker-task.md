# Fix Worker Task: v0.18 Migration + API

## Goal
Fix the two remaining blockers in v0.18 analytics:
1. Migration needs RLS, FKs, updated_at triggers
2. API needs rows.Err checks, scan error propagation, correct RBAC perm

## Files to Edit

### 1. `services/backend/inpatient/migrations/017_analytics.up.sql`
Add at the end of the file:
- `ENABLE ROW LEVEL SECURITY` for all 12 tables
- RLS policies: `tenant_isolation_policy` (SELECT/INSERT/UPDATE/DELETE WHERE tenant_id = current_setting('app.current_tenant')::UUID)
- `updated_at` triggers for tables with updated_at column
- Foreign key constraints where columns reference other tables

### 2. `services/backend/inpatient/migrations/017_analytics.down.sql`
Drop all RLS policies and triggers before dropping tables.

### 3. `services/backend/inpatient/api_analytics.go`
For all 12 list handlers:
- Change `rbac.PermRecordView` to `rbac.PermAnalyticsView`
- After `rows.Next()` loop, check `rows.Err()`
- Change scan pattern from `if err := rows.Scan(...); err == nil { append }` to proper error propagation:
```go
var items []Type
for rows.Next() {
    var i Type
    if err := rows.Scan(...); err != nil {
        return nil, &errs.Error{Code: errs.Internal, Message: "scan failed"}
    }
    items = append(items, i)
}
if err := rows.Err(); err != nil {
    return nil, &errs.Error{Code: errs.Internal, Message: "rows iteration failed"}
}
```

## Validation
- Run: `cd services/backend && go build ./...`
- Run: `cd services/backend && encore check --tests`
- Both must pass cleanly.

## Constraints
- Only edit the two files mentioned
- Do not modify types_analytics.go (already fixed)
- Do not spawn subagents
