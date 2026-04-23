# Facilities Location Map

- Route: `/facilities/map`
- Route group: `_authenticated._facilities`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._facilities.facilities.map.tsx` (route definition)
  - `apps/web-vite/app/routes/_authenticated._facilities.facilities.map.lazy.tsx` (page component — **inline**)
- Layout shell: `AppShell persona="facilities"` via `_authenticated._facilities.tsx` layout route

## Purpose

Placeholder facilities map route for future floor-plan and location workflows.

## Page Composition

All composition lives inline in the lazy route file.

### Header

```
h1 — "Facility Map"
p — "Interactive floor plan and location tracking"
```

### Placeholder Grid

`Card` > `CardContent` with `min-h-[400px]` containing:

- A 4×4 grid of squares representing a floor plan
- Three special cells with semantic icons:
  - Cell 5: `WarningCircle` — "Critical Alert" (`border-destructive/40 bg-destructive/5`)
  - Cell 10: `Compass` — "In Progress" (`border-warning/40 bg-warning/5`)
  - Cell 3: `MapPin` — "Staff Location" (`border-primary/40 bg-primary/5`)
  - All others: dashed border (`border-dashed border-border`)

- Legend row with 4 labeled color swatches

### Coming-Soon Notice

Centered below the grid:
```
Building — size-12 text-muted-foreground
h3 — "Interactive Map"
p — "Full interactive facility map with real-time staff locations, job markers, and navigation will be implemented here."
```

## Implementation Notes

- Current implementation is explicitly a coming-soon placeholder.
- Do not document interactive map behavior as if it already exists.
- **No separate component file** — everything is inline in the lazy route.

## Key Dependencies

| File | Purpose |
|------|---------|
| `apps/web-vite/app/routes/_authenticated._facilities.facilities.map.lazy.tsx` | Inline page component |
| `@khanect/ui` — `Card`, `CardContent` |
| `@/components/icons/phosphor` — `MapPin`, `Compass`, `Building`, `WarningCircle` |

## Related Docs

- [`./my-jobs.md`](./my-jobs.md)
