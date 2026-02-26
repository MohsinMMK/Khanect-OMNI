# Backend Execution Template
Last Updated: 2026-02-26


> **Carl Skill**: superpowers  
> **Worktree**: `.carl/contexts/backend`

## Pre-Execution Checklist

- [ ] GSD Plan phase approved
- [ ] HIPAA checklist completed
- [ ] API contract defined
- [ ] Database schema changes documented

## Execution Steps

### 1. Database Layer
```
[ ] Create migration file
[ ] Add RLS policies
[ ] Create indexes
[ ] Run migration locally
```

### 2. API Layer
```
[ ] Define Zod schemas
[ ] Implement route handler
[ ] Add authentication middleware
[ ] Add tenant isolation
[ ] Implement audit logging
```

### 3. Business Logic
```
[ ] Implement core logic
[ ] Add PHI validation
[ ] Add consent verification
[ ] Error handling (no PHI in errors)
```

### 4. Testing
```
[ ] Unit tests
[ ] Integration tests
[ ] Security tests (SQL injection, etc.)
[ ] RLS policy tests
```

## Exit Gates (Auto-Verified)

| Gate | Status | Notes |
|------|--------|-------|
| PHI Validation | ⬜ | No plaintext PHI |
| Audit Logging | ⬜ | All access logged |
| RLS Enabled | ⬜ | Tenant isolation working |
| Encryption | ⬜ | At rest + transit |

## Output

- **Commit Hash**: `_______`
- **Files Changed**: `_______`
- **Test Coverage**: `_______%`
- **Security Scan**: ⬜ PASS | ⬜ FAIL

---

**Next**: Proceed to GSD Verify phase

