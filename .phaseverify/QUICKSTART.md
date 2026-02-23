# Quick Start: Phase Verification

> One-page reference for phase verification

## Common Commands

### Verify a Single Phase

```
User: "Verify Phase 15"

Agent:
1. Read INDEX.md - find phase location
2. Read phases-active/phase-15-*.md
3. Execute verification checklist
4. Generate report
5. Output summary
```

### Check All Phases

```
User: "Verify all phases"

Agent:
1. Read INDEX.md
2. For each active phase:
   - Execute verification
   - Update status
3. Generate summary report
```

### Check Status

```
User: "What's the status of Phase 15?"

Agent:
1. Read phases-active/STATUS.md
2. Read phases-active/phase-15-*.md
3. Check reports/ for latest report
4. Output current status
```

## File Locations

| Task | File |
|------|------|
| See all phases | INDEX.md |
| Check foundation status | phases-foundation/STATUS.md |
| Check active status | phases-active/STATUS.md |
| Verify foundation phase | phases-foundation/phase-XX-*.md |
| Verify active phase | phases-active/phase-XX-*.md |
| Create new phase | TEMPLATE.md |

## Status Quick Reference

| Icon | Meaning |
|------|---------|
| ✅ | Pass |
| ✅✅ | Exceeds expectations |
| ⚠️ | Warning |
| ❌ | Fail |
| ⏸️ | Deferred |

## Report Naming

- `YYYY-MM-DD-all-phases-summary.md` - Multi-phase
- `YYYY-MM-DD-phase-XX-report.md` - Single phase

---

**Framework Version:** 1.0
