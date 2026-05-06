## Mission

Refactor root `_layout.tsx` and care `_layout.tsx` to match DESIGN.md v1.0.0 design system.

## Dependencies

- **External:** `apps/mobile-patient/DESIGN.md` — canonical design spec
- **External:** `apps/mobile-patient/tailwind.config.js` — Tailwind tokens

## Context to Read First

- `apps/mobile-patient/DESIGN.md`
- `apps/mobile-patient/src/app/_layout.tsx`
- `apps/mobile-patient/src/app/(tabs)/care/_layout.tsx`
- `apps/mobile-patient/src/app/(tabs)/_layout.tsx` — example of refactored layout

## File Scope

- `apps/mobile-patient/src/app/_layout.tsx`
- `apps/mobile-patient/src/app/(tabs)/care/_layout.tsx`

## Design System Rules to Apply

### Root Layout (_layout.tsx)
- Ensure `SafeAreaProvider` is present (for safe area insets)
- Ensure `StatusBar` uses `style="dark"` (dark text on light backgrounds)
- Ensure theme/color scheme aligns with light mode default
- Root background should not hardcode colors; let screens handle their own `bg-background`
- Font loading: ensure `Inter` is loaded via `expo-font` before rendering

### Care Layout (care/_layout.tsx)
- Should be a simple `Stack` layout from `expo-router`
- No custom styling needed unless specific header configuration
- Ensure screen options use semantic colors if setting header styles
- Header background: `bg-surface` or let OS handle it

### What to Check
- No hardcoded background colors at root level
- `StatusBar` configured correctly for light theme
- `SafeAreaProvider` wraps the app
- No gradient or glass imports

## Steps

### Step 1: Refactor root _layout.tsx
- Verify `SafeAreaProvider` from `react-native-safe-area-context` wraps the app
- Add `StatusBar` from `expo-status-bar` with `style="dark"` if not present
- Remove any hardcoded background color wrappers
- Ensure font loading happens before render (use `expo-font` or plugin)
- Clean up any unused imports

### Step 2: Refactor care/_layout.tsx
- Ensure it's a clean `Stack` layout
- Remove any custom styling that conflicts with DESIGN.md
- Use semantic colors for header if configured

## Testing & Verification

- Run: `pnpm --filter @khanect/mobile-patient run typecheck`
- Run: `pnpm --filter @khanect/mobile-patient run lint`
- Verify no errors introduced.

## Do NOT

- Do NOT change routing structure or route definitions.
- Do NOT remove providers (QueryProvider, AuthProvider, etc.).
- Do NOT change navigation configuration beyond styling.

## Git Commit Convention

Commit message: `feat(mobile-patient): refactor root and care layouts to v1.0.0 design system (MP-006)`