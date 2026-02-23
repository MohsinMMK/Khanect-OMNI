# How to Use Phase Verification

> Detailed guide for using the phase verification framework

## Overview

This framework helps verify software project phases using structured protocols. It works with any project that has defined phases.

## Scenario 1: "Verify Phase X"

### User Request
```
"Verify Phase 15"
```

### Agent Response
```
I'll verify Phase 15 using the phase verification framework.

Step 1: Reading phase information
→ INDEX.md (find phase details)
→ phases-active/phase-15-*.md (get verification steps)

Step 2: Executing verification
[Follow the checklist in the phase file]
[Use subagents if specified]

Step 3: Generating report
→ reports/YYYY-MM-DD-phase-15-report.md

Step 4: Output summary
Status: [PASS/PARTIAL/FAIL]
Issues: [Any findings]
```

## Scenario 2: "Check all phases"

### Process
```
1. Read INDEX.md
2. Identify active phases (phases-active/)
3. For each active phase:
   - Read phase file
   - Execute verification
   - Record results
4. Generate: reports/YYYY-MM-DD-all-phases-summary.md
5. Update INDEX.md with new status
```

## Scenario 3: "What's missing in Phase X?"

### Process
```
1. Read phases-active/phase-X-*.md
2. Check the "Deliverables" section
3. Check the "Success Criteria" section
4. List missing items
5. Provide recommendations
```

## Understanding the Folders

### phases-foundation/
- Early project phases
- Concise verification files
- Usually marked complete
- Verify only if issues arise

### phases-active/
- Recent phases
- Detailed verification protocols
- Mix of complete/partial/incomplete
- Always verify before production

### reports/
- Generated output only
- Created after verification runs
- Date-prefixed filenames

## Creating New Phase Verifications

1. Copy TEMPLATE.md
2. Rename to phase-XX-descriptive-name.md
3. Fill in:
   - Objectives
   - Deliverables
   - Verification steps
   - Success criteria
4. Place in appropriate folder
5. Update INDEX.md

## Verification Checklist for Agents

When verifying any phase:

- [ ] Read the phase file
- [ ] Check dependencies
- [ ] Follow verification steps
- [ ] Use subagents if specified
- [ ] Check file existence
- [ ] Verify code quality
- [ ] Test functionality
- [ ] Validate security
- [ ] Generate report
- [ ] Update INDEX.md
- [ ] Provide clear summary

---

**Framework Version:** 1.0
