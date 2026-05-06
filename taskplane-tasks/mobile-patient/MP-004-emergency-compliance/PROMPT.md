## Mission

Refactor `emergency.tsx` and `compliance.tsx` to match DESIGN.md v1.0.0 design system: calm off-white canvas, solid white raised cards, black primary controls, mint accents, no decorative gradients.

## Dependencies

- **External:** `apps/mobile-patient/DESIGN.md` — canonical design spec
- **External:** `apps/mobile-patient/src/constants/colors.ts` — color tokens
- **External:** `apps/mobile-patient/tailwind.config.js` — Tailwind tokens

## Context to Read First

- `apps/mobile-patient/DESIGN.md`
- `apps/mobile-patient/src/constants/colors.ts`
- `apps/mobile-patient/src/app/emergency.tsx`
- `apps/mobile-patient/src/app/compliance.tsx`
- `apps/mobile-patient/src/app/(tabs)/profile.tsx` — example of refactored screen

## File Scope

- `apps/mobile-patient/src/app/emergency.tsx`
- `apps/mobile-patient/src/app/compliance.tsx`

## Design System Rules to Apply

### Colors
- Background: `bg-background` (`#F3F4F2`)
- Cards: `bg-surface` (`#FFFFFF`) with `rounded-xl` and `border border-border`
- Emergency buttons: `bg-error` (`#D92D20`) with `text-primary-foreground` — keep high-contrast red for emergency
- Secondary actions: `bg-surface border border-border text-text`
- Compliance statuses: use semantic soft colors
  - Completed → `bg-success-soft text-success`
  - Pending → `bg-warning-soft text-warning`
  - Required → `bg-error-soft text-error`
- All text uses semantic tokens

### Layout
- `SafeAreaView` with `className="flex-1 bg-background"`
- `px-screen-padding` content padding
- `p-card-padding` card padding
- Touch targets ≥ 44px

### Typography
- Emergency headline: `text-headline-lg font-inter` (possibly `text-error` color)
- Body: `text-body-md font-inter`
- Labels: `text-label-sm font-inter`
- Button text: `text-label-md font-semibold`

### What to Remove
- Hardcoded hex colors (e.g., `colors.canvas`, `colors.errorSubtle`, `colors.infoSubtle`)
- Inline `style={{ backgroundColor: ... }}` where Tailwind classes suffice
- `bg-white` → `bg-background` for screen
- Old colors like `colors.mutedForeground`, `colors.ink`, `colors.destructive` → use semantic Tailwind tokens

## Steps

### Step 1: Refactor emergency.tsx
- Update screen background to `bg-background`
- Update hospital info card to `bg-surface rounded-xl border border-border`
- Update emergency icon container to use `bg-error-soft`
- Update call button to `bg-error` with `text-primary-foreground`
- Update back button to `bg-surface border border-border`
- Replace all legacy color constants (`colors.errorSubtle`, `colors.infoSubtle`, `colors.mutedForeground`, `colors.destructive`, `colors.primaryForeground`, `colors.ink`, `colors.canvas`) with Tailwind classes or `colors.ts` tokens
- Use `text-error` for emergency headline instead of inline style

### Step 2: Refactor compliance.tsx
- Update screen background to `bg-background`
- Update compliance items/cards to `bg-surface rounded-xl border border-border`
- Update status badges to use semantic soft colors
- Ensure all text uses `font-inter`
- Fix any hardcoded colors

## Testing & Verification

- Run: `pnpm --filter @khanect/mobile-patient run typecheck`
- Run: `pnpm --filter @khanect/mobile-patient run lint`
- Verify no errors introduced.

## Do NOT

- Do NOT change emergency call logic or compliance data handling.
- Do NOT remove accessibility props.
- Do NOT change phone number or hospital info constants.

## Git Commit Convention

Commit message: `feat(mobile-patient): refactor emergency and compliance screens to v1.0.0 design system (MP-004)`