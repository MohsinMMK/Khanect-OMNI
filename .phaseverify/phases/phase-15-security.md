# Phase 15: Security Hardening

## Metadata

| Field | Value |
|-------|-------|
| **Phase** | 15 |
| **Name** | Security Hardening |
| **Status** | Mostly Complete |
| **Dependencies** | Phases 01-14 |

## Objectives

1. Implement access controls
2. Set up audit logging
3. Secure data isolation
4. Error handling safety

## Deliverables

| Item | Location | Purpose |
|------|----------|---------|
| Access Control | `apps/web/src/proxy.ts`, `apps/web/src/features/auth/lib/rbac.ts`, `supabase/migrations/004_rls_policies.sql` | Authentication/authorization |
| Audit System | `apps/web/src/lib/compliance/audit/audit-logger.ts`, `supabase/migrations/006_audit_logs.sql`, `supabase/migrations/010_audit_logging.sql` | Activity logging |
| Security Config | `apps/web/src/lib/config/env.ts`, `apps/web/src/proxy.ts` | Security settings |

## Verification Checklist

### Area 1: Access Controls (40% weight)

#### Check 1.1: Row-Level Security

**What to verify:** Data access controls implemented

**How to verify:**
```sql
-- Check RLS or equivalent
-- [customize for your database]
```

```bash
# Ensure hardening migration is applied in the target Supabase project
Last Updated: 2026-02-26

# (expect migration name: `harden_service_role_policies`)
```

**Success Criteria:**
- [ ] Access controls enabled on sensitive tables
- [ ] User isolation working
- [ ] No unauthorized access paths

---

#### Check 1.2: Role-Based Access

**What to verify:** RBAC implemented

**How to verify:**
```bash
# Check role definitions
cat apps/web/src/features/auth/lib/rbac.ts
```

**Success Criteria:**
- [ ] Roles defined
- [ ] Permissions assigned
- [ ] Role checks in code

---

### Area 2: Audit Logging (30% weight)

#### Check 2.1: Audit System

**What to verify:** Activity logging

**How to verify:**
```sql
-- Check audit table
SELECT * FROM audit_log LIMIT 1;
```

**Success Criteria:**
- [ ] Audit table exists
- [ ] Logs sensitive operations
- [ ] Immutable logs

---

### Area 3: Application Security (20% weight)

#### Check 3.1: Middleware/Interceptors

**What to verify:** Request security

**How to verify:**
```bash
# Check middleware
cat apps/web/src/proxy.ts
```

**Success Criteria:**
- [ ] Auth checks
- [ ] Tenant isolation
- [ ] Input validation

---

#### Check 3.2: Error Handling

**What to verify:** Safe error responses

**How to verify:**
```bash
# Check error handlers
ls apps/web/src/app/*error.tsx
```

**Success Criteria:**
- [ ] No sensitive data in errors
- [ ] Proper error logging
- [ ] User-friendly messages

---

### Area 4: Secrets Management (10% weight)

#### Check 4.1: No Hardcoded Secrets

**What to verify:** Secrets in environment

**How to verify:**
```bash
# Search for secrets
rg -n "password|secret|api[_-]?key|service_role" apps/web/src
```

**Success Criteria:**
- [ ] No hardcoded credentials
- [ ] Environment variables used
- [ ] Service keys secured

---

## Parallel Verification Strategy

### Subagent 1: Database Security
**Task:** Verify RLS, permissions
**Commands:** `supabase/migrations/004_rls_policies.sql`, `supabase/migrations/005_rbac_system.sql`

### Subagent 2: Application Security
**Task:** Verify middleware, error handling
**Files:** `apps/web/src/proxy.ts`, `apps/web/src/app/error.tsx`, `apps/web/src/app/global-error.tsx`

### Subagent 3: Audit System
**Task:** Verify logging
**Commands:** `SELECT * FROM audit_log ORDER BY timestamp DESC LIMIT 10;`

## Success Criteria Summary

| Area | Weight | Required |
|------|--------|----------|
| Access Controls | 40% | âœ… PASS |
| Audit Logging | 30% | âœ… PASS |
| Application Security | 20% | âœ… PASS |
| Secrets Management | 10% | âœ… PASS |

## Common Issues

### Issue: Missing Access Controls
**Fix:** Add RLS or middleware checks

---

**Template Version:** 1.0




