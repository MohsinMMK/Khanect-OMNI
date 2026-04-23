# Admin AI Assistant

- Route: `/ai-assistant`
- Route group: `_authenticated/_admin`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._admin.ai-assistant.tsx` (route definition)
  - `apps/web-vite/app/routes/_authenticated._admin.ai-assistant.lazy.tsx` (inline page component)
- Primary screen entry: Inline `AIAssistantPage`
- Layout shell: page wraps `AdminSidebar` shell directly

## Purpose

Admin chat surface for the hospital assistant workflow.

## Composition

The AI assistant page is defined **inline** in the lazy route file. It includes:

- Page header: "AI Assistant" with subtitle "Ask questions and get help from the AI assistant"
- Chat message area with scrollable history
- Message bubbles (user = primary bg, assistant = muted bg)
- Input field with Enter-to-send
- Send button

### Current Behavior

The chat currently uses a **simulated placeholder response**:
- User messages are added to local state immediately
- After 1 second delay, a placeholder assistant response is appended:
  > "This is a placeholder response. AI integration will be implemented in a future phase."

## Key Dependencies

| File | Purpose |
|------|---------|
| `apps/web-vite/app/routes/_authenticated._admin.ai-assistant.lazy.tsx` | Inline `AIAssistantPage` component |
| `apps/web-vite/app/components/shell/ContentSkeleton.tsx` | Pending skeleton |

## Implementation Notes

- **The AI assistant route defines its page component inline** — there is no separate feature component file
- This page is an implementation exception because it wraps the admin shell inside the page file
- The chat UI is fully route-local and does not delegate to a feature-owned page component
- The page currently simulates AI responses with `setTimeout`; real integration with `apps/web-vite/app/lib/server-fns/ai-chat.ts` is planned for a future phase
- Uses a native `<input>` element rather than `@khanect/ui` `Input` component
- Uses a native `<button>` element rather than `@khanect/ui` `Button` component

## Related Docs

- [`./api-docs.md`](./api-docs.md)
- [`../../reference-map/routes.md`](../../reference-map/routes.md)
