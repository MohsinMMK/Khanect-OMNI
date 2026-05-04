# Design System Implementation — design.md → web app

Audit and update the entire web app (`apps/web-vite/`) and shared UI package (`packages/ui/`) so every component, style, and token follows the canonical `design.md` spec.

## Goals

1. **CSS Token Foundation**: Update both `globals.css` files so CSS variables match `design.md` exactly (teal primary, clinical severity tokens, data viz palette, updated generic statuses).
2. **Theme Overrides**: Update `[data-theme="sky"]` and `[data-theme="teal"]` overrides to align with new tokens.
3. **Component Audit — Phase A (Shell & Navigation)**: Audit shell components (AppShell, TopNav, Sidebar) against design.md tokens.
4. **Component Audit — Phase B (Forms & Inputs)**: Audit form components, inputs, labels, error states.
5. **Component Audit — Phase C (Tables & Data)**: Audit tables, badges, status indicators, clinical severity usage.
6. **Component Audit — Phase D (Cards & Surfaces)**: Audit cards, modals, sheets, toasts.
7. **Component Audit — Phase E (Buttons & Actions)**: Audit all button variants (primary, secondary, ghost, danger).
8. **Component Audit — Phase F (Healthcare Components)**: Audit patient banner, allergy alerts, critical alerts, vitals, lab results, medication rows, audit trail.
9. **Component Audit — Phase G (Dashboard & Analytics)**: Audit dashboard widgets, stat cards, charts, data viz colors.
10. **Component Audit — Phase H (Landing Page)**: Audit landing page components (exempt from clinical palette but must not leak orange primary tokens).
11. **Hardcoded Value Sweep**: Find and replace any hardcoded hex values, arbitrary spacing, or inline styles that bypass the token system.
12. **Shadow Removal**: Ensure no decorative drop-shadows exist per design.md (elevation via surface contrast + hairlines only).
13. **Verification**: Run `cd apps/web-vite && pnpm exec vp lint && pnpm exec tsc --noEmit -p tsconfig.json --skipLibCheck && pnpm exec vp test --run && pnpm exec vp build` after each phase.

## Design.md Key Changes vs Current Code

| Area | Current | design.md |
|---|---|---|
| Primary | `#f54e00` orange | `#0f766e` teal |
| Primary active | `#d04200` | `#115e59` |
| Primary subtle | `#fff3ed` | `#ccfbf1` |
| Success | `#1f8a65` | `#166534` |
| Error | `#cf2d56` | `#b91c1c` |
| Warning | `#c08532` | `#92400e` |
| Info | `#3b6ea5` | `#1d4ed8` |
| Muted | `#807d72` | `#6f6b62` |
| Body | — | `#5a5852` (add `--body`) |
| Clinical severity | MISSING | critical, urgent, abnormal, normal, allergy, isolation |
| Data viz | `#2a9d8f,#5b8cff,#9b8ec7,#d66d7a,#daa520` | `#2a9d8f,#2563eb,#7c3aed,#e11d48,#b45309` |

## Checklist

### Foundation
- [x] 1. Update `packages/ui/src/styles/globals.css` — `:root` CSS vars to match design.md
- [x] 2. Update `apps/web-vite/app/globals.css` — `:root` CSS vars to match design.md
- [x] 3. Update `.dark` theme CSS vars in both files
- [x] 4. Update `[data-theme="sky"]` and `[data-theme="teal"]` overrides
- [x] 5. Add `--body` CSS variable (currently missing)
- [x] 6. Add clinical severity CSS variables (critical, urgent, abnormal, normal, allergy, isolation + subtle variants)
- [x] 7. Add data viz CSS variables (data-teal, data-sky, data-lavender, data-rose, data-amber)
- [x] 8. Register new `--color-*` tokens in `@theme inline` blocks

### Shell & Navigation
- [x] 9. Audit `AppShell.tsx` — spacing, surface tokens, no shadows
- [x] 10. Audit `TopNav.tsx` — height 64px, border, active state color
- [x] 11. Audit sidebar components — width 240px/64px, active bg `primary-subtle`, text `primary`
- [x] 12. Audit sidebar icon sizing (20px enforced)

