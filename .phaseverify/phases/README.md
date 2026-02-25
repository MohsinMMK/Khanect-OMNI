# Phase Files

> Unified phase verification files for phases 01-21

## Overview

All phase verification files now live in one folder: `phases/`.

This keeps verification simple while still allowing different depth by phase range.

## Folder Contents

- `phase-01-*.md` to `phase-21-*.md`
- `STATUS.md` (single status source for all phases)
- `README.md` (this guide)

## Verification Modes

| Phase Range | Approach | Typical Output |
|-------------|----------|----------------|
| 01-08 | Concise baseline verification | Update status/index; report optional unless requested |
| 09-21 | Detailed verification (completed in current cycle) | Per-phase report + summary + status/index updates |

Current verified range:
- Detailed verification completed for phases **09-21** (2026-02-25).
- Baseline verification refreshed for phases **01-08** (2026-02-25).

## Standard Update Flow

1. Open the target `phase-XX-*.md` file.
2. Run checks in that file.
3. Write or update reports in `../reports/` if required by that phase.
4. Update `STATUS.md`.
5. Update `../INDEX.md`.
6. Confirm links and dates are consistent across all updated files.

## Naming

- Phase files: `phase-XX-*.md`
- Status summary: `STATUS.md`
- Summary report: `all-phases-summary.md`
- Phase report: `phase-XX-report.md`

## Consistency Rules

- Keep phase names identical in phase file, `STATUS.md`, and `INDEX.md`.
- Use explicit dates (`YYYY-MM-DD`) for verification entries.
- Store verification dates inside report content, not in report filenames.
- Do not create separate folder-level status files outside `phases/`.

## Related

- Main index: [../INDEX.md](../INDEX.md)
- Reports: [../reports/](../reports/)
- Folder structure: [../FOLDER_STRUCTURE.md](../FOLDER_STRUCTURE.md)

---

**Framework Version:** 1.3  
**Last Updated:** 2026-02-25
