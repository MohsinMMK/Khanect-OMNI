# Phase Verification Skill
Last Updated: 2026-02-26


Reusable skill for autonomous phase-based project verification.

## Skill Name

`phase-verification`

## When to Use

Use this skill when the user asks to:
- Verify a specific phase
- Verify all phases
- Check phase status or gaps
- Generate/update phase verification reports

## Required Read Order

1. `.phaseverify/README.md`
2. `.phaseverify/INDEX.md`
3. Target phase file in `phases/`

## Execution Flow

1. Run `bun run preflight:web-runtime` before runtime/API checks.
2. Identify phase from `INDEX.md`.
3. Run the checks from the phase file.
4. Generate report(s) in `.phaseverify/reports/`.
5. Update status files and `INDEX.md`.

## Report Output Rules

- Summary: `all-phases-summary.md`
- Per phase: `phase-XX-report.md`
- Date must be recorded inside the markdown file body, not in the filename/title.
- Never create `*-active-phases-summary.md`.

## Response Format

Always provide:
1. Overall status: `PASS`, `PARTIAL`, or `FAIL`
2. Score: percentage or checklist ratio
3. Critical issues: blockers first
4. Recommendations: concrete next steps

## Key Files

| File | Purpose |
|------|---------|
| `.phaseverify/README.md` | Setup + usage |
| `.phaseverify/INDEX.md` | Master phase list and status |
| `.phaseverify/TEMPLATE.md` | New phase file template |
| `.phaseverify/phases/STATUS.md` | Unified status summary |

## Best Practices

1. Keep status/report dates explicit.
2. Prefer per-phase reports for actionable issues.
3. Use parallel subagents for independent verification tasks.
4. Update status docs in the same pass as report generation.

---

Skill version: 1.2

