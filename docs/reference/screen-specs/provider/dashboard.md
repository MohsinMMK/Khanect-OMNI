# Provider Dashboard

- Route: `/provider`
- Route group: `_authenticated._provider`
- Wrapper file: `apps/web-vite/app/routes/_authenticated._provider/provider/index.lazy.tsx`
- Primary screen entries:
  - `apps/web-vite/app/components/dashboard/components/ClinicalWorklistPanel.tsx`
  - `apps/web-vite/app/components/provider/components/TaskStream.tsx`
  - `apps/web-vite/app/components/provider/components/SmartAlerts.tsx`
- Layout shell: `UniversalLayout persona="provider"`

## Purpose

Provider landing surface for daily clinical work, pending tasks, and smart alerts.

## Implementation Notes

- this route is built directly in the page file instead of delegating to a feature page-content component
- the page also consumes `TenantContext` for provider greeting and identity display
- the shared right drawer is available for provider calendar, clinical copilot, and compliance copilot flows

## Related Docs

- [`../../reference-map/layout-and-shell.md`](../../reference-map/layout-and-shell.md)
- [`./patients.md`](./patients.md)
