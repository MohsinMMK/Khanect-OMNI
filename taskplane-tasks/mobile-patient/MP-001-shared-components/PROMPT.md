## Mission

Update shared UI components in `apps/mobile-patient/src/components/ui/` to match DESIGN.md v1.0.0 design system: calm off-white canvas, solid white raised cards, black primary controls, no decorative gradients.

## Dependencies

- **External:** `apps/mobile-patient/DESIGN.md` — canonical design spec
- **External:** `apps/mobile-patient/src/constants/colors.ts` — color tokens
- **External:** `apps/mobile-patient/tailwind.config.js` — Tailwind tokens

## Context to Read First

- `apps/mobile-patient/DESIGN.md`
- `apps/mobile-patient/src/constants/colors.ts`
- `apps/mobile-patient/tailwind.config.js`
- `apps/mobile-patient/src/components/ui/Button.tsx`
- `apps/mobile-patient/src/components/ui/Card.tsx`
- `apps/mobile-patient/src/components/ui/GlassSurface.tsx`
- `apps/mobile-patient/src/components/ui/GradientScreen.tsx`

## File Scope

- `apps/mobile-patient/src/components/ui/Button.tsx`
- `apps/mobile-patient/src/components/ui/Card.tsx`
- `apps/mobile-patient/src/components/ui/GlassSurface.tsx`
- `apps/mobile-patient/src/components/ui/GradientScreen.tsx`

## Steps

### Step 1: Update Button.tsx

Current: Blue multi-color gradient (`#2D90FF`, `#6B5BFF`, `#6CE2FF`) on primary variant, blue shadow.

Change to:
- **Primary variant:** solid `bg-primary` (`#111111`), `text-primary-foreground` (`#FFFFFF`), no gradient.
- **Shadow:** neutral `shadowColor: '#101211'`, `shadowOpacity: Platform.OS === 'ios' ? 0.12 : 0.18`, `shadowRadius: 20`, `elevation: 6`.
- Keep secondary/outline/ghost as-is (they already use semantic tokens).
- Remove `LinearGradient` import and usage entirely.
- Keep sizes, loading states, disabled states.

### Step 2: Update Card.tsx

Current: `bg-white/85` (translucent), blue-tinted shadow (`#8EA5C9`), glass/gradient variants delegate to GlassSurface.

Change to:
- **Default variant:** solid `bg-surface` (`#FFFFFF`), `rounded-xl`, `border border-border` (`#E6E8E4`), neutral shadow (`#101211`, opacity 0.08-0.12).
- **Selected variant:** keep `bg-primary` with `text-primary-foreground`.
- **Muted variant:** `bg-surface-muted` (`#F7F8F6`), subtle border.
- **Remove `glass` and `gradient` variants entirely.** These violate DESIGN.md "Never use glass for primary reading surfaces."
- Remove `GlassSurface` import.
- All shadows use `shadowColor: '#101211'` with low opacity per DESIGN.md.

### Step 3: Update GlassSurface.tsx

Current: Used for cards with gradients + blur. DESIGN.md restricts this to contextual overlays only (map overlays, sticky headers, modals).

Change to:
- Keep for contextual use only. Update to match DESIGN.md glass spec:
  - Remove `LinearGradient` — no decorative gradients.
  - Use `expo-blur` `BlurView` with `intensity={20}`, `tint="light"`, `blurMethod="dimezisBlurView"`.
  - Background: `backgroundColor: colors.glassSurfaceLight` (`rgba(255,255,255,0.45)`).
  - Border: `borderColor: colors.glassBorderLight`, `borderWidth: 1`.
  - Shadow: neutral `#101211` with low opacity.
  - Remove `accent` variant (decorative gradient).
  - Add clear JSDoc: "Contextual glass overlay ONLY. Do not use for body text, forms, or long-form medical data."

### Step 4: Deprecate GradientScreen.tsx

DESIGN.md says "Don't use soft gradients." This component is a gradient screen wrapper.

- Add JSDoc: `@deprecated Use a solid background-color screen instead. DESIGN.md v1.0.0 prohibits decorative gradients.`
- Keep file for backwards compatibility but do not use in new screens.

## Testing & Verification

- Run: `pnpm --filter @khanect/mobile-patient run typecheck`
- Run: `pnpm --filter @khanect/mobile-patient run lint`
- Verify no errors introduced.

## Do NOT

- Do NOT change component API surfaces (props, exports) unless removing deprecated variants.
- Do NOT remove any files without adding deprecation notices.
- Do NOT introduce new dependencies.

## Git Commit Convention

Commit message: `feat(mobile-patient): align shared components with v1.0.0 design system (MP-001)`