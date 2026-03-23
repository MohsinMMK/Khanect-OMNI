# Facilities History

- Route: `/facilities/history`
- Route group: `(facilities)`
- Wrapper file: `apps/web/src/app/(facilities)/facilities/history/page.tsx`
- Primary screen entry: inline route component with `MOCK_HISTORY`
- Layout shell: `UniversalLayout persona="facilities"`

## Purpose

Facilities history route for completed and cancelled jobs.

## Implementation Notes

- current page is route-local and mock-data backed
- status badge styling in the page should be treated as the live implementation, even though the data source is demo content

## Related Docs

- [`./my-jobs.md`](./my-jobs.md)
