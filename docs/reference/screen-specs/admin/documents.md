# Admin Documents

- Route: `/documents`
- Route group: `_authenticated/_admin`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._admin.documents.tsx` (route definition)
  - `apps/web-vite/app/routes/_authenticated._admin.documents.lazy.tsx` (inline `DocumentsPage`)
- Primary screen entry: Inline `DocumentsPage`
- Layout shell: `AdminSidebar` shell

## Purpose

Admin document base for uploaded files, templates, and document-category browsing.

## Composition

The documents page is defined **inline** in the lazy route file. It includes:

- Page header: "Documents" with subtitle "Manage patient and staff documents"
- Loading state card with skeleton content
- Warning alert (when present)
- Empty state card when no documents exist
- Document list with file name, uploader, date, size, and type badge

## Key Dependencies

| File | Purpose |
|------|---------|
| `apps/web-vite/app/routes/_authenticated._admin.documents.lazy.tsx` | Inline `DocumentsPage` component |
| `apps/web-vite/app/lib/server-fns/documents.ts` | `documentsListQueryOptions` |
| `apps/web-vite/app/components/shell/ContentSkeleton.tsx` | Pending/loading skeleton |
| `@khanect/ui` components: `Alert`, `AlertDescription`, `Badge`, `Card`, `CardContent` |

## Implementation Notes

- **The documents route defines its page component inline** — there is no `components/documents/` directory and no separate `DocumentsPage.tsx` feature component
- The page fetches documents via `useQuery(documentsListQueryOptions)` with SSR disabled
- File sizes are formatted with a helper function (`B`, `KB`, `MB`, `GB`)
- Document type is displayed as a `Badge` with `variant="outline"`
- Screen behavior should be treated as live only where the component actually implements it; avoid projecting future document workflows into this doc

## Related Docs

- [`../../components/README.md`](../../components/README.md)
