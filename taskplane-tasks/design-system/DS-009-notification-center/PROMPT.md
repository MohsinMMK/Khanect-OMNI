# DS-009: Notification Center Dropdown

## Mission

Add a functional notification center to the `TopNav.tsx` bell icon. Currently the bell is a static button with no behavior. This task replaces it with a `DropdownMenu` containing a scrollable list of recent notifications, unread badge count, and notification type filtering.

**Why:** The settings page has notification preferences (`_authenticated._admin.settings.tsx`) but no actual notification UI exists. This creates the consumption surface for those preferences.

## Complexity Assessment

- **Blast radius:** 1 (single component integration)
- **Pattern novelty:** 1 (new dropdown pattern in shell)
- **Security:** 0 (UI only, mock data)
- **Reversibility:** 0 (purely additive)
- **Score:** 2 → **Review Level: L1 (Plan review)**
- **Size:** M (2–4 hours)

## Dependencies

- **Task:** DS-008 (recommended to complete first to avoid AppShell coordination conflicts, but not strictly blocking)
- **External:** shadcn `DropdownMenu`, `Badge`, `Avatar`, `Separator` already installed

## Context to Read First

1. `apps/web-vite/app/components/shell/TopNav.tsx` — current bell button implementation
2. `docs/20-design/08-design-system-quick-reference.md` — semantic tokens, spacing
3. `docs/20-design/10-shadcn-compliance.md` — composition rules
4. `apps/web-vite/app/routes/_authenticated._admin.settings.tsx` — notification preferences UI (reference for notification types)
5. `apps/web-vite/app/components/icons/phosphor.tsx` — available icons

## File Scope

- `apps/web-vite/app/components/notifications/NotificationCenter.tsx` (new)
- `apps/web-vite/app/components/notifications/NotificationItem.tsx` (new)
- `apps/web-vite/app/components/notifications/index.ts` (new)
- `apps/web-vite/app/components/shell/TopNav.tsx` (integration)

## Steps

### Step 1: Create Notification Components
**Status:** ⬜ Not Started

- [ ] Create `apps/web-vite/app/components/notifications/NotificationItem.tsx`
  - Props: `title`, `message`, `timestamp`, `type` (appointment, alert, billing, system), `read` boolean
  - Use `Avatar` for actor/icon (if applicable) or type icon from Phosphor
  - Use semantic status tokens: `bg-info/10 text-info` for info, `bg-warning/10 text-warning` for alerts, etc.
  - Use `Badge` for type label
  - Use `cn()` for conditional `opacity-60` on read items
  - Follow spacing: `gap-*`, `size-*` for avatars/icons
- [ ] Create `apps/web-vite/app/components/notifications/NotificationCenter.tsx`
  - Wraps `DropdownMenu`, `DropdownMenuTrigger`, `DropdownMenuContent`
  - Trigger: `Bell` icon from Phosphor with `Badge` count overlay (use `Badge` with `variant="destructive"` if unread > 0)
  - Content: header with "Notifications" title + "Mark all read" action
  - Use `DropdownMenuGroup` for grouping by type or time (Today, Earlier)
  - Use `Separator` between groups
  - Use `ScrollArea` for scrollable list (if available; otherwise native scroll with max-height)
  - Footer: "View all notifications" link
  - Mock data array with 5-8 sample notifications
- [ ] Create `apps/web-vite/app/components/notifications/index.ts` barrel export

### Step 2: Integrate into TopNav
**Status:** ⬜ Not Started

- [ ] Replace static `Bell` button in `TopNav.tsx` with `<NotificationCenter />`
- [ ] Ensure `showRightDrawer` prop behavior is preserved
- [ ] Maintain tooltip accessibility pattern

### Step 3: Add Tests
**Status:** ⬜ Not Started

- [ ] Create `apps/web-vite/app/components/notifications/NotificationCenter.test.tsx`
  - Test: opens dropdown on bell click
  - Test: shows unread badge count
  - Test: marks notification as read on click
  - Test: closes on outside click or Escape

### Step 4: Verification
**Status:** ⬜ Not Started

- [ ] Run `cd apps/web-vite && pnpm exec vp lint`
- [ ] Run `cd apps/web-vite && pnpm exec tsc --noEmit -p tsconfig.json --skipLibCheck`
- [ ] Run `cd apps/web-vite && pnpm exec vp test --run`
- [ ] Run `cd apps/web-vite && pnpm exec vp build`

## Do NOT

- Do NOT install new shadcn components — `DropdownMenu`, `Badge`, `Avatar`, `Separator` already exist
- Do NOT use `space-x-*` or `space-y-*`
- Do NOT use raw palette colors
- Do NOT use `lucide-react` icons
- Do NOT add backend API calls — use mock data for this pilot
- Do NOT modify the settings page notification preferences

## Must Update

- `apps/web-vite/app/components/notifications/` (new directory)

## Check If Affected

- `apps/web-vite/app/components/shell/TopNav.tsx` (integration point)

## Git Commit Convention

```
feat(notifications): add notification center dropdown to top nav

DS-009
```

---

## Amendments

