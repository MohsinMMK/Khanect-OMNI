# Task: Fix keyboard shortcuts overlay

## Problem
`ShortcutsHelp.tsx` advertises `g p`, `g s`, `g b`, `g d`, `g c` shortcuts that are NOT implemented anywhere in the app. Only `Cmd+K` and `?` actually work.

## Fixes Required
1. Remove all unimplemented `g *` shortcuts from `ShortcutsHelp.tsx`.
2. Keep only actually implemented shortcuts: `Cmd+K` (command palette), `?` (shortcuts help), `Esc` (close dialogs), and any others that are genuinely wired.
3. Add a comment in `ShortcutsHelp.tsx` explaining how to add new shortcuts (point to `AppShell.tsx` key handler and `CommandPaletteProvider.tsx`).
4. If you want to implement the `g *` shortcuts instead of removing them, add a global keydown listener in `AppShell.tsx` that checks for `g` followed by the navigation key and calls `navigate()`. This is more work but doable.

## Verification
- `cd apps/web-vite && pnpm exec vp lint`
- `cd apps/web-vite && pnpm exec tsc --noEmit -p tsconfig.json --skipLibCheck`
- `cd apps/web-vite && pnpm exec vp build`
