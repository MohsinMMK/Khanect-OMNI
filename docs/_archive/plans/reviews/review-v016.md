# Review: v0.16 Patient Portal (commit 0a65f37c)

## Scope
- `services/backend/inpatient/migrations/015_patient_portal.{up,down}.sql`
- `services/backend/inpatient/types_portal.go`
- `services/backend/inpatient/api_portal.go`
- `apps/web-vite/app/routes/_authenticated._provider.portal.*.lazy.tsx`
- `apps/web-vite/app/lib/auth/types.ts`

---

## Review Findings

### Blocker

#### 1. Missing RLS policies on all 12 portal tables
**Location:** `015_patient_portal.up.sql` — entire file
**Evidence:** Migration creates `portal_registrations`, `portal_bookings`, `portal_payments`, etc. but never executes `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` or `CREATE POLICY`. Every other tenant-scoped table in the project has RLS (e.g. `012_inpatient_rls.up.sql`, `009_consent_management.sql`).
**Impact:** Tenant isolation relies solely on application-layer `WHERE tenant_id = $1`. Any direct DB access (e.g. psql, backup restore, future reporting tools) exposes cross-tenant data.
**Required:** Add `ENABLE ROW LEVEL SECURITY` and `CREATE POLICY tenant_isolation_...` for each table.

#### 2. `uuid.MustParse` on untrusted database string — panic risk
**Location:** `api_portal.go:63`
**Evidence:**
```go
var did sql.Null[string]
// ...
if did.Valid { u := uuid.MustParse(did.V); i.DoctorID = &u }
```
`did.V` comes from `portal_bookings.doctor_id` which is typed `UUID` in SQL, but the code scans it as `sql.Null[string]` then calls `MustParse`. If the column ever contains a malformed UUID (corruption, manual insert, future migration glitch), the endpoint panics instead of returning an error.
**Required:** Use `uuid.Parse` and handle the error, or scan directly into `sql.Null[uuid.UUID]` (preferred).

#### 3. `rows.Err()` never checked; scan errors silently swallowed
**Location:** `api_portal.go` — all 12 list handlers
**Evidence:**
```go
for rows.Next() {
    var i PortalRegistration
    if err := rows.Scan(...); err == nil {
        items = append(items, i)
    }
}
return &PortalRegistrationListResponse{Data: items}, nil
```
- `rows.Err()` after the loop is ignored. If the result set is truncated by a network error, the endpoint returns partial data with HTTP 200.
- Scan errors skip the row without logging. A schema mismatch would be invisible.
**Required:** Check `rows.Err()` after the loop and return an internal error. Log or propagate scan errors.

---

### Fixed (issues already present in codebase pattern but still worth noting)

#### 4. RBAC permission too coarse
**Location:** `api_portal.go` — every endpoint
**Evidence:** All 12 endpoints require `rbac.PermRecordView`. The auth types already define `portal.read` and `portal.write` (`auth/types.ts`), but the Go code does not use them.
**Impact:** A user with `record:view` can read portal analytics, feedback, payments, and health articles — even if they have no business accessing patient-facing portal data.
**Note:** Existing inpatient APIs (billing, pharma, clinical) also overuse `PermRecordView`, so this follows precedent, but it is still a permission-model gap.

---

### Note

#### 5. Duplicate route: `portal/timeline` vs `portal/health-timeline`
**Location:**
- `apps/web-vite/app/routes/_authenticated._provider.portal.health-timeline.lazy.tsx` → `/portal/health-timeline`
- `apps/web-vite/app/routes/_authenticated._provider.portal.timeline.lazy.tsx` → `/portal/timeline`
Both render the same "Health Timeline" heading. Only one endpoint exists (`/inpatient/portal-health-timeline`). The `timeline` route is redundant and will confuse the router.

#### 6. Missing foreign key constraints
**Location:** `015_patient_portal.up.sql`
**Evidence:** Columns like `patient_id`, `doctor_id`, `prescription_id`, `lab_request_id` reference entities in other tables but have no `REFERENCES ... ON DELETE ...` clauses. This allows orphaned rows and breaks referential integrity.

#### 7. `verification_code` stored in plaintext
**Location:** `015_patient_portal.up.sql` — `portal_registrations.verification_code TEXT`
**Impact:** One-time codes should be hashed (bcrypt/argon2) like passwords. Storing plaintext is a compliance risk under DPDP Act 2023.

#### 8. Missing `updated_at` triggers
**Location:** `015_patient_portal.up.sql`
**Evidence:** Tables define `updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()` but lack `CREATE TRIGGER ... ON UPDATE`. Other migrations include this (e.g. `001_inpatient_tables.up.sql`).

#### 9. No tests for portal API
**Location:** `services/backend/inpatient/`
**Evidence:** No `api_portal_test.go` exists. The package has 72 test files across 21 packages; new endpoints should have at minimum table-driven tests for tenant scoping and RBAC denial.

#### 10. `metadata` typed as `[]byte` in Go but `JSONB` in SQL
**Location:** `types_portal.go:76`
**Evidence:** `PortalHealthTimeline.Metadata []byte` works for raw scanning, but forces every consumer to `json.Unmarshal`. Using `json.RawMessage` or a struct/map type would be more idiomatic.

#### 11. Route files match existing pattern but use `// @ts-nocheck`
**Location:** All `portal.*.lazy.tsx` files
**Evidence:** Every lazy shell in the repo uses `// @ts-nocheck` (e.g. `analytics.alos.lazy.tsx`). This is consistent but not ideal — it suppresses type safety for empty placeholder components.

#### 12. `BookingTime *string` for SQL `TIME` column
**Location:** `types_portal.go:34`
**Evidence:** `portal_bookings.booking_time TIME` is scanned into `*string`. Acceptable for a placeholder, but later should use `*time.Time` or a custom `TimeOnly` type to support proper validation/formatting.

---

## Correct (with evidence)

| Item | Evidence |
|------|----------|
| SQL injection safe | All queries use positional parameters (`$1`) with `tenantID` passed as arg |
| Tenant scoping present | Every query filters `WHERE tenant_id = $1` |
| Auth required on all endpoints | `//encore:api ... auth` annotation present on all 12 handlers |
| RBAC check present | `rbac.NewChecker().Require(..., PermRecordView)` before DB access |
| Go types align with SQL nullability | Nullable SQL columns map to pointer fields (`*string`, `*time.Time`, `*uuid.UUID`) |
| Response wrappers consistent | `Portal*ListResponse{Data: []}` matches existing inpatient package style |
| Route paths follow convention | `/_authenticated/_provider/portal/...` matches billing, clinical, analytics routes |
| Down migration complete | Drops all 12 tables in reverse dependency order |
| Indexes added | Composite indexes on `(tenant_id, patient_id)` for patient-scoped tables |
| `auth/types.ts` updated | `portal.read` and `portal.write` added to `AuthorizationAction` union |

---

## Summary

The commit delivers the requested schema, types, API shells, and route stubs, but has **3 blockers** that must be resolved before merge:
1. Add RLS policies.
2. Fix `uuid.MustParse` panic risk.
3. Handle `rows.Err()` and scan errors.

Additionally, the duplicate `timeline` route should be removed, and FK constraints + `updated_at` triggers should be added to the migration.
