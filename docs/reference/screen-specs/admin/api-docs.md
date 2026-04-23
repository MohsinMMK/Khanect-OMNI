# Admin API Docs

- Route: `/api-docs`
- Route group: `_authenticated/_admin`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._admin.api-docs.tsx` (route definition)
  - `apps/web-vite/app/routes/_authenticated._admin.api-docs.lazy.tsx` (inline page component)
- Primary screen entry: Inline `APIDocsPage` with inline `Endpoint` helper
- Layout shell: page wraps `AdminSidebar` shell directly

## Purpose

Admin-facing API documentation page with a static endpoint reference and a lightweight usage reference.

## Composition

The API docs page is defined **inline** in the lazy route file. It includes:

- Page header: "API Documentation" with subtitle "Reference documentation for the Khanect API"
- Authentication section with JWT bearer token example
- Base URL section
- Endpoints list with method badges and descriptions
- Coming Soon section for interactive OpenAPI/Swagger explorer

### Inline `Endpoint` Helper Component

Renders a single endpoint row with:
- Method badge (`GET` = secondary, `POST` = default, `PUT`/`PATCH` = outline, `DELETE` = destructive)
- Path as monospace code
- Description

Current endpoints documented:
- `GET /patients`
- `POST /patients`
- `GET /appointments`
- `POST /appointments`
- `GET /billing/invoices`
- `GET /compliance/items`

## Key Dependencies

| File | Purpose |
|------|---------|
| `apps/web-vite/app/routes/_authenticated._admin.api-docs.lazy.tsx` | Inline `APIDocsPage` and `Endpoint` components |
| `apps/web-vite/app/components/shell/ContentSkeleton.tsx` | Pending skeleton |
| `@khanect/ui` components: `Badge`, `Card`, `CardContent` |

## Implementation Notes

- **The API docs route defines its page component inline** — there is no separate feature component file
- This page is an implementation exception because it wraps the admin shell inside the page file
- The displayed endpoints are hardcoded in the route file, not generated from backend contracts
- The tRPC section currently references `packages/api-client/src/` as the router location

## Related Docs

- [`./ai-assistant.md`](./ai-assistant.md)
- [`../../reference-map/routes.md`](../../reference-map/routes.md)
