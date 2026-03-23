# Provider Dashboard

- Route: `/provider`
- Route group: `(provider)`
- Wrapper file: `apps/web/src/app/(provider)/provider/page.tsx`
- Primary screen entries:
  - `apps/web/src/features/dashboard/components/ClinicalWorklistPanel.tsx`
  - `apps/web/src/features/provider/components/TaskStream.tsx`
  - `apps/web/src/features/provider/components/SmartAlerts.tsx`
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
