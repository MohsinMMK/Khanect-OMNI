# Facilities Screens

Verified against `apps/web-vite/app/routes/_authenticated._facilities.*`.

## Persona Scope

- route group: `_authenticated._facilities`
- layout file: `apps/web-vite/app/routes/_authenticated._facilities.tsx`
- shell: `AppShell persona="facilities"`
- sidebar: `FacilitiesSidebar` (from `components/shell/FacilitiesSidebar.tsx`)
- right drawer: not rendered for the facilities persona

## Route Inventory

| Route | Lazy route file | Primary screen entry | Page type | Doc status |
| --- | --- | --- | --- | --- |
| `/facilities` | `_authenticated._facilities.facilities.lazy.tsx` | inline `FacilitiesJobsPage` | inline | documented |
| `/facilities/schedule` | `_authenticated._facilities.facilities.schedule.lazy.tsx` | inline `FacilitiesSchedulePage` | inline | documented |
| `/facilities/map` | `_authenticated._facilities.facilities.map.lazy.tsx` | inline `FacilitiesMapPage` (placeholder) | inline | documented |
| `/facilities/history` | `_authenticated._facilities.facilities.history.lazy.tsx` | `FacilitiesHistoryTable` from `components/tables/facilities-history-table` | shared component | documented |
| `/facilities/alerts` | `_authenticated._facilities.facilities.alerts.lazy.tsx` | inline `FacilitiesAlertsPage` | inline | documented |
| `/facilities/settings` | `_authenticated._facilities.facilities.settings.lazy.tsx` | inline `FacilitiesSettingsPage` | inline | documented |

## Notes

- All facilities routes are TanStack Router flat files in `apps/web-vite/app/routes/`.
- Nearly all pages are inline in their lazy route files — only history delegates to a shared table component.
- There is no facilities right drawer in the shell.
- **Removed/Incorrect references:** `UniversalLayout`, `SchedulePageContent`, `SettingsPageContent`, `PriorityAlert` do not exist as claimed in older specs.

## Screen Docs

- [`my-jobs.md`](./my-jobs.md)
- [`schedule.md`](./schedule.md)
- [`location-map.md`](./location-map.md)
- [`history.md`](./history.md)
- [`alerts.md`](./alerts.md)
- [`settings.md`](./settings.md)
