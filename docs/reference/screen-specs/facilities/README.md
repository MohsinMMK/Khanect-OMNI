# Facilities Screens

Verified against `apps/web/src/app/(facilities)` and the shared facilities shell.

## Persona Scope

- route group: `(facilities)`
- layout file: `apps/web/src/app/(facilities)/layout.tsx`
- shell: `UniversalLayout persona="facilities"`
- sidebar config: `facilitiesSidebarConfig`
- right drawer: not rendered for the facilities persona

## Route Inventory

| Route | Wrapper file | Primary screen entry | Owning feature | Doc status |
| --- | --- | --- | --- | --- |
| `/facilities` | `apps/web/src/app/(facilities)/facilities/page.tsx` | inline route composition with `JobStream` and `PriorityAlert` | facilities | documented |
| `/facilities/schedule` | `apps/web/src/app/(facilities)/facilities/schedule/page.tsx` | `apps/web/src/features/schedule/pages/SchedulePageContent.tsx` | schedule | documented |
| `/facilities/map` | `apps/web/src/app/(facilities)/facilities/map/page.tsx` | inline placeholder map screen | facilities | documented |
| `/facilities/history` | `apps/web/src/app/(facilities)/facilities/history/page.tsx` | inline mock history table | facilities | documented |
| `/facilities/alerts` | `apps/web/src/app/(facilities)/facilities/alerts/page.tsx` | inline alert list using `PriorityAlert` | facilities | documented |
| `/facilities/settings` | `apps/web/src/app/(facilities)/facilities/settings/page.tsx` | `apps/web/src/features/settings/pages/SettingsPageContent.tsx` | settings | documented |

## Notes

- facilities routes are currently split between inline route files and shared feature screens
- there is no facilities right drawer in the shell

## Screen Docs

- [`my-jobs.md`](./my-jobs.md)
- [`schedule.md`](./schedule.md)
- [`location-map.md`](./location-map.md)
- [`history.md`](./history.md)
- [`alerts.md`](./alerts.md)
- [`settings.md`](./settings.md)
