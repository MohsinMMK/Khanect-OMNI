---
phase: "01"
slug: inpatient-management
status: verified
threats_open: 0
asvs_level: 1
created: "2026-04-15"
---

# Phase 01 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| Web Dashboard ↔ Supabase | Inpatient bed/admission data | PHI (patient admissions, bed assignments) |
| Backend ↔ Inpatient DB | Encore service to PostgreSQL | Tenant-scoped ward/bed/admission records |

---

## Threat Register

No explicit threat model was defined in Phase 01 plans. Security considerations were addressed inline:

- **Tenant isolation:** All database queries filter by `tenant_id` and rely on RLS policies.
- **Authorization:** Server functions use JWT → tenant → authorization middleware chain.
- **Audit logging:** `data_write` audit events are logged for all admission/discharge/bed-status mutations.
- **Status transition guard:** Direct `occupied → available` transitions are blocked server-side to prevent accidental data loss.

| Threat ID | Category | Component | Disposition | Mitigation | Status |
|-----------|----------|-----------|-------------|------------|--------|
| T-01-01 | Information Disclosure | inpatient-data.ts | mitigate | Tenant-scoped queries + RLS | closed |
| T-01-02 | Elevation of Privilege | server-fns/inpatient.ts | mitigate | JWT + authorization middleware | closed |
| T-01-03 | Repudiation | Admissions/Discharges | mitigate | `data_write` audit logging | closed |

---

## Accepted Risks Log

No accepted risks.

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-04-15 | 3 | 3 | 0 | GSD agent |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-04-15
