## Mission

Rewrite `packages/ui/src/styles/globals.css` to implement the warm cream/ink SaaS design system defined in `design.md`. This is the CSS token foundation — all other components depend on these variables.

**Why:** The current system uses OKLCH colors with Outfit font. The new design requires warm cream canvas (#f7f7f4), warm ink (#26251e), Inter font, and a hairline-only elevation system. Without this foundation, no component can match the design spec.

## Dependencies

- **External:** Read `design.md` in project root for token reference
- **None**

## Context to Read First

- `design.md` (project root)
- `packages/ui/src/styles/globals.css` (current state)
- `packages/ui/components.json`

## File Scope

- `packages/ui/src/styles/globals.css` — rewrite

## Steps

### Step 1: Rewrite root CSS variables

Replace the `:root` block with the warm cream/ink token system:

- `--background: #f7f7f4` (canvas)
- `--foreground: #26251e` (ink)
- `--card: #ffffff` (surface-card)
- `--card-foreground: #26251e`
- `--popover: #ffffff`
- `--popover-foreground: #26251e`
- `--primary: #f54e00` (Cursor Orange)
- `--primary-foreground: #ffffff`
- `--primary-active: #d04200`
- `--primary-subtle: #fff3ed`
- `--secondary: #fafaf7` (canvas-soft)
- `--secondary-foreground: #26251e`
- `--muted: #f7f7f4`
- `--muted-foreground: #807d72`
- `--accent: #fafaf7`
- `--accent-foreground: #26251e`
- `--destructive: #cf2d56`
- `--destructive-foreground: #ffffff`
- `--border: #e6e5e0` (hairline)
- `--input: #e6e5e0`
- `--ring: #f54e00`
- `--radius: 0.5rem` (8px)
- `--success: #1f8a65`
- `--success-foreground: #ffffff`
- `--success-subtle: #e8f5f0`
- `--error: #cf2d56`
- `--error-subtle: #fdedf1`
- `--warning: #c08532`
- `--warning-subtle: #fdf5e8`
- `--info: #3b6ea5`
- `--info-subtle: #eef4fb`
- `--sidebar: #fafaf7`
- `--sidebar-foreground: #26251e`
- `--sidebar-primary: #f54e00`
- `--sidebar-primary-foreground: #ffffff`
- `--sidebar-accent: #f7f7f4`
- `--sidebar-accent-foreground: #26251e`
- `--sidebar-border: #e6e5e0`
- `--sidebar-ring: #f54e00`

Keep the chart variables but map to the data visualization palette:
- `--chart-1: #2a9d8f`
- `--chart-2: #5b8cff`
- `--chart-3: #9b8ec7`
- `--chart-4: #d66d7a`
- `--chart-5: #daa520`

### Step 2: Rewrite dark mode

Update `.dark` block with dark variants of the warm tokens:
- `--background: #1a1915` (dark canvas)
- `--foreground: #f7f7f4` (cream on dark)
- `--card: #26251e`
- `--card-foreground: #f7f7f4`
- `--popover: #26251e`
- `--popover-foreground: #f7f7f4`
- `--primary: #f54e00`
- `--primary-foreground: #ffffff`
- `--secondary: #2a2924`
- `--secondary-foreground: #f7f7f4`
- `--muted: #2a2924`
- `--muted-foreground: #a09c92`
- `--accent: #2a2924`
- `--accent-foreground: #f7f7f4`
- `--destructive: #e84d70`
- `--destructive-foreground: #ffffff`
- `--border: rgba(230, 229, 224, 0.1)`
- `--input: rgba(230, 229, 224, 0.15)`
- `--ring: #f54e00`
- `--success: #2aab7f`
- `--warning: #d4973e`
- `--info: #4f8fd4`
- `--sidebar: #1a1915`
- `--sidebar-foreground: #f7f7f4`
- `--sidebar-primary: #f54e00`
- `--sidebar-primary-foreground: #ffffff`
- `--sidebar-accent: #2a2924`
- `--sidebar-accent-foreground: #f7f7f4`
- `--sidebar-border: rgba(230, 229, 224, 0.1)`
- `--sidebar-ring: #f54e00`

### Step 3: Update theme variants

Keep the `[data-theme="sky"]` and `[data-theme="teal"]` blocks but update their primary/sidebar-primary colors to match the warm palette while preserving the theme switching capability. The themes should still work — they just need to harmonize with the new base colors.

For sky light:
- `--primary: #3b6ea5` (info blue)
- `--primary-foreground: #ffffff`
- `--sidebar-primary: #3b6ea5`
- Chart colors shift to blue family

For teal light:
- `--primary: #2a9d8f` (data-teal)
- `--primary-foreground: #ffffff`
- `--sidebar-primary: #2a9d8f`
- Chart colors shift to teal family

Do the same for dark variants.

### Step 4: Update @theme inline block

Update the `@theme inline` section:
- `--font-sans: 'Inter', system-ui, sans-serif`
- `--font-mono: 'JetBrains Mono', ui-monospace, monospace`
- `--font-heading: var(--font-sans)`
- Keep all color mappings to CSS variables
- Keep radius mappings

### Step 5: Verify base layer

Ensure `@layer base` has:
```css
@layer base {
  * {
    @apply border-border outline-ring/50;
  }
  body {
    @apply bg-background text-foreground;
  }
  html {
    @apply font-sans;
  }
}
```

## Testing & Verification

- Run: `cd apps/web-vite && pnpm exec tsc --noEmit -p tsconfig.json --skipLibCheck`
- The CSS should compile without errors (Tailwind v4 validates at build time)
- No visual verification needed yet — this is the token layer

## Do NOT

- Do NOT remove `@import "tailwindcss"` or `@import "tw-animate-css"`
- Do NOT remove `@import "shadcn/tailwind.css"`
- Do NOT change the file structure — only rewrite variable values
- Do NOT add shadows or gradients
- Do NOT remove the `@custom-variant dark` declaration

## Must Update

- `packages/ui/src/styles/globals.css`

## Check If Affected

- `packages/ui/src/index.ts` — should not need changes
- `packages/ui/components.json` — should not need changes

## Git Commit Convention

Commit message: `feat(design-system): rewrite CSS tokens to warm cream/ink system (DS-001)`
