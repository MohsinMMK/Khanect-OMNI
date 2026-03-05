# 03 Typography and Data Display

Use this folder when the task changes font choice, type scale, table readability, vital-sign display, IDs, labels, or dense medical content.

## Primary Decisions

- Use `Inter` for UI text and `JetBrains Mono` for IDs, codes, and fixed-width numeric displays.
- Use a condensed but clear hierarchy that supports dense hospital workflows.
- Numeric clinical data should use tabular figures where alignment matters.
- Text should be optimized for scanning before ornament.

## Preferred Scale

| Token | Size | Weight | Use |
| --- | --- | --- | --- |
| `hero` | `48px` | `600` | hero metrics and rare headline states |
| `h1` | `36px` | `600` | page titles |
| `h2` | `30px` | `600` | section headers |
| `h3` | `24px` | `600` | card titles |
| `h4` | `20px` | `600` | subsection headers |
| `h5` | `18px` | `600` | labels and prominent names |
| `h6` | `16px` | `600` | compact headers |
| `body` | `14px` | `400` | default UI text |
| `small` | `13px` | `400` | secondary content |
| `caption` | `12px` | `500` | labels and captions |
| `micro` | `11px` | `500` | timestamps and badges |

## Data Display Rules

| Case | Rule |
| --- | --- |
| Vitals and numbers | use `tabular-nums` |
| MRNs and encounter IDs | use `font-mono` |
| Diagnostic or coding strings | keep monospace and secondary emphasis |
| Clinical sections | prefer stronger contrast and shorter lines |
| Analytics cards | prioritize scan-first hierarchy over prose-like text |

## Hard Rules

- Use tabular numbers for vitals, counts, and aligned medical values.
- Use monospace for MRNs, encounter IDs, and similar codes.
- Keep line length under control for explanatory text.
- Prefer stronger contrast and simpler hierarchy for clinical and operational surfaces.
- Do not introduce decorative or novelty fonts into product UI.

## Common Checks

- If a numeric value is jumping horizontally across rows, it likely needs `tabular-nums`.
- If an ID looks like normal prose, it likely needs `font-mono`.
- If secondary text is taking visual priority over the main measure, the hierarchy is wrong.

## Open This Next

- Pattern-specific examples:
  - [connected-master-detail.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/connected-master-detail.md)
  - [patient-detail-page.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/patient-detail-page.md)
  - [statistics-page.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/statistics-page.md)
  - [settings-page.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/settings-page.md)
