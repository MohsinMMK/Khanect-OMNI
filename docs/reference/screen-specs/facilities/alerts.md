# Facilities Alerts

- Route: `/facilities/alerts`
- Route group: `(facilities)`
- Wrapper file: `apps/web/src/app/(facilities)/facilities/alerts/page.tsx`
- Primary screen entry: inline route component with `PriorityAlert`
- Layout shell: `UniversalLayout persona="facilities"`

## Purpose

Facilities route for active alert and broadcast display.

## Implementation Notes

- current alert state is managed in the route component with local `useState`
- empty-state behavior is implemented directly in the page file

## Related Docs

- [`./my-jobs.md`](./my-jobs.md)
