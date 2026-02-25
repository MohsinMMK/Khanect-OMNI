# Phase Verification Framework

Reusable framework for autonomous phase-based project verification.

## Purpose

Use this folder to verify project phases in a consistent way, track status, and generate dated reports.

## Minimal Workflow

1. Read `.phaseverify/INDEX.md`.
2. Open the phase file in `phases/`.
3. Execute the checks in that phase file.
4. Write report(s) in `.phaseverify/reports/`.
5. Update `.phaseverify/INDEX.md`.
6. Update `.phaseverify/phases/STATUS.md`.

## Core Files

- `README.md`: single source for setup + usage
- `SKILL.md`: agent execution protocol
- `INDEX.md`: master phase status table
- `TEMPLATE.md`: template for new phase files
- `phases/`: all phase files (01-21) + unified status
- `reports/`: generated verification output

## Report Naming Rules

- Summary: `YYYY-MM-DD-all-phases-summary.md`
- Per phase: `YYYY-MM-DD-phase-XX-report.md`
- Do not create `*-active-phases-summary.md`.

## Setup (New Project)

Copy the entire `.phaseverify/` folder, then customize:

1. `.phaseverify/INDEX.md`
2. `.phaseverify/phases/phase-*.md`
3. `.phaseverify/phases/STATUS.md`

## Folder Structure

See `.phaseverify/FOLDER_STRUCTURE.md` for the compact tree and folder intent.

## Notes

- Phases 01-08 are low-frequency baseline rechecks.
- Detailed verification is completed for phases 09-21 in the current cycle.

---

Framework version: 1.3
