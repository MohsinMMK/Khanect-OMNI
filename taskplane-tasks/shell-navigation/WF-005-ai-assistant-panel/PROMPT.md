# WF-005: Right Sidebar AI Assistant Panel

## Mission

Replace the placeholder AI assistant in the admin route (`_authenticated._admin.ai-assistant.lazy.tsx`) with a real chat panel that can render in the right sidebar drawer AND as a standalone route. The panel calls backend server functions for AI responses, with a mock fallback if the backend is unavailable.

**Why:** The AI assistant route currently shows a simulated `setTimeout` placeholder response. This task wires it to the real Genkit backend (`services/backend/agent/`) and makes it accessible from both the right sidebar drawer and the full `/ai-assistant` route.

## Complexity Assessment

- **Blast radius:** 2 (touches AI route, right drawer, server functions)
- **Pattern novelty:** 2 (new server function integration pattern)
- **Security:** 1 (touches server functions, needs middleware)
- **Reversibility:** 1 (changes existing route behavior)
- **Score:** 6 → **Review Level: L2 (Plan + Code review)**
- **Size:** M (2–4 hours)

## Dependencies

- **Task:** None
- **External:** `services/backend/agent/` Encore service exists but may need endpoint exposure

## Context to Read First

1. `apps/web-vite/app/routes/_authenticated._admin.ai-assistant.lazy.tsx` — current placeholder implementation
2. `apps/web-vite/app/components/shell/RightSidebarDrawer.tsx` — right drawer integration point
3. `apps/web-vite/app/lib/server-fns/ai-chat.ts` — existing server functions (if any)
4. `apps/web-vite/app/components/shell/TopNav.tsx` — Robot icon toggle for AI panel
5. `docs/20-design/08-design-system-quick-reference.md` — tokens, spacing
6. `docs/20-design/10-shadcn-compliance.md` — composition rules

## File Scope

- `apps/web-vite/app/components/ai/AIChatPanel.tsx` (new)
- `apps/web-vite/app/components/ai/index.ts` (new)
- `apps/web-vite/app/routes/_authenticated._admin.ai-assistant.lazy.tsx` (modify)
- `apps/web-vite/app/components/shell/RightSidebarDrawer.tsx` (modify)
- `apps/web-vite/app/lib/server-fns/ai-chat.ts` (modify or create)

## Steps

### Step 1: Create AIChatPanel Component
**Status:** ⬜ Not Started

- [ ] Create `apps/web-vite/app/components/ai/AIChatPanel.tsx`
  - `Card` composition with scrollable message area (`ScrollArea` or native scroll)
  - Message bubbles:
    - User: `bg-primary/10 text-primary` alignment right
    - Assistant: `bg-muted text-foreground` alignment left
  - Input area at bottom:
    - `Input` component for text entry
    - `Button` with `PaperPlaneRight` icon (Phosphor) for send
  - Loading state: `Spinner` or `Skeleton` lines while waiting for response
  - Empty state: "Ask me anything about your hospital operations"
  - Use semantic tokens throughout
  - Use `gap-*` spacing
  - Use `cn()` for conditional classes
- [ ] Create `apps/web-vite/app/components/ai/index.ts` barrel export

### Step 2: Wire Server Function
**Status:** ⬜ Not Started

- [ ] Check if `apps/web-vite/app/lib/server-fns/ai-chat.ts` exists
  - If yes: verify it calls the backend agent service correctly
  - If no: create it with `createServerFn` + middleware
    - `method: 'POST'`
    - Middleware: `[jwtInterceptorMiddleware, tenantFunctionMiddleware]`
    - Handler: calls backend Encore endpoint
    - Returns: `{ response: string }`
- [ ] Add mock fallback:
  - If server function throws, show a mock response after 1s delay
  - Mock responses should be contextual ("I can help you with patient scheduling...")
  - Log the error to console (for debugging)

### Step 3: Integrate into Right Sidebar Drawer
**Status:** ⬜ Not Started

- [ ] Modify `RightSidebarDrawer.tsx`
  - Add "assistant" panel alongside "calendar" panel
  - When `state.panel === "assistant"`, render `<AIChatPanel />`
  - The toggle already exists in `TopNav.tsx` (Robot icon)
  - Ensure panel state persists during drawer open/close

### Step 4: Update AI Assistant Route
**Status:** ⬜ Not Started

- [ ] Modify `_authenticated._admin.ai-assistant.lazy.tsx`
  - Replace inline placeholder `AIAssistantPage` with `<AIChatPanel />`
  - Remove `setTimeout` simulated response logic
  - Keep route structure (lazy loading, pending skeleton)

### Step 5: Add Tests
**Status:** ⬜ Not Started

- [ ] Create `apps/web-vite/app/components/ai/AIChatPanel.test.tsx`
  - Test: renders with empty state
  - Test: sends message on Enter and button click
  - Test: shows user message after send
  - Test: shows assistant response (mock)
  - Test: shows loading state between send and response
  - Test: handles server error gracefully (mock fallback)

### Step 6: Verification
**Status:** ⬜ Not Started

- [ ] Run `cd apps/web-vite && pnpm exec vp lint`
- [ ] Run `cd apps/web-vite && pnpm exec tsc --noEmit -p tsconfig.json --skipLibCheck`
- [ ] Run `cd apps/web-vite && pnpm exec vp test --run`
- [ ] Run `cd apps/web-vite && pnpm exec vp build`
- [ ] Manual: open `/ai-assistant`, verify chat works
- [ ] Manual: click Robot icon in TopNav, verify drawer panel opens

## Do NOT

- Do NOT remove the existing `TopNav` Robot toggle — it already exists
- Do NOT use `space-x-*` or `space-y-*`
- Do NOT use raw palette colors
- Do NOT use `lucide-react` icons
- Do NOT block the UI if AI backend is unavailable — always use mock fallback
- Do NOT skip JWT validation on server functions

## Must Update

- `apps/web-vite/app/components/ai/` (new directory)

## Check If Affected

- `apps/web-vite/app/routes/_authenticated._admin.ai-assistant.lazy.tsx`
- `apps/web-vite/app/components/shell/RightSidebarDrawer.tsx`
- `apps/web-vite/app/lib/server-fns/ai-chat.ts`

## Git Commit Convention

```
feat(ai): add real AI chat panel with server integration and mock fallback

WF-005
```

---

## Amendments