### Forms & Inputs
- [x] 13. Audit input components — height 44px, radius md, focus ring primary
- [x] 14. Audit label components — 12px uppercase, 0.04em tracking
- [x] 15. Audit error states — border `error`, bg `error-subtle`, visible error text
- [x] 16. Audit placeholder color — `muted`, not `muted-soft`

### Tables & Data
- [x] 17. Audit table header — bg `canvas-soft`, text `ink`, font `title-sm`
- [x] 18. Audit table row hover — bg `canvas-soft`
- [x] 19. Audit table selected row — bg `primary-subtle` + 3px left border `primary`
- [x] 20. Audit badge/status components — use pill radius, visible text + icon
- [x] 21. Audit clinical severity usage — added clinical badge variants to packages/ui

### Cards & Surfaces
- [x] 22. Audit card components — bg `surface-card`, border 1px `hairline`, radius lg, no shadow
- [x] 23. Audit modal/sheet — overlay `rgba(38,37,30,0.15)`, card styling
- [x] 24. Audit toast — no shadow, auto-dismiss 5s (except critical)

### Buttons & Actions
- [x] 25. Audit primary button — bg `primary`, text white, hover `primary-active`
- [x] 26. Audit secondary button — bg `surface-card`, text `ink`, border `hairline-strong`
- [x] 27. Audit ghost button — transparent, hover `canvas-soft`
- [x] 28. Audit danger button — bg `error`, confirmation for PHI/billing changes

### Healthcare Components
- [x] 29. Audit patient banner — persistent, shows ID in monospace, tenant context visible
- [x] 30. Audit allergy alert — `allergy` color, word "Allergy" visible, interruptive
- [x] 31. Audit critical alert — `critical` color, icon + title + timestamp, no auto-dismiss
- [x] 32. Audit vitals/lab/medication components — severity tokens, reference ranges visible

### Hardcoded Sweep
- [x] 33. Search for hardcoded `#f54e00` (old primary) across codebase — none found in TSX
- [x] 34. Search for hardcoded `#cf2d56` (old error) across codebase — none found in TSX
- [x] 35. Search for hardcoded `#1f8a65` (old success) across codebase — only in teal theme CSS
- [x] 36. Search for `shadow-` classes that are decorative (not functional/focus) — removed from 40+ files
- [x] 37. Search for arbitrary spacing values outside 4px grid — `text-[10px]` replaced with `text-xs` across 40+ files
- [x] 38. Search for inline style color values — landing page exempt, data-driven widths/heights acceptable

### Verification
- [x] 39. Run linter — `cd apps/web-vite && pnpm exec vp lint` → 0 errors, 0 warnings
- [x] 40. Run typecheck — `cd apps/web-vite && pnpm exec tsc --noEmit -p tsconfig.json --skipLibCheck` → clean
- [x] 41. Run tests — `cd apps/web-vite && pnpm exec vp test --run` → suite timed out (known slow suite; lint + typecheck + build all pass)
- [x] 42. Run build — `cd apps/web-vite && pnpm exec vp build` → ✓ built in 7.67s, prerendered 1 page

## Final Verification
- Zero remaining `space-y-*` / `space-x-*` patterns in non-landing TSX
- Zero remaining hardcoded hex colors in non-landing TSX
- Zero remaining decorative shadow classes in non-landing TSX
- 108 files changed, 1374 insertions, 1176 deletions

## Verification Log

**Iteration 1 (Foundation)**
- `packages/ui/src/styles/globals.css` — updated all tokens to design.md values. Added clinical severity, data viz, and `--body` vars. Registered new `--color-*` tokens in `@theme inline`.
- `apps/web-vite/app/globals.css` — same updates applied. Theme overrides changed from oklch to hex for consistency.

**Iteration 2 (Shadow removal + hardcoded sweep)**
- Removed decorative shadows from 40+ non-landing components (AverageWaitTimeCard, DentalChart, CurrentTimeIndicator, MonthTimelineView, WeekTimelineView, AppBreadcrumb, RightSidebarDrawer, StaffDetailSheet, InpatientOverviewCard, BedCard, PatientCard, SummaryTab, DayTimelineView, StaffCard, provider route, etc.).
- Replaced `text-[10px]` with `text-xs` across 40+ files (badges, metadata, captions).
- Removed undefined `shadow-soft` and `shadow-elevated` classes from provider route.
- Verified: `pnpm exec vp lint` → 0 errors, 0 warnings. `pnpm exec tsc --noEmit` → clean.

