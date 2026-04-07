# Facilities Alerts

- Route: `/facilities/alerts`
- Route group: `_authenticated._facilities`
- Wrapper file: `apps/web-vite/app/routes/_authenticated._facilities/facilities/alerts/index.lazy.tsx`
- Primary screen entry: inline route component with `PriorityAlert`
- Layout shell: `UniversalLayout persona="facilities"`

## Purpose

Facilities route for active alert and broadcast display.

## Implementation Notes

- current alert state is managed in the route component with local `useState`
- empty-state behavior is implemented directly in the page file

## Related Docs

- [`./my-jobs.md`](./my-jobs.md)
