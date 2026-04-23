# Facilities Alerts

- Route: `/facilities/alerts`
- Route group: `_authenticated._facilities`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._facilities.facilities.alerts.tsx` (route definition)
  - `apps/web-vite/app/routes/_authenticated._facilities.facilities.alerts.lazy.tsx` (page component — **inline**)
- Layout shell: `AppShell persona="facilities"` via `_authenticated._facilities.tsx` layout route

## Purpose

Facilities route for active alert and broadcast display. Shows unresolved and resolved facility alerts with severity-based styling.

## Page Composition

All composition lives inline in the lazy route file. There is **no** `PriorityAlert` component — alert cards are rendered directly in the page.

### Header

```
h1 — "Alerts"
p — "Priority notifications and warnings for facilities staff"
```

### Warning Banner

`Alert` with `WarningCircle` icon shown when `data.warning` is non-empty.

### Active Alerts Section

Rendered when `unresolvedAlerts.length > 0`:

```
h2 — "Active Alerts (N)" with Warning icon in text-destructive
```

Each unresolved alert is a `Card` with severity-based border/background:

| Severity | Card classes | Icon | Badge |
|----------|-------------|------|-------|
| `critical` | `border-destructive/20 bg-destructive/5` | `Warning` (destructive, fill) | `variant="destructive"` |
| `warning` | `border-warning/20 bg-warning/5` | `WarningCircle` (warning, fill) | `variant="outline"` |
| `info` (default) | `border-border bg-card` | `Info` (primary, fill) | `variant="secondary"` |

Card content: `flex items-start gap-4 p-6`
- Severity icon
- Title (`font-semibold`) + created timestamp (`text-sm text-muted-foreground`)
- Severity `Badge` on the right

### Resolved Section

Rendered when `resolvedAlerts.length > 0`:

```
h2 — "Resolved (N)" with CheckCircle icon in text-primary
```

Each resolved alert is a `Card` with `opacity-75`:
- `CheckCircle` icon (`text-primary`)
- Title (`font-medium`) + created timestamp
- `Badge variant="secondary"` → "Resolved"

### Empty State

When `data.alerts.length === 0`:
```
Card — centered py-12
  CheckCircle — size-12 text-primary
  h3 — "All Clear"
  p — "No active alerts at the moment."
```

## Screen States

### Loading
`ContentSkeleton` via route `pendingComponent`.

### Error
TanStack Router error boundary handles loader failures.

## Key Dependencies

| File | Purpose |
|------|---------|
| `apps/web-vite/app/routes/_authenticated._facilities.facilities.alerts.lazy.tsx` | Inline page component |
| `@khanect/data-layer` — `facilitiesAlertsQueryOptions` | Alert data |
| `@khanect/ui` — `Card`, `CardContent`, `Badge`, `Alert`, `AlertDescription` |
| `@/components/icons/phosphor` — `Warning`, `WarningCircle`, `CheckCircle`, `Info` |

## Related Docs

- [`./my-jobs.md`](./my-jobs.md)

> **Note:** Earlier specs incorrectly claimed this route used a `PriorityAlert` component. No such component exists — alert rendering is fully inline.
