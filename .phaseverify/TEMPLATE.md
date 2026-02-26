# Phase XX: [Phase Name]
Last Updated: 2026-02-26


## Metadata

| Field | Value |
|-------|-------|
| **Phase** | XX |
| **Name** | [Name] |
| **Status** | [planned / in-progress / complete / verified] |
| **Dependencies** | Phase XX, Phase YY |

## Objectives

> What this phase aims to achieve

1. [Objective 1]
2. [Objective 2]
3. [Objective 3]

## Deliverables

| Item | Location | Purpose |
|------|----------|---------|
| File A | `path/to/file` | Description |
| File B | `path/to/file` | Description |

## Pre-Verification Setup

```bash
# Any setup commands
```

## Verification Checklist

### Area 1: [Category]

#### Check 1.1: [Specific Check]

**What to verify:** [Description]

**How to verify:**
```bash
# Commands or code to run
```

**Success Criteria:**
- [ ] Criteria 1
- [ ] Criteria 2
- [ ] Criteria 3

**Location to check:**
- `path/to/file1`
- `path/to/file2`

---

### Area 2: [Category]

#### Check 2.1: [Specific Check]

**What to verify:** [Description]

**Expected Result:** [What should happen]

**Success Criteria:**
- [ ] Criteria 1
- [ ] Criteria 2

---

## Parallel Verification Strategy (Optional)

For complex phases, use parallel subagents:

### Subagent 1: [Area 1]
**Task:** [Description]
**Files:** [Paths]
**Checks:**
- Check X
- Check Y

### Subagent 2: [Area 2]
**Task:** [Description]
**Files:** [Paths]
**Checks:**
- Check Z
- Check W

## Success Criteria Summary

| Area | Weight | Required Status |
|------|--------|-----------------|
| [Area 1] | 30% | ✅ PASS |
| [Area 2] | 40% | ✅ PASS |
| [Area 3] | 30% | ⚠️ WARNING acceptable |

**Overall Pass Threshold:** 80%

## Common Issues & Fixes

### Issue 1: [Problem]

**Symptom:** [What you see]

**Fix:**
```bash
# Fix commands
```

## Rollback Plan

If verification fails:

```bash
# Rollback steps
```

## Post-Verification Steps

After successful verification:

1. [ ] Update INDEX.md
2. [ ] Generate report in reports/
3. [ ] Tag the commit

## Notes

> Additional context or known limitations

---

**Template Version:** 1.0

