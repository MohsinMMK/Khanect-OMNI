# Phase Verification Framework

Reusable framework for autonomous phase-based project verification.

## Purpose

Use this folder to verify project phases in a consistent way, track status, and generate dated reports.

## Minimal Workflow

1. Read `.phaseverify/INDEX.md`.
2. Open the phase file in `phases-foundation/` or `phases-active/`.
3. Execute the checks in that phase file.
4. Write report(s) in `.phaseverify/reports/`.
5. Update `.phaseverify/INDEX.md`.
6. Update `.phaseverify/phases-foundation/STATUS.md` or `.phaseverify/phases-active/STATUS.md`.

## Core Files

- `README.md`: single source for setup + usage
- `SKILL.md`: agent execution protocol
- `INDEX.md`: master phase status table
- `TEMPLATE.md`: template for new phase files
- `phases-foundation/`: concise checks for stable phases
- `phases-active/`: detailed checks for recent/high-risk phases
- `reports/`: generated verification output

## Report Naming Rules

- Summary: `YYYY-MM-DD-all-phases-summary.md`
- Per phase: `YYYY-MM-DD-phase-XX-report.md`
- Do not create `*-active-phases-summary.md`.

## Setup (New Project)

Copy the entire `.phaseverify/` folder, then customize:

1. `.phaseverify/INDEX.md`
2. `.phaseverify/phases-foundation/phase-*.md`
3. `.phaseverify/phases-active/phase-*.md`
4. `.phaseverify/phases-foundation/STATUS.md` and `.phaseverify/phases-active/STATUS.md`

## Folder Structure

See `.phaseverify/FOLDER_STRUCTURE.md` for the compact tree and folder intent.

## Notes

- Foundation phases are low-frequency rechecks.
- Active phases should be re-verified before production.

---

Framework version: 1.1
