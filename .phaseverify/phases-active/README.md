# Active Phases

> Recent phases that need detailed verification

## Overview

**Category:** Active / Recent  
**Detail Level:** Detailed  
**Priority:** High (verify before production)

These phases represent recent work that needs thorough validation.

## Status

See STATUS.md for:
- Current phase status
- Blocking issues
- Production readiness

## Verification Approach

Use **detailed verification** for these phases:

```
1. Read the phase file (detailed protocol)
2. Use parallel subagents if specified
3. Run all checks in verification checklist
4. Generate report in ../reports/
5. Update STATUS.md
```

## When to Verify

Must verify before:
- Production deployment
- Security audits
- Compliance reviews
- Major releases

## File Format

Active phase files are detailed:

```markdown
## Verification Checklist

### Area 1: Category

#### Check 1.1: Specific Check
**What to verify:** Description
**How to verify:** Commands/steps
**Success Criteria:**
- [ ] Criteria 1
- [ ] Criteria 2

### Parallel Verification Strategy
**Subagent 1:** Task A
**Subagent 2:** Task B
```

## Related

- Main index: [../INDEX.md](../INDEX.md)
- Foundation phases: [../phases-foundation/README.md](../phases-foundation/README.md)
- Folder structure: [../FOLDER_STRUCTURE.md](../FOLDER_STRUCTURE.md)

---

**Framework Version:** 1.0
