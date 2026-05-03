## Mission

Update the core shadcn/ui components in `packages/ui/src/components/` to match the warm cream/ink design system from `design.md`. Focus on button, card, input, badge, and label — the most frequently used components.

**Why:** These components are imported throughout the app. Their current styling (small buttons, ring borders, shadow-like effects) does not match the design spec. Updating them ensures consistency across all screens.

## Dependencies

- **Task:** DS-001 (CSS Foundation — tokens must exist)
- **Task:** DS-002 (App CSS Integration — fonts and base styles must be ready)

## Context to Read First

- `design.md` (project root)
- `packages/ui/src/components/button.tsx`
- `packages/ui/src/components/card.tsx`
- `packages/ui/src/components/input.tsx`
- `packages/ui/src/components/badge.tsx`
- `packages/ui/src/components/label.tsx`

## File Scope

- `packages/ui/src/components/button.tsx`
- `packages/ui/src/components/card.tsx`
- `packages/ui/src/components/input.tsx`
- `packages/ui/src/components/badge.tsx`
- `packages/ui/src/components/label.tsx`

## Steps

### Step 1: Update Button component

In `packages/ui/src/components/button.tsx`:

Update the base CVA class string:
- Height: `h-10` (40px) for default size instead of `h-7`
- Font: `text-sm font-medium` (14px / 500) instead of `text-xs/relaxed font-medium`
- Padding: `px-4.5` (18px) horizontal, or use `px-[18px]`
- Keep `rounded-md` (8px)
- Remove shadow-related classes if any
- Keep focus ring but ensure it uses `--ring` color

Update size variants:
- `default`: `h-10 gap-2 px-[18px] text-sm font-medium` (40px height)
- `xs`: `h-8 gap-1.5 rounded-sm px-3 text-xs` (32px)
- `sm`: `h-9 gap-1.5 px-4 text-sm` (36px)
- `lg`: `h-11 gap-2 px-5 text-sm` (44px)
- `icon`: `size-10` (40px)
- `icon-xs`: `size-8 rounded-sm`
- `icon-sm`: `size-9`
- `icon-lg`: `size-11`

Update variant styles to match design.md:
- `default`: `bg-primary text-primary-foreground hover:bg-primary-active` (not `hover:bg-primary/80`)
- `outline`: `border border-hairline-strong bg-surface-card text-ink hover:bg-canvas-soft` 
- `secondary`: `bg-canvas-soft text-ink hover:bg-canvas`
- `ghost`: `hover:bg-canvas-soft hover:text-ink`
- `destructive`: `bg-error text-white hover:bg-error/90`
- `link`: `text-primary underline-offset-4 hover:underline`

Note: Use CSS variable references where available. For hairline-strong (#cfcdc4), you may need to use `border-[#cfcdc4]` or ensure the variable is defined. Prefer `border-border` or `border-input` if those map correctly.

### Step 2: Update Card component

In `packages/ui/src/components/card.tsx`:

Update `Card`:
- Remove `ring-1 ring-foreground/10` — no rings, use border only
- Add `border border-border` (1px hairline)
- Padding: `p-6` (24px) default instead of `py-4` only
- Keep `rounded-lg` (12px)
- Background stays `bg-card`

Update `CardHeader`:
- Padding: `px-6 pt-6 pb-4` (24px top, 16px bottom)

Update `CardContent`:
- Padding: `px-6 pb-6`

Update `CardFooter`:
- Padding: `px-6 pb-6 pt-4`

Update `CardTitle`:
- Font: `text-lg font-semibold` (18px / 600) — `typography.title-lg`

Update `CardDescription`:
- Font: `text-sm text-body` (14px / 400, color #5a5852)

### Step 3: Update Input component

In `packages/ui/src/components/input.tsx`:

- Height: `h-11` (44px) instead of `h-7`
- Font: `text-base` (16px) instead of `text-sm`
- Padding: `px-4 py-3` (16px × 12px) instead of `px-2 py-0.5`
- Radius: `rounded-md` (8px)
- Background: `bg-surface-card` instead of `bg-input/20`
- Border: `border border-input` — but on focus, use `border-primary` with `ring-2 ring-primary-subtle`
- Placeholder: `text-muted-foreground`
- Remove `md:text-xs/relaxed` responsive font shrink

Ensure the focus state matches design.md:
```
focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-[#fff3ed]
```

Or use `focus-visible:ring-primary-subtle/30` if the variable exists.

### Step 4: Update Badge component

In `packages/ui/src/components/badge.tsx`:

Update the base:
- Height: `h-6` (24px) instead of `h-5`
- Font: `text-xs font-semibold uppercase tracking-wider` (12px / 600 / uppercase / ~0.48px tracking)
- Padding: `px-2.5 py-0.5` (10px × 4px)
- Radius: `rounded-full` (pill)

Update variants to match design.md status system:
- `default`: `bg-primary text-white` (primary badge)
- `secondary`: `bg-surface-strong text-ink`
- `success`: `bg-success text-white`
- `warning`: `bg-warning text-white`
- `error`: `bg-error text-white`
- `info`: `bg-info text-white`
- `outline`: `border border-hairline-strong bg-transparent text-ink`
- `ghost`: `hover:bg-canvas-soft`

Add the new status variants. The CVA variants object needs to include `success`, `warning`, `error`, `info`.

### Step 5: Update Label component

In `packages/ui/src/components/label.tsx`:

- Font: `text-xs font-semibold uppercase tracking-[0.48px]` (12px / 600 / uppercase)
- Color: `text-ink`
- Margin-bottom: `mb-2` (8px)
- Add `cursor-default`

This matches `typography.label` from design.md.

## Testing & Verification

- Run: `cd apps/web-vite && pnpm exec vp lint`
- Run: `cd apps/web-vite && pnpm exec tsc --noEmit -p tsconfig.json --skipLibCheck`
- Check that no TypeScript errors exist in modified components

## Do NOT

- Do NOT change component APIs (props, exports, function signatures)
- Do NOT remove `data-slot` attributes
- Do NOT change imports or dependencies
- Do NOT add new dependencies
- Do NOT remove existing variant options — only restyle them

## Must Update

- `packages/ui/src/components/button.tsx`
- `packages/ui/src/components/card.tsx`
- `packages/ui/src/components/input.tsx`
- `packages/ui/src/components/badge.tsx`
- `packages/ui/src/components/label.tsx`

## Check If Affected

- Any file importing these components should get the new styles automatically
- Check `packages/ui/src/index.ts` to ensure exports are unchanged

## Git Commit Convention

Commit message: `feat(design-system): restyle core components to match warm design system (DS-003)`
