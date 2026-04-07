# Admin AI Assistant

- Route: `/ai-assistant`
- Route group: `_authenticated._admin`
- Wrapper file: `apps/web-vite/app/routes/_authenticated._admin.ai-assistant.lazy.tsx`
- Primary screen entry: same file; inline chat UI
- Layout shell: page wraps `AdminSidebar` shell directly

## Purpose

Admin chat surface for the hospital assistant workflow backed by `/api/ai/chat`.

## Key Dependencies

- `apps/web-vite/app/lib/server-fns/ai-chat.ts`
- `apps/web-vite/app/components/shell/AdminSidebar.tsx`
- `@khanect/ui/components/button`
- `@khanect/ui/components/input`
- `@khanect/ui/components/scroll-area`
- `@khanect/ui/components/card`

## Implementation Notes

- this page is an implementation exception because it wraps the admin shell inside the page file
- the chat UI is fully route-local and does not delegate to a feature-owned page component
- the page currently calls the server function and expects `{ content }`, while the AI service returns a streamed text response
- treat the current page-to-endpoint contract as implementation drift until the client and server function are normalized to the same response model

## Related Docs

- [`./api-docs.md`](./api-docs.md)
- [`../../reference-map/routes.md`](../../reference-map/routes.md)
