# Phase 01 Plan: Shell & Navigation Foundation

**Phase:** 01 — Shell & Navigation Foundation  
**Milestone:** v0.7 — Feature Velocity Sprint  
**Created:** 2026-05-05  
**Status:** Ready for execution

---

## Requirements (from ROADMAP.md)

| ID | Requirement | Priority | Review Level |
|----|-------------|----------|--------------|
| WF-001 | Global Command Palette (Cmd+K) with fuzzy search, route navigation, action triggers | High | L1 |
| WF-002 | Notification Center dropdown in TopNav with unread badges, type filtering, mock data | High | L1 |
| WF-003 | Recent Activity dashboard widget with chronological feed, event types, semantic badges | Medium | L0 |
| WF-004 | Keyboard Shortcuts help overlay (triggered by `?` or Cmd+Shift+?) | Medium | L1 |
| WF-005 | Right Sidebar AI Assistant panel replacing placeholder with real chat interface | High | L2 |

---

## Task Breakdown

### Task 1: WF-001 — Global Command Palette (Cmd+K)
**Files:**
- New: `apps/web-vite/app/components/command-palette/CommandPalette.tsx`
- New: `apps/web-vite/app/components/command-palette/CommandPaletteProvider.tsx`
- New: `apps/web-vite/app/components/command-palette/index.ts`
- Modify: `apps/web-vite/app/components/shell/AppShell.tsx`

**What:** Implement a global command palette accessible via `Cmd+K` / `Ctrl+K`.

**Steps:**
1. Create `CommandPalette.tsx` wrapping shadcn `Command` inside `Dialog`
   - Use `CommandInput`, `CommandList`, `CommandEmpty`, `CommandGroup`, `CommandItem`, `CommandSeparator`
   - Groups: "Navigate" (routes), "Actions" (common actions), "Patients" (quick links), "Staff" (quick links)
   - Each item shows Phosphor icon, label, optional `Kbd` shortcut
   - Fuzzy search via `CommandInput` native filtering
2. Create `CommandPaletteProvider.tsx` with React context
   - Global keyboard listener: `Cmd+K` / `Ctrl+K` toggles open
   - `Escape` closes
   - `useCommandPalette()` hook exported
3. Create `index.ts` barrel export
4. Wire provider into `AppShell.tsx`
   - Wrap app content with `<CommandPaletteProvider>`
   - Remove inline `GLOBAL_SHORTCUTS` array (superseded by palette data)
5. Add tests: open on Cmd+K, filter on type, navigate on Enter, close on Escape

**Design System Compliance:**
- Semantic tokens: `bg-card`, `text-muted-foreground`, `border-border`
- `gap-*` spacing, `size-*` for icons
- `cn()` for conditional classes
- Phosphor icons only
- No `space-x/y-*`, no raw palette colors

---

### Task 2: WF-002 — Notification Center Dropdown
**Files:**
- New: `apps/web-vite/app/components/notifications/NotificationCenter.tsx`
- New: `apps/web-vite/app/components/notifications/NotificationItem.tsx`
- New: `apps/web-vite/app/components/notifications/index.ts`
- Modify: `apps/web-vite/app/components/shell/TopNav.tsx`

**What:** Replace static bell icon in `TopNav.tsx` with functional notification dropdown.

**Steps:**
1. Create `NotificationItem.tsx`
   - Props: `title`, `message`, `timestamp`, `type`, `read`
   - `Avatar` or type icon from Phosphor
   - Semantic status tokens: `bg-info/10 text-info`, `bg-warning/10 text-warning`
   - `Badge` for type label
   - `cn()` conditional `opacity-60` on read items
2. Create `NotificationCenter.tsx`
   - `DropdownMenu` trigger: `Bell` icon + `Badge` count overlay
   - Content: header with "Notifications" + "Mark all read"
   - `DropdownMenuGroup` for grouping (Today, Earlier)
   - `Separator` between groups
   - `ScrollArea` for scrollable list (or native `max-height` + overflow)
   - Footer: "View all notifications" link
   - Mock data: 5-8 sample notifications
3. Create `index.ts` barrel export
4. Integrate into `TopNav.tsx`
   - Replace static `<Button><Bell /></Button>` with `<NotificationCenter />`
   - Preserve `showRightDrawer` behavior
   - Maintain tooltip accessibility
5. Add tests: open on click, show badge count, mark read, close on outside click

**Depends on:** None (file overlap with TopNav means same lane as any other TopNav modifier)

---

### Task 3: WF-003 — Recent Activity Dashboard Widget
**Files:**
- New: `apps/web-vite/app/components/dashboard/widgets/RecentActivityWidget.tsx`
- Modify: `apps/web-vite/app/components/dashboard/widgets/registry.ts`

**What:** Add a "Recent Activity" widget to the dashboard widget registry.

**Steps:**
1. Create `RecentActivityWidget.tsx`
   - Full `Card` composition: `CardHeader`, `CardTitle`, `CardContent`
   - Title: "Recent Activity" with `Clock` icon
   - Activity item: icon (type), actor + action, relative timestamp, `Badge` for type
   - Semantic tokens throughout
   - Mock data: 6-8 varied activity items
   - `defaultSize: { w: 1, h: 2 }`, `minSize: { w: 1, h: 1 }`, `maxSize: { w: 2, h: 3 }`
