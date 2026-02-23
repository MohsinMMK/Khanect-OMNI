# Phase 15: Security Hardening

## Metadata

| Field | Value |
|-------|-------|
| **Phase** | 15 |
| **Name** | Security Hardening |
| **Status** | [Status] |
| **Dependencies** | [Earlier phases] |

## Objectives

1. Implement access controls
2. Set up audit logging
3. Secure data isolation
4. Error handling safety

## Deliverables

| Item | Location | Purpose |
|------|----------|---------|
| Access Control | [path] | Authentication/authorization |
| Audit System | [path] | Activity logging |
| Security Config | [path] | Security settings |

## Verification Checklist

### Area 1: Access Controls (40% weight)

#### Check 1.1: Row-Level Security

**What to verify:** Data access controls implemented

**How to verify:**
```sql
-- Check RLS or equivalent
-- [customize for your database]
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
cat [roles-config-file]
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
SELECT * FROM [audit-table] LIMIT 1;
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
cat [middleware-file]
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
ls [error-handlers]/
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
grep -r "password\|secret\|key" [source-dir] --include="*.[ext]"
```

**Success Criteria:**
- [ ] No hardcoded credentials
- [ ] Environment variables used
- [ ] Service keys secured

---

## Parallel Verification Strategy

### Subagent 1: Database Security
**Task:** Verify RLS, permissions
**Commands:** [custom SQL checks]

### Subagent 2: Application Security
**Task:** Verify middleware, error handling
**Files:** [middleware files]

### Subagent 3: Audit System
**Task:** Verify logging
**Commands:** [audit checks]

## Success Criteria Summary

| Area | Weight | Required |
|------|--------|----------|
| Access Controls | 40% | ✅ PASS |
| Audit Logging | 30% | ✅ PASS |
| Application Security | 20% | ✅ PASS |
| Secrets Management | 10% | ✅ PASS |

## Common Issues

### Issue: Missing Access Controls
**Fix:** Add RLS or middleware checks

---

**Template Version:** 1.0
