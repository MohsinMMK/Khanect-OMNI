# Admin API Docs

- Route: `/api-docs`
- Route group: `_authenticated._admin`
- Wrapper file: `apps/web-vite/app/routes/_authenticated._admin.api-docs.lazy.tsx`
- Primary screen entry: same file; inline OpenAPI and tRPC reference surface
- Layout shell: page wraps `AdminSidebar` shell directly

## Purpose

Admin-facing API documentation page with a static OpenAPI preview and a lightweight tRPC usage reference.

## Key Dependencies

- `services/backend/` API health endpoints
- `services/backend/agent/` AI service endpoints
- `packages/api-client/` tRPC router
- `apps/web-vite/app/components/shell/AdminSidebar.tsx`
- `@khanect/ui/components/tabs`

## Implementation Notes

- this page is an implementation exception because it wraps the admin shell inside the page file
- the displayed OpenAPI document is hardcoded in the route file, not generated from backend contracts
- the tRPC section currently references `packages/api-client/src/` as the router location

## Related Docs

- [`./ai-assistant.md`](./ai-assistant.md)
- [`../../reference-map/routes.md`](../../reference-map/routes.md)
