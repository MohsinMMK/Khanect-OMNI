# Phase Verification Skill

> Reusable skill for autonomous phase-based project verification

⚠️ **Prerequisite:** This skill requires the entire `.phaseverify/` folder structure. See [SETUP.md](SETUP.md) for installation.

## Skill Name

`phase-verification` - Verify software project phases using structured protocols

## When to Use

Use this skill when:
- User wants to verify project phases
- User asks "Verify Phase X"
- User asks "Check all phases"
- User asks "What's the status of Phase X?"
- User asks "What's missing in Phase X?"

## How to Use

### Step 1: Understand the Structure

```
Read: .phaseverify/FOLDER_STRUCTURE.md
```

This explains:
- `phases-foundation/` = Early phases (concise)
- `phases-active/` = Recent phases (detailed)
- `reports/` = Generated output

### Step 2: Check Status

```
Read: .phaseverify/INDEX.md
```

This shows:
- All phases and their status
- Which folder each phase is in
- Last verification date

### Step 3: Execute Verification

**For active phases (detailed):**
```
Read: .phaseverify/phases-active/phase-XX-name.md
Follow the verification checklist
Use parallel subagents if specified
```

**For foundation phases (concise):**
```
Read: .phaseverify/phases-foundation/phase-XX-name.md
Run quick sanity checks
```

### Step 4: Generate Report

```
Create: .phaseverify/reports/YYYY-MM-DD-phase-XX-report.md
Include:
- Date and phase name
- Pass/fail status for each item
- Issues found
- Recommendations
```

### Step 5: Update Status

```
Update: .phaseverify/INDEX.md with new status
Update: .phaseverify/phases-active/STATUS.md or phases-foundation/STATUS.md
```

## Response Format

Always provide:
1. **Overall Status:** ✅ PASS / ⚠️ PARTIAL / ❌ FAIL
2. **Score:** X/Y or X%
3. **Critical Issues:** Any blockers
4. **Summary:** What works, what doesn't

## Key Files

| File | Purpose |
|------|---------|
| `.phaseverify/README.md` | Framework overview |
| `.phaseverify/FOLDER_STRUCTURE.md` | Organization guide |
| `.phaseverify/INDEX.md` | Master phase list |
| `.phaseverify/QUICKSTART.md` | Quick reference |
| `.phaseverify/TEMPLATE.md` | Create new phases |

## Folder Meanings

| Folder | Content | Priority |
|--------|---------|----------|
| `phases-foundation/` | Early phases, baselined | Low |
| `phases-active/` | Recent phases, needs verification | High |
| `reports/` | Generated output | N/A |

## Status Icons

| Icon | Meaning |
|------|---------|
| ✅ | Pass |
| ✅✅ | Exceeds expectations |
| ⚠️ | Warning |
| ❌ | Fail |
| ⏸️ | Deferred |

## Example Usage

### User: "Verify Phase 15"

```
Agent:
1. Read .phaseverify/INDEX.md
2. Found Phase 15 in phases-active/
3. Read .phaseverify/phases-active/phase-15-*.md
4. Executed verification with subagents
5. Generated .phaseverify/reports/YYYY-MM-DD-phase-15-report.md
6. Output summary:
   - Overall: ⚠️ PARTIAL (85%)
   - Critical: [issue found]
   - Verdict: Fix before production
```

## Setting Up in New Projects

1. Copy `.phaseverify/` folder to new project
2. Customize `INDEX.md` with project phases
3. Create phase files from `TEMPLATE.md`
4. Place early phases in `phases-foundation/`
5. Place recent phases in `phases-active/`

## Best Practices

1. Always read FOLDER_STRUCTURE.md first
2. Check INDEX.md for current status
3. Use parallel subagents for detailed phases
4. Generate reports after verification
5. Update status files after completion

---

**Skill Version:** 1.0
