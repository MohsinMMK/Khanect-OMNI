# Phase Verification Framework

Reusable framework for autonomous phase-based project verification.

## Purpose

Use this folder to verify project phases in a consistent way, track status, and generate reports with explicit in-file dates.

## Minimal Workflow

1. Run runtime env preflight: `bun run preflight:web-runtime`.
2. Read `.phaseverify/INDEX.md`.
3. Open the phase file in `phases/`.
4. Execute the checks in that phase file.
5. Write report(s) in `.phaseverify/reports/`.
6. Update `.phaseverify/INDEX.md`.
7. Update `.phaseverify/phases/STATUS.md`.

## Core Files

- `README.md`: single source for setup + usage
- `SKILL.md`: agent execution protocol
- `INDEX.md`: master phase status table
- `TEMPLATE.md`: template for new phase files
- `phases/`: all phase files (01-21) + unified status
- `reports/`: generated verification output

## Report Naming Rules

- Summary: `all-phases-summary.md`
- Per phase: `phase-XX-report.md`
- Keep the verification date inside each file body (for example: `**Date:** YYYY-MM-DD`).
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
- Baseline refresh was executed for phases 01-08 on 2026-02-25.
- Detailed verification is completed for phases 09-21 in the current cycle (2026-02-25).
- Unified summary now covers phases 01-21 in `reports/all-phases-summary.md`.
- Deploy pipelines should run `bun run preflight:web-runtime:deploy` before `build:web:deploy`.

---

Framework version: 1.3
