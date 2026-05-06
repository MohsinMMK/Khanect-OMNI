## Mission

Refactor `login.tsx` and `signup.tsx` to match DESIGN.md v1.0.0 design system: calm off-white canvas, solid white raised cards, black primary controls, mint accents, no decorative gradients.

## Dependencies

- **External:** `apps/mobile-patient/DESIGN.md` — canonical design spec
- **External:** `apps/mobile-patient/src/constants/colors.ts` — color tokens
- **External:** `apps/mobile-patient/tailwind.config.js` — Tailwind tokens

## Context to Read First

- `apps/mobile-patient/DESIGN.md`
- `apps/mobile-patient/src/constants/colors.ts`
- `apps/mobile-patient/src/app/login.tsx`
- `apps/mobile-patient/src/app/signup.tsx`
- `apps/mobile-patient/src/app/(tabs)/index.tsx` — example of refactored screen

## File Scope

- `apps/mobile-patient/src/app/login.tsx`
- `apps/mobile-patient/src/app/signup.tsx`

## Design System Rules to Apply

### Colors
- Background: `bg-background` (`#F3F4F2`) — NOT pure white
- Cards/sections: `bg-surface` (`#FFFFFF`) with `rounded-xl` and `border border-border`
- Primary button: `bg-primary` (`#111111`) with `text-primary-foreground`
- Secondary/biometric button: `bg-surface` with `border border-border`, `text-text`
- Error banner: `bg-error-soft` (`#FEE4E2`) with `text-error`
- Input fields: `bg-input` (`#FFFFFF`) with `border border-border`, `rounded-xl` (NOT `rounded-md`)
- All text uses semantic tokens: `text-text`, `text-text-muted`, `text-text-subtle`
- Icons use `colors.iconMuted` for inactive, `colors.text` for active

### Typography
- Headline: `text-headline-lg font-inter`
- Body: `text-body-md font-inter`
- Labels: `text-label-sm font-inter`
- Buttons: `text-label-md font-semibold`

### Layout
- Use `SafeAreaView` with `className="flex-1 bg-background"`
- Content padding: `px-screen-padding` (20px)
- Card padding: `p-card-padding` (16px)
- Touch targets: minimum `h-field-height` (44px) for inputs, `h-button-height` (52px) for buttons
- Use explicit RN `style` props for `AnimatedPressable` or row layouts if `className` flex fails

### Shadows
- Use neutral `#101211` shadowColor with low opacity (0.08-0.12) per DESIGN.md
- iOS: `shadowOpacity`, Android: `elevation`

### What to Remove
- Any hardcoded hex colors not from `colors.ts`
- Any `LinearGradient` usage
- Any `GlassSurface` usage
- Old rounded values (`rounded-md`, `rounded-lg`) → use `rounded-xl` or `rounded-pill`
- Pure white backgrounds (`bg-white`) → use `bg-background` for screen, `bg-surface` for cards

## Steps

### Step 1: Refactor login.tsx
- Update screen background to `bg-background`
- Update input containers to `bg-input rounded-xl border border-border` (remove `rounded-md`)
- Update primary button to solid `bg-primary` with neutral shadow
- Update biometric button to `bg-surface border border-border`
- Update error banner to `bg-error-soft border border-error-soft rounded-xl`
- Ensure all `Text` uses `font-inter`
- Fix any hardcoded style values to use Tailwind tokens

### Step 2: Refactor signup.tsx
- Apply same patterns as login.tsx
- Ensure consistent spacing, colors, and typography

## Testing & Verification

- Run: `pnpm --filter @khanect/mobile-patient run typecheck`
- Run: `pnpm --filter @khanect/mobile-patient run lint`
- Verify no errors introduced.

## Do NOT

- Do NOT change auth logic, form validation, or Supabase integration.
- Do NOT remove accessibility props.
- Do NOT change navigation flow.

## Git Commit Convention

Commit message: `feat(mobile-patient): refactor auth screens to v1.0.0 design system (MP-002)`