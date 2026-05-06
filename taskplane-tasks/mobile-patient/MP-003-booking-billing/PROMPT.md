## Mission

Refactor `booking.tsx` and `billing.tsx` to match DESIGN.md v1.0.0 design system: calm off-white canvas, solid white raised cards, black primary controls, mint accents, no decorative gradients.

## Dependencies

- **External:** `apps/mobile-patient/DESIGN.md` — canonical design spec
- **External:** `apps/mobile-patient/src/constants/colors.ts` — color tokens
- **External:** `apps/mobile-patient/tailwind.config.js` — Tailwind tokens

## Context to Read First

- `apps/mobile-patient/DESIGN.md`
- `apps/mobile-patient/src/constants/colors.ts`
- `apps/mobile-patient/src/app/booking.tsx`
- `apps/mobile-patient/src/app/billing.tsx`
- `apps/mobile-patient/src/app/(tabs)/appointments.tsx` — example of refactored screen

## File Scope

- `apps/mobile-patient/src/app/booking.tsx`
- `apps/mobile-patient/src/app/billing.tsx`

## Design System Rules to Apply

### Colors
- Background: `bg-background` (`#F3F4F2`)
- Cards: `bg-surface` (`#FFFFFF`) with `rounded-xl` and `border border-border`
- Primary button: `bg-primary` (`#111111`) with `text-primary-foreground`
- Status badges: use `accent-soft` background with dark text (WCAG AA contrast)
- Paid/confirmed: `bg-success-soft` + `text-success`
- Pending: `bg-warning-soft` + `text-warning`
- Overdue: `bg-error-soft` + `text-error`
- Input fields: `bg-input` with `border border-border`, `rounded-xl`

### Layout
- Use `SafeAreaView` with `className="flex-1 bg-background"`
- Content padding: `px-screen-padding`
- Card padding: `p-card-padding`
- Touch targets: `h-field-height` (44px) inputs, `h-button-height` (52px) buttons

### Typography
- Headline: `text-headline-lg font-inter`
- Body: `text-body-md font-inter`
- Labels: `text-label-sm font-inter`
- Amounts/numbers: `text-title-lg font-inter` for emphasis

### Shadows
- Neutral `#101211` shadowColor with low opacity (0.08-0.12)
- iOS: `shadowOpacity`, Android: `elevation`

### What to Remove
- Hardcoded hex colors not from `colors.ts`
- Any `LinearGradient` usage
- Old rounded values → `rounded-xl` or `rounded-pill`
- Translucent backgrounds (`bg-white/85`) → solid `bg-surface`

## Steps

### Step 1: Refactor booking.tsx
- Already partially aligned; update input containers to `rounded-xl` (remove `rounded-md`)
- Update form card to solid `bg-surface rounded-xl border border-border`
- Ensure primary button uses solid `bg-primary` with neutral shadow
- Fix any remaining hardcoded style values

### Step 2: Refactor billing.tsx
- Update screen background to `bg-background`
- Update invoice/summary cards to `bg-surface rounded-xl border border-border`
- Update status badges to use semantic soft colors with dark text:
  - Paid → `bg-success-soft text-success`
  - Pending → `bg-warning-soft text-warning`
  - Overdue → `bg-error-soft text-error`
- Update primary/secondary actions to match button spec
- Ensure amounts are readable with proper typography

## Testing & Verification

- Run: `pnpm --filter @khanect/mobile-patient run typecheck`
- Run: `pnpm --filter @khanect/mobile-patient run lint`
- Verify no errors introduced.

## Do NOT

- Do NOT change booking/billing logic, API calls, or data layer integration.
- Do NOT remove accessibility props.
- Do NOT change navigation flow.

## Git Commit Convention

Commit message: `feat(mobile-patient): refactor booking and billing screens to v1.0.0 design system (MP-003)`