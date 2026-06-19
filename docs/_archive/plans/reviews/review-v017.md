# Review: v0.17 Staff Management & HR (commit d78446a3)

**Scope:** Migration 016, backend types/API, web route shells, auth type updates.
**Review criteria:** correctness, tenant isolation, RBAC, SQL injection safety, Go idioms, TypeScript types, route consistency.

---

## Correct (Evidence)

- **Tenant isolation:** All 12 list endpoints call `requireTenant(ctx)` and filter with `WHERE tenant_id = $1` (`api_hr.go:23,55,82,110,136,164,188,218,248,276,305,331`).
- **SQL injection safety:** All queries use positional parameters (`$1`). No string concatenation.
- **Go idioms:** Uses `sql.Null[T]` for nullable columns, pointer fields for optional JSON values, and dedicated response wrapper structs. Consistent with existing `api_clinical.go` / `api_billing.go` patterns.
- **Route consistency:** 12 lazy route shells follow the exact same pattern as existing `_authenticated._provider.billing.*.lazy.tsx` and `_authenticated._provider.analytics.*.lazy.tsx` files.
- **TypeScript action types:** `hr.read` and `hr.write` were added to `AuthorizationAction` in `apps/web-vite/app/lib/auth/types.ts:42-43`.

---

## Blocker (Must Fix Before Proceeding)

### 1. No RLS Policies on Any HR Table
**Location:** `services/backend/inpatient/migrations/016_staff_hr.up.sql`

The migration creates 11 tables but does **not** enable Row Level Security or create policies. Existing inpatient tables have explicit RLS:
- `012_inpatient_rls.up.sql` enables RLS on `admissions` and `discharge_summaries`
- `003_audit_logs_rls.up.sql` enables RLS on `audit_logs`

Without RLS, tenant isolation depends entirely on application-layer filtering. Any direct DB access, future API, or compromised service account can read cross-tenant HR data.

**Fix:** Add to migration:
```sql
ALTER TABLE hr_employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE hr_attendance ENABLE ROW LEVEL SECURITY;
-- ... repeat for all 11 tables

CREATE POLICY tenant_isolation_hr_employees ON hr_employees
  USING (tenant_id = current_setting('app.current_tenant')::UUID);
-- ... repeat per table
```

### 2. Missing Foreign Keys on employee_id
**Location:** `services/backend/inpatient/migrations/016_staff_hr.up.sql`

Child tables (`hr_attendance`, `hr_leave_requests`, `hr_skill_matrices`, `hr_training_records`, `hr_performance_reviews`, `hr_shift_rosters`, `hr_exit_offboarding`, `hr_payroll_deductions`) all have `employee_id UUID NOT NULL` with **no `REFERENCES hr_employees(id)`** constraint.

**Risk:** Orphan rows on employee deletion, data integrity violations.

**Fix:** Add foreign keys, e.g.:
```sql
ALTER TABLE hr_attendance ADD CONSTRAINT fk_hr_attendance_employee
  FOREIGN KEY (employee_id) REFERENCES hr_employees(id) ON DELETE CASCADE;
```

### 3. RBAC Uses Wrong Permission
**Location:** `services/backend/inpatient/api_hr.go:20,52,79,107,133,161,185,215,245,273,302,328`

Every endpoint checks `rbac.PermRecordView` (medical record permission). There is no HR-specific permission like `PermHRView` / `PermHRWrite` in `rbac/permissions.go`.

**Impact:** Any role granted medical record read access (nurses, doctors) automatically gains HR read access. Least-privilege violation.

**Fix:** Add `PermHRView` / `PermHRWrite` to `rbac/permissions.go`, assign to appropriate roles, and update `api_hr.go` to use them.

### 4. OpenFGA Tuple Mapping Missing for hr.read / hr.write
**Location:** `apps/web-vite/app/lib/auth/tuples.ts`

`tuples.ts` handles `staff.read` / `staff.write` but has **no case for `hr.read` or `hr.write`**.

**Impact:** When the frontend (or any consumer) builds an OpenFGA check tuple for `hr.read`, it falls through to the `default` branch:
```ts
default:
  return { user, relation: "member", object: tenant };
```
This grants access to **any tenant member**, bypassing intended HR restrictions entirely.

**Fix:** Add explicit cases:
```ts
case "hr.read":
  return { user, relation: "can_read", object: `hr:${input.tenantId}` };
case "hr.write":
  return { user, relation: "can_write", object: `hr:${input.tenantId}` };
```

Additionally, verify `config/openfga/authorization-model.fga` defines `hr` type with `can_read` / `can_write` relations.

### 5. Missing Create/Update/Delete Endpoints
**Location:** `services/backend/inpatient/api_hr.go`

Commit message and super-phase plan state: "Combined types + list/create/update APIs with RBAC". The commit only delivers **12 GET list endpoints**. No POST, PUT, PATCH, or DELETE exists for any of the 11 domains.

**Impact:** The feature is read-only. Wave 2 integration cannot mutate HR data.

---

## Note (Observations / Follow-up)

### 6. No Unique Constraint on employee_code
**Location:** `services/backend/inpatient/migrations/016_staff_hr.up.sql:7`

`employee_code TEXT NOT NULL` without `UNIQUE(tenant_id, employee_code)`. Duplicate codes possible within a tenant.

### 7. Missing `hr` Resource Type in TypeScript
**Location:** `apps/web-vite/app/lib/auth/types.ts`

`AuthorizationResource.type` does not include `"hr"`. It has `"staff"` but not `"hr"`. If consumers try to construct an `AuthorizationInput` with `resource.type: "hr"`, TypeScript rejects it.

### 8. Missing Parent Layout Route for `/hr/`
**Location:** `apps/web-vite/app/routes/`

There is no `_authenticated._provider.hr.tsx` or `_authenticated._provider.hr.index.lazy.tsx`. However, this is **consistent** with existing domains (`billing`, `analytics`, `portal`) which also lack parent layout files. Not a bug, but means there is no `/hr` index page — only `/hr/employees`, `/hr/payroll`, etc.

### 9. `@ts-nocheck` on All Route Shells
**Location:** All 12 `.lazy.tsx` route files

All route files suppress TypeScript checking. This is consistent with many existing route shells in the repo, but it hides type errors during development.

### 10. No Backend Tests for HR APIs
**Location:** `services/backend/inpatient/`

No `api_hr_test.go` or similar exists. Other inpatient APIs have tests (e.g., `api_clinical_test.go`, `api_billing_test.go`).

### 11. Migration Renumbering
**Commit d78446a3** introduced `013_staff_hr.{up,down}.sql`. In the current working tree, these files are `016_staff_hr.{up,down}.sql` (renumbered to avoid conflict with `015_patient_portal`). The renumbering itself is fine, but confirms the commit was amended after initial creation.

### 12. sql.Null[int] Compatibility
`api_hr.go:224` uses `var or sql.Null[int]` for `overall_rating`. Go 1.22+ `sql.Null[T]` supports any comparable type. Project uses Go 1.26, so this is valid. No issue.

---

## Summary

| Severity | Count | Areas |
|----------|-------|-------|
| Blocker | 5 | RLS, foreign keys, RBAC permission, OpenFGA tuples, missing write APIs |
| Note | 6 | Unique constraint, resource type, layout route, @ts-nocheck, missing tests, migration renumbering |

**Recommendation:** Do not proceed to Wave 2 (frontend server functions / integration) until blockers 1–4 are resolved. Blocker 5 (write APIs) can be deferred if Wave 2 is strictly read-only, but the plan explicitly includes create/update.
