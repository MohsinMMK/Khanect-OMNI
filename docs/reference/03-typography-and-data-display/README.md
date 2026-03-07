# 03 Typography and Data Display

Use this folder when the task changes font choice, type scale, table readability, vital-sign display, IDs, labels, or dense medical content.

## Primary Decisions

- Use **Outfit** for UI text (configured in `layout.tsx`).
- Use **JetBrains Mono** or system monospace for IDs, codes, and fixed-width numeric displays.
- Use a condensed but clear hierarchy that supports dense hospital workflows.
- Numeric clinical data should use tabular figures where alignment matters.
- Text should be optimized for scanning before ornament.

## Font Configuration

**Primary font:** Outfit (sans-serif)
- Configured in `apps/web/src/app/layout.tsx`
- Applied via `var(--font-sans)` in globals.css

**Monospace font:** System monospace stack
- `ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace`
- Applied via `var(--font-mono)` in globals.css

## Type Scale

| Token | Size | Weight | Line Height | Use |
| --- | --- | --- | --- | --- |
| `hero` | `48px` | `600` | `1.1` | Hero metrics, rare headlines |
| `h1` | `36px` | `600` | `1.2` | Page titles |
| `h2` | `30px` | `600` | `1.2` | Section headers |
| `h3` | `24px` | `600` | `1.3` | Card titles |
| `h4` | `20px` | `600` | `1.4` | Subsection headers |
| `h5` | `18px` | `600` | `1.4` | Labels, prominent names |
| `h6` | `16px` | `600` | `1.4` | Compact headers |
| `body` | `14px` | `400` | `1.5` | Default UI text |
| `small` | `13px` | `400` | `1.5` | Secondary content |
| `caption` | `12px` | `500` | `1.4` | Labels, captions |
| `micro` | `11px` | `500` | `1.3` | Timestamps, badges |
| `tiny` | `10px` | `500` | `1.2` | Day headers, week numbers |

## Typography Patterns

### Headings

All headings use `font-semibold tracking-tight` (from globals.css):

```css
h1, h2, h3, h4, h5, h6 {
  @apply font-semibold tracking-tight;
  color: var(--text-primary);
}
```

### Body Text

```css
p {
  color: var(--text-muted);
}
```

### Data Display Rules

| Case | Rule | Example |
| --- | --- | --- |
| Vitals and numbers | Use `tabular-nums` | Heart rate, BP readings |
| MRNs and encounter IDs | Use `font-mono` | `MRN: 12345678` |
| Diagnostic codes | Monospace + secondary emphasis | ICD-10 codes |
| Clinical sections | Stronger contrast, shorter lines | Patient vitals panel |
| Analytics cards | Scan-first hierarchy | KPI cards |
| Timestamps | `text-xs` or `text-[11px]` | `Updated 2 min ago` |

## Tailwind Typography Classes

| Class | Effect |
| --- | --- |
| `font-sans` | Outfit (or system fallback) |
| `font-mono` | Monospace stack |
| `tabular-nums` | Fixed-width numerals |
| `tracking-tight` | Tighter letter-spacing |
| `tracking-wide` | Wider letter-spacing |
| `leading-none` | Line height 1 |
| `leading-tight` | Line height 1.25 |
| `leading-snug` | Line height 1.375 |
| `leading-normal` | Line height 1.5 |
| `leading-relaxed` | Line height 1.625 |

## Hard Rules

- Use `tabular-nums` for vitals, counts, and aligned medical values.
- Use `font-mono` for MRNs, encounter IDs, and similar codes.
- Keep line length under control for explanatory text (max 75ch).
- Prefer stronger contrast and simpler hierarchy for clinical and operational surfaces.
- Do not introduce decorative or novelty fonts into product UI.

## Common Checks

- [ ] If a numeric value is jumping horizontally across rows, it likely needs `tabular-nums`.
- [ ] If an ID looks like normal prose, it likely needs `font-mono`.
- [ ] If secondary text is taking visual priority over the main measure, the hierarchy is wrong.
- [ ] If text uses `text-zinc-*` directly, it should use semantic tokens instead.

## Open This Next

- Pattern-specific examples:
  - [connected-master-detail.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/connected-master-detail.md)
  - [patient-detail-page.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/patient-detail-page.md)
  - [statistics-page.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/statistics-page.md)
  - [settings-page.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/settings-page.md)
