# DS-008: Global Command Palette (Cmd+K)

## Mission

Implement a global command palette accessible via `Cmd+K` (or `Ctrl+K`) that provides keyboard-driven navigation across the Khanect OMNI web app. The palette should list routes, actions, and entities (patients, staff) with fuzzy search, grouped by category, and navigable via arrow keys and Enter.

**Why:** `AppShell.tsx` already defines `GLOBAL_SHORTCUTS` but has no command palette UI. This bridges the gap between documented keyboard shortcuts and actual UX.

## Complexity Assessment

- **Blast radius:** 1 (single app feature)
- **Pattern novelty:** 1 (uses existing shadcn `Command` component)
- **Security:** 0 (no auth changes)
- **Reversibility:** 0 (purely additive)
- **Score:** 2 → **Review Level: L1 (Plan review)**
- **Size:** M (2–4 hours)

## Dependencies

- **Task:** None
- **External:** shadcn `Command`, `Dialog`, `Kbd` components already installed in `packages/ui/`

## Context to Read First

1. `apps/web-vite/app/components/shell/AppShell.tsx` — understand `GLOBAL_SHORTCUTS` and shell integration point
2. `docs/20-design/08-design-system-quick-reference.md` — semantic tokens, spacing rules
3. `docs/20-design/10-shadcn-compliance.md` — composition rules, icon rules
4. `apps/web-vite/app/components/shell/TopNav.tsx` — optional integration point
5. `apps/web-vite/app/components/icons/phosphor.tsx` — available icons

## File Scope

- `apps/web-vite/app/components/command-palette/CommandPalette.tsx` (new)
- `apps/web-vite/app/components/command-palette/CommandPaletteProvider.tsx` (new)
- `apps/web-vite/app/components/command-palette/index.ts` (new)
- `apps/web-vite/app/components/shell/AppShell.tsx` (integration)

## Steps

### Step 1: Create Command Palette Components
**Status:** ⬜ Not Started

- [ ] Create `apps/web-vite/app/components/command-palette/CommandPalette.tsx`
  - Wrap shadcn `Command` inside `Dialog` (as per shadcn component selection table)
  - Use `CommandInput`, `CommandList`, `CommandEmpty`, `CommandGroup`, `CommandItem`, `CommandSeparator`
  - Groups: "Navigate" (routes), "Actions" (common actions), "Patients" (quick links), "Staff" (quick links)
  - Each item shows an icon (Phosphor), label, and optional keyboard shortcut via `Kbd`
  - Use semantic tokens: `bg-card`, `text-muted-foreground`, `border-border`
  - Follow spacing rules: `gap-*`, `size-*` for icons
  - Use `cn()` for conditional classes
- [ ] Create `apps/web-vite/app/components/command-palette/CommandPaletteProvider.tsx`
  - React context/provider for open/close state
  - Global keyboard listener for `Cmd+K` / `Ctrl+K`
  - `useCommandPalette()` hook exported
- [ ] Create `apps/web-vite/app/components/command-palette/index.ts` barrel export

### Step 2: Wire into AppShell
**Status:** ⬜ Not Started

- [ ] Import `CommandPaletteProvider` in `AppShell.tsx`
- [ ] Wrap the app content with the provider
- [ ] Remove or deprecate the inline `GLOBAL_SHORTCUTS` array if superseded by the command palette data

### Step 3: Add Tests
**Status:** ⬜ Not Started

- [ ] Create `apps/web-vite/app/components/command-palette/CommandPalette.test.tsx`
  - Test: opens on Cmd+K
  - Test: filters items on type
  - Test: navigates on Enter
  - Test: closes on Escape

### Step 4: Verification
**Status:** ⬜ Not Started

- [ ] Run `cd apps/web-vite && pnpm exec vp lint`
- [ ] Run `cd apps/web-vite && pnpm exec tsc --noEmit -p tsconfig.json --skipLibCheck`
- [ ] Run `cd apps/web-vite && pnpm exec vp test --run`
- [ ] Run `cd apps/web-vite && pnpm exec vp build`

## Do NOT

- Do NOT install new shadcn components — `Command`, `Dialog`, `Kbd` already exist
- Do NOT use `space-x-*` or `space-y-*` — use `gap-*` per design system
- Do NOT use raw palette colors like `bg-emerald-*` or `text-sky-*` — use semantic tokens
- Do NOT use `lucide-react` icons — use Phosphor from `@/components/icons/phosphor`
- Do NOT add backend API calls — this is a client-side navigation feature only
- Do NOT change routing or add new routes

## Must Update

- `apps/web-vite/app/components/command-palette/` (new directory)

## Check If Affected

- `apps/web-vite/app/components/shell/AppShell.tsx` (integration point)

## Git Commit Convention

```
feat(command-palette): add global Cmd+K navigation

DS-008
```

---

## Amendments

