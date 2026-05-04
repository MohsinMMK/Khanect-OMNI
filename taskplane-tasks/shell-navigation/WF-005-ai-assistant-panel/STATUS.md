# WF-005: Right Sidebar AI Assistant Panel

**Status:** ⬜ Not Started
**Review Level:** L2 (Plan + Code review)
**Size:** M

## Steps

### Step 1: Create AIChatPanel Component
**Status:** ⬜ Not Started
- [ ] Create `AIChatPanel.tsx` with Card, message bubbles, input, loading state
- [ ] Create `index.ts` barrel export

### Step 2: Wire Server Function
**Status:** ⬜ Not Started
- [ ] Check/create `lib/server-fns/ai-chat.ts`
- [ ] Add mock fallback on error

### Step 3: Integrate into Right Sidebar Drawer
**Status:** ⬜ Not Started
- [ ] Add assistant panel to `RightSidebarDrawer.tsx`

### Step 4: Update AI Assistant Route
**Status:** ⬜ Not Started
- [ ] Replace placeholder in `_authenticated._admin.ai-assistant.lazy.tsx`

### Step 5: Add Tests
**Status:** ⬜ Not Started
- [ ] `AIChatPanel.test.tsx` — render, send, response, loading, error

### Step 6: Verification
**Status:** ⬜ Not Started
- [ ] Lint pass
- [ ] Typecheck pass
- [ ] Tests pass
- [ ] Build pass
- [ ] Manual: /ai-assistant route
- [ ] Manual: TopNav Robot drawer

## Discoveries

| # | Discovery | Impact |
|---|-----------|--------|