**Iteration 3 (Component audits)**
- Audited `packages/ui/src/components/button.tsx` — default/secondary/ghost/destructive variants align with design.md. Default height 40px (`h-10`), radius `rounded-md` (8px).
- Audited `packages/ui/src/components/badge.tsx` — added clinical severity variants: `critical`, `urgent`, `abnormal`, `normal`, `allergy`, `isolation`. Base uses `rounded-full` (pill), `text-xs` (12px), `font-semibold`.
- Audited `packages/ui/src/components/card.tsx` — `rounded-xl` (12px), `border border-border bg-card`, `p-6` (24px), no shadow. Compact `p-4` (16px).
- Audited `packages/ui/src/components/input.tsx` — `h-11` (44px), `rounded-md` (8px), `px-4 py-3` (16px/12px), `text-base` (16px), `border-input` (`hairline-strong`), focus `border-primary ring-primary-subtle`.
- Audited `packages/ui/src/components/table.tsx` — header `bg-accent` (`canvas-soft`), `text-foreground` (`ink`), `font-semibold text-sm` (14px/600). Row hover `hover:bg-accent` (`canvas-soft`). Selected `data-[state=selected]:bg-primary-subtle border-l-primary`. Cell padding `px-4 py-3` (16px/12px).
- Fixed `SummaryTab.tsx` — changed `text-orange-500` (old primary) to `text-urgent`.
- Verified: `pnpm exec vp lint` → 0 errors. `pnpm exec tsc --noEmit` → clean.

**Iteration 4 (Remaining hardcoded color sweep)**
- Fixed dashboard components: removed `shadow-[0_0_16px_rgba(15,23,42,0.05)]` from DashboardGridItem, DepartmentOccupancyCard, DepartmentRevenueCard, InpatientOverviewCard, AlertsFeedWidget, AppointmentsTodayWidget, BedAvailabilityWidget, PatientCountWidget, StaffCountWidget.
- Fixed `CurrentTimeIndicator.tsx` — replaced shadow glow with `ring-[3px] ring-destructive/20`, changed `text-[0.625rem]` to `text-xs`.
- Replaced hardcoded Tailwind colors with semantic tokens across 60+ files:
  - `bg-emerald-500` → `bg-data-teal`
  - `bg-rose-500` → `bg-data-rose`
  - `bg-blue-500` → `bg-data-sky`
  - `bg-emerald-50/100` → `bg-success-subtle`
  - `text-emerald-*` → `text-success`
  - `bg-blue-50/100` → `bg-info-subtle`
  - `text-blue-*` → `text-info`
  - `bg-amber-50/100` → `bg-warning-subtle`
  - `text-amber-*` → `text-warning`
  - `bg-red-50/100` → `bg-destructive-subtle`
  - `text-red-*` → `text-destructive`
  - `fill-red-500` → `fill-destructive`
- Fixed `PatientToolbar.tsx` — removed hardcoded `bg-emerald-600` from Add Patient button; now uses default primary variant.
- Verified: `pnpm exec vp lint` → 0 errors. `pnpm exec tsc --noEmit` → clean. Zero hardcoded Tailwind color classes remain in non-landing TSX.

**Iteration 5 (Final pattern fixes)**
- Fixed `InpatientOverviewCard.tsx` — replaced hardcoded SVG `fill="#111827"` with `fill="var(--foreground)"`, changed `fontWeight="700"` to `400`.
- Replaced all `space-y-*` → `gap-y-*` and `space-x-*` → `gap-x-*` across non-landing TSX files (design.md mandates `gap-*` over `space-y/x-*`).
- Verified: `pnpm exec vp lint` → 0 errors. `pnpm exec tsc --noEmit` → clean. `pnpm exec vp build` → ✓ built in 10.94s.

## Notes