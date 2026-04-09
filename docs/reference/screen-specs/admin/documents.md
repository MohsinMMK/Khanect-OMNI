# Admin Documents

- Route: `/documents`
- Route group: `_authenticated._admin`
- Wrapper file: `apps/web-vite/src/routes/_authenticated._admin.documents.lazy.tsx`
- Primary screen entry: `apps/web-vite/src/components/documents/DocumentsPage.tsx`
- Layout shell: `AdminSidebar` shell

## Purpose

Admin document base for uploaded files, templates, and document-category browsing.

## Implementation Notes

- current route uses a single feature component as its page entry
- doc management UX is still mostly self-contained within `DocumentsPage.tsx`
- screen behavior should be treated as live only where the component actually implements it; avoid projecting future document workflows into this doc

## Related Docs

- [`../../components/README.md`](../../components/README.md)