2. Append `WidgetDef` to `WIDGET_REGISTRY` in `registry.ts`
   - `id: "recent-activity"`, `icon: Clock`
3. Add tests: renders with mock data, correct item count, correct badges

**Review Level:** L0 (pattern-follow widget, no novel patterns)

---

### Task 4: WF-004 — Keyboard Shortcuts Help Overlay
**Files:**
- New: `apps/web-vite/app/components/shortcuts/ShortcutsHelp.tsx`
- New: `apps/web-vite/app/components/shortcuts/index.ts`
- Modify: `apps/web-vite/app/components/shell/AppShell.tsx`

**What:** Overlay showing all keyboard shortcuts, triggered by `?` or `Cmd+Shift+?`.

**Steps:**
1. Create `ShortcutsHelp.tsx`
   - `Dialog` component with `DialogHeader`, `DialogTitle`, `DialogDescription`
   - Content: grouped shortcut list
     - Navigation: `g p` → Patients, `g s` → Staff, `g b` → Billing, etc.
     - Actions: `Cmd+K` → Command Palette, `?` → Shortcuts, `Esc` → Close modal
     - Edit Mode: `e` → Toggle dashboard edit (if on dashboard)
   - Each row: `Kbd` for key + description text
   - Search/filter input at top (optional, nice-to-have)
2. Create `index.ts` barrel export
3. Wire into `AppShell.tsx`
   - Global key listener for `?` (when not in input field)
   - Render `<ShortcutsHelp />` dialog
   - Reuse/refactor `GLOBAL_SHORTCUTS` array as data source
4. Add tests: opens on `?`, shows all shortcuts, closes on Escape

**Depends on:** WF-001 (shares AppShell.tsx integration point)

---

### Task 5: WF-005 — Right Sidebar AI Assistant Panel
**Files:**
- New: `apps/web-vite/app/components/ai/AIChatPanel.tsx`
- New: `apps/web-vite/app/components/ai/index.ts`
- Modify: `apps/web-vite/app/components/shell/RightSidebarDrawer.tsx`
- Modify: `apps/web-vite/app/routes/_authenticated._admin.ai-assistant.lazy.tsx`

**What:** Replace placeholder AI chat with real panel in right drawer + route.

**Steps:**
1. Create `AIChatPanel.tsx`
   - `Card` composition with scrollable message area
   - Message bubbles: user (`bg-primary/10`), assistant (`bg-muted`)
   - Input field with `Input` + `Button` send
   - Loading state: `Skeleton` or spinner while waiting
   - Call `getAiChatResponse` server function (from `lib/server-fns/ai-chat.ts`)
   - Fallback: mock response with `setTimeout` if server function errors
2. Create `index.ts` barrel export
3. Wire into `RightSidebarDrawer.tsx`
   - Replace placeholder calendar panel or add AI panel switch
   - Toggle via `TopNav` Robot icon (already exists)
4. Update AI Assistant route
   - Replace inline placeholder with `<AIChatPanel />`
   - Remove `setTimeout` simulated response
5. Add tests: send message, receive response, show loading state

**Review Level:** L2 (touches server functions, needs code review)

---

## Dependency Graph

```
WF-001 ──┬──► WF-004 (shares AppShell.tsx)
         │
WF-002 ──┤
         │
WF-003 ──┤ (independent)
         │
WF-005 ──┘ (independent, but high blast radius)
```

**Wave 1 (parallel, 3 lanes):** WF-001, WF-002, WF-003  
**Wave 2 (serial, 1 lane):** WF-004 (waits for WF-001 AppShell merge)  
**Wave 3 (serial, 1 lane):** WF-005 (independent but L2 review)

---

## Verification Checklist

- [ ] WF-001: `Cmd+K` opens palette, fuzzy search works, Enter navigates, Escape closes
- [ ] WF-002: Bell icon shows unread badge, dropdown opens, filters by type, mock data visible
- [ ] WF-003: Widget appears in WidgetPicker, activity feed shows 6+ events, semantic badges
- [ ] WF-004: `?` key opens overlay, all shortcuts listed, Escape closes
- [ ] WF-005: AI panel renders in right drawer, message send works, response displays
- [ ] All new components use semantic tokens (no raw palette colors)
- [ ] All new components use `gap-*` (no `space-x/y-*`)
- [ ] All icons from `@/components/icons/phosphor`
- [ ] Lint passes (`pnpm exec vp lint`)
- [ ] TypeScript compiles (`pnpm exec tsc --noEmit`)
- [ ] Tests pass (`pnpm exec vp test --run`)
- [ ] Build succeeds (`pnpm exec vp build`)

---

## Notes

- WF-001, WF-002, WF-003 pilot packets already exist as DS-008, DS-009, DS-010. Migrate to `shell-navigation` area during execution.
- `Command` component is already installed at `packages/ui/src/components/command.tsx` — verify API before use.
- `Kbd` component may need to be added via `pnpm dlx shadcn@latest add kbd` if not present.
- WF-005 AI backend: `services/backend/agent/` exists but may need Encore endpoint. Use mock fallback for v0.7.
- All tasks are M-sized (2-4h). If any grows beyond 4h, split into sub-tasks.
