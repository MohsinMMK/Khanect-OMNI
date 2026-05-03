## Mission

Update `apps/web-vite/app/globals.css` and `apps/web-vite/app/fonts.ts` to integrate the new warm cream/ink design system. Remove all shadow utilities and gradient backgrounds that violate the "hairline-only depth, no shadows" rule from design.md.

**Why:** The web app currently adds shadow utilities (`.shadow-soft`, `.shadow-elevated`, `.hover-lift`) and a gradient background on body that conflict with the new design system's flat, hairline-only elevation approach. The font import also loads Outfit instead of Inter.

## Dependencies

- **Task:** DS-001 (CSS Foundation must be complete so tokens are available)

## Context to Read First

- `design.md` (project root)
- `apps/web-vite/app/globals.css` (current state)
- `apps/web-vite/app/fonts.ts` (current state)

## File Scope

- `apps/web-vite/app/globals.css` — edit
- `apps/web-vite/app/fonts.ts` — edit
- `apps/web-vite/package.json` — may need to add JetBrains Mono font package

## Steps

### Step 1: Update font imports

In `apps/web-vite/app/fonts.ts`:
- Remove `import "@fontsource-variable/outfit"`
- Add `import "@fontsource-variable/inter"`
- Add `import "@fontsource/jetbrains-mono"` (or `@fontsource-variable/jetbrains-mono` if available)

If the JetBrains Mono package is not in `apps/web-vite/package.json` dependencies, add it:
- `"@fontsource/jetbrains-mono": "^5.2.8"` (or variable version)

### Step 2: Rewrite web app globals.css tokens

Update the `:root` and `.dark` blocks in `apps/web-vite/app/globals.css` to match the warm cream/ink tokens from `packages/ui/src/styles/globals.css`. Do not duplicate everything — the web app imports the UI package CSS. But the web app file has its own `:root` declarations that override the package ones. Update those overrides to match the new token values.

Specifically update these web app root variables:
- `--background: #f7f7f4`
- `--foreground: #26251e`
- `--card: #ffffff`
- `--card-foreground: #26251e`
- `--popover: #ffffff`
- `--popover-foreground: #26251e`
- `--primary: #f54e00`
- `--primary-foreground: #ffffff`
- `--secondary: #fafaf7`
- `--secondary-foreground: #26251e`
- `--muted: #f7f7f4`
- `--muted-foreground: #807d72`
- `--accent: #fafaf7`
- `--accent-foreground: #26251e`
- `--destructive: #cf2d56`
- `--destructive-foreground: #ffffff`
- `--border: #e6e5e0`
- `--input: #e6e5e0`
- `--ring: #f54e00`
- `--success: #1f8a65`
- `--success-foreground: #ffffff`
- `--warning: #c08532`
- `--warning-foreground: #ffffff`
- `--info: #3b6ea5`
- `--info-foreground: #ffffff`
- `--sidebar: #fafaf7`
- `--sidebar-foreground: #26251e`
- `--sidebar-primary: #f54e00`
- `--sidebar-primary-foreground: #ffffff`
- `--sidebar-accent: #f7f7f4`
- `--sidebar-accent-foreground: #26251e`
- `--sidebar-border: #e6e5e0`
- `--sidebar-ring: #f54e00`
- `--radius: 0.5rem`

And the dark mode equivalents.

Also update `@theme inline`:
- `--font-sans: "Inter", system-ui, sans-serif`
- `--font-mono: "JetBrains Mono", ui-monospace, monospace`

### Step 3: Remove shadow utilities

Remove these utilities from `@layer utilities` in `apps/web-vite/app/globals.css`:
- `.card-minimal` (uses box-shadow)
- `.hover-lift` (uses box-shadow)
- `.shadow-soft` (uses box-shadow)
- `.shadow-elevated` (uses box-shadow)
- `.sidebar-gel-shade` (uses box-shadow)
- `.sidebar-tab-gel` (uses box-shadow)

These violate the "hairline-only depth" rule. Components that used them should rely on `border` + `bg-card` instead.

### Step 4: Remove body gradient background

In the `@layer base` `body` rule, remove the `background-image` radial-gradient declarations. The body should simply be `@apply bg-background text-foreground` with no gradients.

Keep the `font-family` declaration.

### Step 5: Remove landing page CSS

The `.landing-root` block and all landing-page-specific keyframe animations (`landing-float`, `landing-pulse-glow`, `meridian-draw`, `glow-pulse`, `float-ambient`, `shine-sweep`, `meridian-travel`, `heartbeat`, `float-up`) and utility classes (`.land-*`, `.skeleton-bg*`) should be reviewed. If they are only used on the marketing landing page and the landing page is still needed, keep them but isolate them. If they are unused, remove them.

**Check:** Search the codebase for `.landing-root`, `.land-glow-pulse`, `.land-float-ambient` to see if these classes are actually used. If used, keep them. If not used, remove them to reduce CSS bloat.

### Step 6: Clean up h1-h6 and p rules

The current `@layer base` has:
```css
h1, h2, h3, h4, h5, h6 {
  @apply font-semibold tracking-tight;
  color: var(--foreground);
}
p {
  color: var(--muted-foreground);
}
```

Update to match design.md typography principles:
```css
h1, h2, h3, h4, h5, h6 {
  @apply font-normal tracking-tight;
  color: var(--foreground);
}
p {
  color: var(--body);
}
```

Display weight stays at 400 (font-normal), not 600 (font-semibold). Body text uses `--body` (#5a5852), not `--muted-foreground`.

### Step 7: Verify theme variants

Update the `[data-theme="sky"]` and `[data-theme="teal"]` blocks in the web app CSS to match the updated values from the UI package.

## Testing & Verification

- Run: `cd apps/web-vite && pnpm exec vp lint`
- Run: `cd apps/web-vite && pnpm exec tsc --noEmit -p tsconfig.json --skipLibCheck`
- The build should not fail

## Do NOT

- Do NOT remove `@import "tailwindcss"` or `@import "tw-animate-css"`
- Do NOT remove `@source "../../../packages/ui/src"`
- Do NOT change the scrollbar-hide utilities (those are functional)
- Do NOT remove the `react-grid-layout` styles (those are functional)
- Do NOT remove sidebar visibility media queries (functional)

## Must Update

- `apps/web-vite/app/globals.css`
- `apps/web-vite/app/fonts.ts`
- `apps/web-vite/package.json` (if adding font dependency)

## Check If Affected

- Search for `.shadow-soft`, `.shadow-elevated`, `.hover-lift`, `.card-minimal` usage in the app
- Search for `.landing-root` usage
- Any component using removed utilities will need border-based replacement

## Git Commit Convention

Commit message: `feat(design-system): integrate warm tokens, remove shadows, switch to Inter (DS-002)`
