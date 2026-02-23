# Phase Verification Index

> Master index of all project phases and their verification status

## Quick Reference

| Phase | Name | Status | Last Verified | Report |
|-------|------|--------|---------------|--------|
| 01 | [Phase Name] | [Status] | [Date] | [Link] |
| 02 | [Phase Name] | [Status] | [Date] | [Link] |
| ... | ... | ... | ... | ... |

*Customize this table with your project's phases.*

## Status Legend

| Status | Description |
|--------|-------------|
| ✅ Complete | All criteria met, production ready |
| 🟡 Mostly Complete | Functional with minor gaps |
| ⚠️ Partial | Functional but has issues |
| ❌ Incomplete | Critical gaps, not production ready |
| ⏸️ Deferred | Intentionally postponed |
| 🔄 In Progress | Currently being implemented |

## Folder Locations

- **Foundation phases:** `phases-foundation/` (concise verification)
- **Active phases:** `phases-active/` (detailed verification)
- **Reports:** `reports/` (generated output)

## How to Use This Index

### To verify a specific phase:
```
1. Find phase in table above
2. Read: phases-foundation/phase-XX-name.md (if foundation)
   OR: phases-active/phase-XX-name.md (if active)
3. Execute verification steps
4. Generate report in reports/
5. Update this INDEX.md
```

### To verify all active phases:
```
For each phase in phases-active/:
    Read phase file
    Execute verification
    Update status in this file
Generate summary report
```

## Phase Categories

### Foundation Phases (phases-foundation/)
- Early project work
- Baselined and stable
- Concise verification

### Active Phases (phases-active/)
- Recent work
- Needs thorough validation
- Detailed verification protocols

---

**Customize this file with your project's specific phases and status.**
