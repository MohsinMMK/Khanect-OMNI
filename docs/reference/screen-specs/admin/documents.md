# Admin Documents

- Route: `/documents`
- Route group: `(dashboard)`
- Wrapper file: `apps/web/src/app/(dashboard)/documents/page.tsx`
- Primary screen entry: `apps/web/src/features/documents/components/DocumentsPage.tsx`
- Layout shell: `UniversalLayout persona="admin"`

## Purpose

Admin document base for uploaded files, templates, and document-category browsing.

## Implementation Notes

- current route uses a single feature component as its page entry
- doc management UX is still mostly self-contained within `DocumentsPage.tsx`
- screen behavior should be treated as live only where the component actually implements it; avoid projecting future document workflows into this doc

## Related Docs

- [`../../components/README.md`](../../components/README.md)
