# Facilities My Jobs

- Route: `/facilities`
- Route group: `_authenticated._facilities`
- Wrapper file: `apps/web-vite/src/routes/_authenticated._facilities/facilities/index.lazy.tsx`
- Primary screen entries:
  - `apps/web-vite/src/components/facilities/components/JobStream.tsx`
  - `apps/web-vite/src/components/facilities/components/PriorityAlert.tsx`
- Layout shell: `UniversalLayout persona="facilities"`

## Purpose

Facilities landing surface for active job queue work.

## Implementation Notes

- this route is composed inline in the page file
- `JobStream` and `PriorityAlert` are the key feature-owned pieces
- the route currently mixes real shell behavior with mock/demo content in the page

## Related Docs

- [`./alerts.md`](./alerts.md)
- [`./history.md`](./history.md)
