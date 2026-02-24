# Phase Verification Folder Structure

Compact map of the `.phaseverify/` layout.

## Tree

```text
.phaseverify/
|-- README.md
|-- SKILL.md
|-- FOLDER_STRUCTURE.md
|-- INDEX.md
|-- TEMPLATE.md
|-- phases-foundation/
|   |-- README.md
|   |-- STATUS.md
|   `-- phase-*.md
|-- phases-active/
|   |-- README.md
|   |-- STATUS.md
|   `-- phase-*.md
`-- reports/
    |-- YYYY-MM-DD-all-phases-summary.md
    `-- YYYY-MM-DD-phase-XX-report.md
```

## Folder Intent

- `phases-foundation/`: concise verification for stable phases.
- `phases-active/`: detailed verification for recent/high-priority phases.
- `reports/`: dated outputs generated from verification runs.

## Naming Rules

- Summary report: `YYYY-MM-DD-all-phases-summary.md`
- Single phase report: `YYYY-MM-DD-phase-XX-report.md`

---

Framework version: 1.1
