# WF-004: Keyboard Shortcuts Help Overlay

## Mission

Implement a keyboard shortcuts help overlay accessible by pressing `?` (when not focused in an input). The overlay shows all global shortcuts in a grouped, searchable list using `Dialog`, `Kbd`, and semantic tokens. This replaces the undocumented `GLOBAL_SHORTCUTS` array in `AppShell.tsx` with a discoverable UI.

**Why:** Users currently have no way to discover keyboard shortcuts. The `GLOBAL_SHORTCUTS` array exists in code but has no UI surface.

## Complexity Assessment

- **Blast radius:** 1 (single overlay component + AppShell integration)
- **Pattern novelty:** 1 (uses existing `Dialog` + `Kbd` components)
- **Security:** 0 (no auth changes)
- **Reversibility:** 0 (purely additive)
- **Score:** 2 → **Review Level: L1 (Plan review)**
- **Size:** M (2–4 hours)

## Dependencies

- **Task:** WF-001 (shares AppShell.tsx integration point — same lane recommended)
- **External:** `Dialog`, `Kbd` components installed in `packages/ui/`. `Kbd` may need `pnpm dlx shadcn@latest add kbd`.

## Context to Read First

1. `apps/web-vite/app/components/shell/AppShell.tsx` — `GLOBAL_SHORTCUTS` array, integration point
2. `docs/20-design/08-design-system-quick-reference.md` — tokens, spacing
3. `docs/20-design/10-shadcn-compliance.md` — composition rules
4. `apps/web-vite/app/components/icons/phosphor.tsx` — available icons

## File Scope

- `apps/web-vite/app/components/shortcuts/ShortcutsHelp.tsx` (new)
- `apps/web-vite/app/components/shortcuts/index.ts` (new)
- `apps/web-vite/app/components/shell/AppShell.tsx` (integration)

## Steps

### Step 1: Create ShortcutsHelp Component
**Status:** ⬜ Not Started

- [ ] Create `apps/web-vite/app/components/shortcuts/ShortcutsHelp.tsx`
  - Wrap in `Dialog` with `DialogHeader`, `DialogTitle`, `DialogDescription`
  - Title: "Keyboard Shortcuts" with `Keyboard` icon (Phosphor)
  - Group shortcuts by category:
    - **Navigation:** `g p` → Patients, `g s` → Staff, `g b` → Billing, `g d` → Dashboard, `g c` → Schedule
    - **Actions:** `Cmd+K` → Command Palette, `?` → Shortcuts, `Esc` → Close modal/drawer
    - **Dashboard:** `e` → Toggle edit mode (only if on dashboard)
  - Each row: `Kbd` for keys + description text
  - Use semantic tokens: `text-muted-foreground` for descriptions
  - Use `gap-*` spacing, `size-*` for icons
  - Optional: search/filter input at top (filter rows by keyword)
  - Use `cn()` for conditional classes
- [ ] Create `apps/web-vite/app/components/shortcuts/index.ts` barrel export

### Step 2: Wire into AppShell
**Status:** ⬜ Not Started

- [ ] Import `ShortcutsHelp` in `AppShell.tsx`
- [ ] Add global key listener for `?` key
  - Only trigger when not in an input/textarea/contenteditable
  - Check `event.target instanceof HTMLInputElement` etc.
- [ ] Refactor `GLOBAL_SHORTCUTS` array into shared data source consumed by both:
  - The key listener in AppShell (for actual navigation)
  - The `ShortcutsHelp` component (for display)
- [ ] Ensure `Escape` closes the shortcuts dialog (Dialog handles this natively)

### Step 3: Add Tests
**Status:** ⬜ Not Started

- [ ] Create `apps/web-vite/app/components/shortcuts/ShortcutsHelp.test.tsx`
  - Test: opens on `?` key press
  - Test: shows all shortcut categories
  - Test: each shortcut row has Kbd + description
  - Test: closes on Escape
  - Test: does NOT open when typing in an input field

### Step 4: Verification
**Status:** ⬜ Not Started

- [ ] Run `cd apps/web-vite && pnpm exec vp lint`
- [ ] Run `cd apps/web-vite && pnpm exec tsc --noEmit -p tsconfig.json --skipLibCheck`
- [ ] Run `cd apps/web-vite && pnpm exec vp test --run`
- [ ] Run `cd apps/web-vite && pnpm exec vp build`

## Do NOT

- Do NOT install new shadcn components without checking if they exist first
- Do NOT use `space-x-*` or `space-y-*`
- Do NOT use raw palette colors
- Do NOT use `lucide-react` icons
- Do NOT add backend API calls
- Do NOT remove existing keyboard shortcut behavior — only add the overlay

## Must Update

- `apps/web-vite/app/components/shortcuts/` (new directory)

## Check If Affected

- `apps/web-vite/app/components/shell/AppShell.tsx` (integration point)

## Git Commit Convention

```
feat(shortcuts): add keyboard shortcuts help overlay

WF-004
```

---

## Amendments

