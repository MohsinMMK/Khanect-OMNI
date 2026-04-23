# Provider Dashboard

- Route: `/provider`
- Route group: `_authenticated._provider`
- Layout file: `apps/web-vite/app/routes/_authenticated._provider.tsx`
- Route file: `apps/web-vite/app/routes/_authenticated._provider.provider.lazy.tsx`
- Layout shell: `AppShell persona="provider"`

## Purpose

Provider landing surface for daily clinical work, pending tasks, and smart alerts.

## Implementation

The dashboard is a single large inline lazy route (~545 lines). All sub-UI is defined as inline functions within the route file — there are no standalone page-content or panel components.

### Data Queries

- `useTenantSessionQuery` — provider greeting and identity display
- `scheduleWindowQueryOptions` — today's schedule window
- `tasksListQueryOptions` — assigned tasks (limit 12)
- `alertsListQueryOptions` — smart alerts (limit 8)

### Inline Sub-Components

| Function | Purpose |
| --- | --- |
| `ProviderDashboardPage` | Root page component; composes the full layout |
| `WorklistItem` | Renders a single schedule event in the clinical worklist |
| `TaskStreamItem` | Renders a single task in the task stream |
| `SmartAlertItem` | Renders a single alert with severity styling |
| `MetricPill` | Small metric card (label + value) used in shift progress |
| `QuickActions` | Bottom grid of navigation links (Patients, Schedule, Settings) |

### Layout Structure

1. **Hero section** — greeting badge, provider name + tenant name, date/shift widget
2. **Shift summary cards** — Appointments, Open tasks, Smart alerts (3-column grid)
3. **Main content grid** (2-column on `xl`):
   - **Left:** Clinical worklist card with `WorklistItem` list (scrollable, max 10 items)
   - **Right:**
     - Shift progress card (task completion % + metric pills)
     - Tabs (`tasks` / `alerts`) containing Task stream and Smart alerts cards
4. **QuickActions** — 3-column link grid at the bottom

### Key Behaviors

- `getTodayWindow()` computes 00:00–23:59 for the current day
- `getGreeting()` returns morning/afternoon/evening based on local time
- Tasks are filtered into "open" (not completed/cancelled) for metrics
- Alerts are filtered into "urgent" (urgent or high severity) for metrics
- Schedule warning banner renders conditionally when `scheduleResult.warning` is present
- All item lists use `animate-in` with staggered `animationDelay` based on index

## Related Docs

- [`../../reference-map/layout-and-shell.md`](../../reference-map/layout-and-shell.md)
- [`./patients.md`](./patients.md)
