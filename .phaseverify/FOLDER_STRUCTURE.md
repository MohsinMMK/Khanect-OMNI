# Phase Verification Folder Structure
Last Updated: 2026-02-26


Compact map of the `.phaseverify/` layout.

## Tree

```text
.phaseverify/
|-- README.md
|-- SKILL.md
|-- FOLDER_STRUCTURE.md
|-- INDEX.md
|-- TEMPLATE.md
|-- phases/
|   |-- README.md
|   |-- STATUS.md
|   `-- phase-*.md
`-- reports/
    |-- all-phases-summary.md
    `-- phase-XX-report.md
```

## Folder Intent

- `phases/`: all phase verification files in one place (01-21) with one status summary.
- `reports/`: verification outputs generated from verification runs (dates are stored inside files).

## Naming Rules

- Summary report: `all-phases-summary.md`
- Single phase report: `phase-XX-report.md`

---

Framework version: 1.2

