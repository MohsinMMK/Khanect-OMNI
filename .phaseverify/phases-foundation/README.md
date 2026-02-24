# Foundation Phases

> Early project phases that are baselined and stable

## Overview

**Category:** Foundation / Baselined  
**Detail Level:** Concise  
**Priority:** Low (only if issues arise)

These phases represent the core project foundation. They are considered stable and complete.

## Status

See STATUS.md for current state of all foundation phases.

## Verification Approach

Use **concise verification** for these phases:

```
1. Read the phase file (short checklist)
2. Run quick sanity checks
3. Verify basic functionality
4. No detailed report needed unless issues found
```

## When to Verify

Only verify if:
- Regression detected
- Major refactor occurs
- Security audit required
- Explicit user request

## File Format

Foundation phase files are concise:

```markdown
## Verification

### Check: Feature Name
- [ ] Criteria 1
- [ ] Criteria 2

**Status:** Complete
```

## Related

- Main index: [../INDEX.md](../INDEX.md)
- Active phases: [../phases-active/README.md](../phases-active/README.md)
- Folder structure: [../FOLDER_STRUCTURE.md](../FOLDER_STRUCTURE.md)

---

**Framework Version:** 1.0

