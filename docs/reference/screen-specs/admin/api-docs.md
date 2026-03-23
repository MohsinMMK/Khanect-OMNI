# Admin API Docs

- Route: `/api-docs`
- Route group: `(dashboard)`
- Wrapper file: `apps/web/src/app/(dashboard)/api-docs/page.tsx`
- Primary screen entry: same file; inline OpenAPI and tRPC reference surface
- Layout shell: page wraps `UniversalLayout persona="admin"` directly

## Purpose

Admin-facing API documentation page with a static OpenAPI preview and a lightweight tRPC usage reference.

## Key Dependencies

- `apps/web/src/app/api/health/route.ts`
- `apps/web/src/app/api/ai/chat/route.ts`
- `apps/web/src/app/api/trpc/[trpc]/route.ts`
- `apps/web/src/components/shared/layout/UniversalLayout.tsx`
- `apps/web/src/components/ui/tabs.tsx`

## Implementation Notes

- this page is an implementation exception because it wraps `UniversalLayout` inside the page file
- the displayed OpenAPI document is hardcoded in the route file, not generated from backend contracts
- the tRPC section currently prints `apps/web/src/server/trpc/router/` as the router location, but the live router file is `apps/web/src/server/trpc/router.ts`

## Related Docs

- [`./ai-assistant.md`](./ai-assistant.md)
- [`../../reference-map/routes.md`](../../reference-map/routes.md)
