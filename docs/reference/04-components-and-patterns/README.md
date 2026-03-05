# 04 Components and Patterns

Use this folder when the task is about reusable UI patterns, component architecture, cards, forms, alerts, tables, navigation, or master-detail composition.

## Primary Decisions

- Build from tokens upward. Components should not own their own color or spacing system.
- Favor reusable, typed patterns over one-off markup.
- Use CVA or equivalent variant patterns where component variants are real product concepts.
- Prefer composition (`asChild`, slot-like patterns, compound components) over prop explosion.
- Encode medical urgency with layout, typography, and semantic state before adding color or motion.

## Pattern Set

| Pattern | Default treatment | See |
| --- | --- | --- |
| Patient cards | semantic surface, left-priority emphasis, dense scan order | `connected-master-detail.md` |
| Stats cards | `bg-card`, `rounded-2xl`, `border`, `p-5` | `statistics-page.md` |
| Sidebar navigation | `200px/64px`, icon-first collapsed state, sidebar tokens | `left-sidebar.md` |
| Settings forms | `bg-card`, `rounded-2xl`, `p-6`, neutral controls | `settings-page.md` |
| Alerts | semantic urgency, minimal animation, instant critical display | screen-specific |
| Master-detail | locked shell and shared selected-state treatment | `connected-master-detail.md` |
| Data-dense panels | scanning over decoration | `patient-detail-page.md`, `statistics-page.md` |

## Hard Rules

- No arbitrary spacing or direct hex colors inside reusable components.
- Keep state, layout, and visual treatment separable.
- Optimize components for scanning, not decoration.
- If a component belongs to a known screen pattern, check its screen spec before changing structure.

## Composition Rules

- Use shared tokens first, then screen-specific overrides only when the spec requires them.
- Keep component variants tied to actual product states, not purely stylistic options.
- Keep shell, content, and state treatment separable.
- When selected and detail views share a treatment, document that pairing explicitly.

## Common Checks

- If a component needs a one-off magic number, check the relevant screen spec first.
- If a component variant exists only for visual taste and not product meaning, remove it.
- If a reusable component knows too much about screen layout, push that concern upward.

## Open This Next

- Screen-specific patterns:
  - [connected-master-detail.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/connected-master-detail.md)
  - [left-sidebar.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/left-sidebar.md)
  - [right-sidebar.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/right-sidebar.md)
  - [settings-page.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/settings-page.md)
  - [statistics-page.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/statistics-page.md)
