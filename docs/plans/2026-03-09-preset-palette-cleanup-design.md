# Preset Palette Cleanup Design

## Summary

Collapse the current mixed theme system into a smaller shadcn-aligned model:

- mode: `light`, `dark`, `system`
- palette: `emerald`, `sky`, `teal`

The palettes will be derived from shadcn preset color tokens:

- `emerald` -> preset `a203Dk`
- `sky` -> preset `a4q2WO`
- `teal` -> preset `a57deS`

The existing custom palettes `black`, `warm`, `sage`, and `rose` will be removed.

## Problem

The web app currently has:

- a valid shadcn/Base UI foundation in `apps/web/components.json`
- `next-themes` for light/dark mode
- a second custom palette system layered through `data-color-theme`
- multiple legacy accent aliases such as `accent-pink`, `accent-sage`, `accent-yellow`, `accent-green`, and `cream`

That leaves the codebase with two overlapping design systems:

- semantic shadcn tokens such as `primary`, `muted`, `card`, `chart-*`
- legacy product-specific palette aliases used directly in pages and feature components

The result is drift, duplicated token definitions, and palette behavior that is hard to reason about.

## Research Findings

### Shadcn preset behavior

Inspection of isolated preset projects showed that all three requested presets share the same Nova foundation and differ mainly in token values:

- `--primary`
- `--chart-1` through `--chart-5`
- `--sidebar-primary`

Preset token families:

- `a203Dk`: emerald / green
- `a4q2WO`: sky / blue
- `a57deS`: teal / cyan

### Base UI compatibility

The preset temp projects initialize with `radix-nova`, while this repo is already migrated to `base-nova`. Reapplying the preset literally would risk undoing the Base UI migration. The safe approach is to keep the current `base-nova` config and port only the palette token values.

## Chosen Approach

Use a token-only preset adoption strategy.

1. Keep `apps/web/components.json` on `base-nova`.
2. Keep `next-themes` as the only dark/light mode mechanism.
3. Keep a small custom `data-color-theme` layer, but reduce it to only three palettes:
   - `emerald`
   - `sky`
   - `teal`
4. Rebuild `apps/web/src/app/globals.css` around:
   - one base light token set
   - one base dark token set
   - three palette overrides for light
   - three palette overrides for dark
5. Remove legacy palette aliases from app code by mapping usage to semantic tokens or to a reduced set of neutral product tokens.

## Token Model

### Keep

- semantic shadcn tokens:
  - `background`
  - `foreground`
  - `card`
  - `popover`
  - `primary`
  - `secondary`
  - `muted`
  - `accent`
  - `destructive`
  - `border`
  - `input`
  - `ring`
  - `chart-1` to `chart-5`
  - sidebar tokens
- app-wide chart helper tokens:
  - `chart-series-*`
  - `chart-positive`
  - `chart-warning`
  - `chart-destructive`
  - `chart-highlight`

### Remove or replace

- color-theme families:
  - `black`
  - `warm`
  - `sage`
  - `rose`
- legacy palette aliases used as pseudo-semantic tokens:
  - `accent-yellow`
  - `accent-pink`
  - `accent-sage`
  - `accent-green`
  - `cream`
  - `cream-dark`

### Transitional replacement strategy

Legacy usages will be replaced with either:

- semantic tokens already provided by shadcn
- chart tokens for chart-like or avatar-like color variation
- a small reduced app token layer only when semantic tokens are insufficient

If any reduced app token layer remains, it will be palette-agnostic and named by purpose, not by color.

## UI Surface Impact

The cleanup is app-wide, not dashboard-only. Based on the audit, affected areas include:

- dashboard
- statistics
- billing
- schedule
- settings
- auth pages
- shared UI helpers such as `bento-grid`

## Testing

Add regression coverage for:

- palette resolution in `useColorTheme`
- CSS token presence for `emerald`, `sky`, and `teal`
- representative component usage that must no longer depend on removed palette names

## Out of Scope

- no redesign of page layouts
- no change to route structure
- no component preset reinstall or Base UI rollback

