# Admin AI Assistant

- Route: `/ai-assistant`
- Route group: `(dashboard)`
- Wrapper file: `apps/web/src/app/(dashboard)/ai-assistant/page.tsx`
- Primary screen entry: same file; inline chat UI
- Layout shell: page wraps `UniversalLayout persona="admin"` directly

## Purpose

Admin chat surface for the hospital assistant workflow backed by `/api/ai/chat`.

## Key Dependencies

- `apps/web/src/app/api/ai/chat/route.ts`
- `apps/web/src/components/shared/layout/UniversalLayout.tsx`
- `apps/web/src/components/ui/button.tsx`
- `apps/web/src/components/ui/input.tsx`
- `apps/web/src/components/ui/scroll-area.tsx`
- `apps/web/src/components/ui/card.tsx`

## Implementation Notes

- this page is an implementation exception because it wraps `UniversalLayout` inside the page file
- the chat UI is fully route-local and does not delegate to a feature-owned page component
- the page currently calls `response.json()` and expects `{ content }`, while `apps/web/src/app/api/ai/chat/route.ts` returns a streamed text response via `toTextStreamResponse()`
- treat the current page-to-endpoint contract as implementation drift until the client and route are normalized to the same response model

## Related Docs

- [`./api-docs.md`](./api-docs.md)
- [`../../reference-map/routes.md`](../../reference-map/routes.md)
