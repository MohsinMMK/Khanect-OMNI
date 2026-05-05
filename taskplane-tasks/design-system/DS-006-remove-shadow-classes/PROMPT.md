## Mission

Remove all remaining shadow utility class references from `apps/web-vite/app/globals.css` and route files. Replace them with border-based elevation per the "hairline-only depth, no shadows" rule from `design.md`.

**Why:** The design system migration removed shadow utilities from globals.css but left class definitions and route file references intact. These classes no longer have visual effect (shadow utilities removed) or create confusion. Cleaning them up ensures consistency.

## Dependencies

- **Task:** DS-001 through DS-005 (design system foundation complete)

## Context to Read First

- `design.md` (project root)
- `apps/web-vite/app/globals.css`
- `apps/web-vite/app/routes/_authenticated._admin.statistics.lazy.tsx`
- `apps/web-vite/app/routes/_authenticated._provider.provider.lazy.tsx`

## File Scope

- `apps/web-vite/app/globals.css` — edit
- `apps/web-vite/app/routes/_authenticated._admin.statistics.lazy.tsx` — edit
- `apps/web-vite/app/routes/_authenticated._provider.provider.lazy.tsx` — edit

## Steps

### Step 1: Remove unused CSS utility classes from globals.css

Find and remove these class definitions from `apps/web-vite/app/globals.css`:
- `.card-minimal` (uses `box-shadow`)
- `.sidebar-gel-shade` (uses `box-shadow`)
- `.sidebar-tab-gel` (uses `box-shadow`)

If these classes are referenced anywhere in the app, replace usage with `border border-border bg-card` or equivalent.

### Step 2: Replace shadow classes in statistics route

In `apps/web-vite/app/routes/_authenticated._admin.statistics.lazy.tsx`:
- Find `hover-lift` class usage
- Replace with `border border-border bg-card` (keep other classes like `rounded-lg`, `transition-all`, etc.)
- Remove any `hover:-translate-y-0.5` if paired with shadow

### Step 3: Replace shadow classes in provider route

In `apps/web-vite/app/routes/_authenticated._provider.provider.lazy.tsx`:
- Replace all `shadow-soft` with `border border-border`
- Replace all `shadow-elevated` with `border border-border`
- Remove `hover:-translate-y-0.5 hover:shadow-elevated` patterns — replace with `hover:border-border` or remove shadow-related hover effects
- Keep `bg-card`, `rounded-*`, `transition-all`, and other non-shadow styling

### Step 4: Search for any remaining shadow references

Run: `grep -r "shadow-soft\|shadow-elevated\|hover-lift\|card-minimal\|sidebar-gel-shade\|sidebar-tab-gel" apps/web-vite/app/ --include="*.tsx" --include="*.ts" --include="*.css"`

Confirm zero results.

## Testing & Verification

- Run: `cd apps/web-vite && pnpm exec vp lint`
- Run: `cd apps/web-vite && pnpm exec tsc --noEmit -p tsconfig.json --skipLibCheck`
- The build should not fail

## Do NOT

- Do NOT remove functional utilities like `scrollbar-hide`, `react-grid-layout` styles, or sidebar media queries
- Do NOT add new shadows or gradients
- Do NOT change component logic — only className strings

## Git Commit Convention

Commit message: `feat(design-system): remove remaining shadow classes from routes and CSS (DS-006)`
