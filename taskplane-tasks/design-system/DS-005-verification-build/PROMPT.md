## Mission

Run the full verification pipeline to ensure the design system changes from DS-001 through DS-004 compile cleanly, pass typecheck, and build successfully. Fix any regressions found.

**Why:** Cosmetic changes to CSS and component styling can cause unexpected TypeScript errors (removed class names referenced elsewhere, missing CSS variables) or build failures. This gate ensures all changes are production-ready.

## Dependencies

- **Task:** DS-001 (CSS Foundation)
- **Task:** DS-002 (App CSS Integration)
- **Task:** DS-003 (Core Components)
- **Task:** DS-004 (Extended Components)

## Context to Read First

- `AGENTS.md` (verification commands section)
- `packages/ui/src/index.ts`
- `packages/ui/package.json`

## File Scope

- All files modified in DS-001 through DS-004
- Any file that shows errors during verification

## Steps

### Step 1: Run lint

```bash
cd apps/web-vite && pnpm exec vp lint
```

Fix any lint errors. Common issues after restyling:
- Tailwind class ordering (run `pnpm exec vp fmt` or `pnpm dlx tailwindcss --lint`)
- Unused imports
- Missing semicolons

### Step 2: Run typecheck

```bash
cd apps/web-vite && pnpm exec tsc --noEmit -p tsconfig.json --skipLibCheck
```

Fix any TypeScript errors. Common issues:
- CVA variant type mismatches if you changed variant names
- Missing CSS variable references
- Class name string issues

### Step 3: Run unit tests

```bash
cd apps/web-vite && pnpm exec vp test --run
```

Fix any failing tests. Tests may fail if:
- Component snapshots expect old class names
- Button/input sizes changed and tests assert on dimensions

Update snapshots if the visual changes are intentional:
```bash
cd apps/web-vite && pnpm exec vp test --run -u
```

### Step 4: Run build

```bash
cd apps/web-vite && pnpm exec vp build
```

Fix any build errors. Common issues:
- Tailwind v4 CSS parsing errors (invalid class names)
- Import errors from removed files
- Vite/Rolldown bundling issues

### Step 5: Check packages/ui build

```bash
cd packages/ui && pnpm exec tsc --noEmit
```

Or if there's a build script:
```bash
cd packages/ui && pnpm run build 2>/dev/null || echo "no build script"
```

### Step 6: Search for shadow usage

Search the entire `apps/web-vite` and `packages/ui` codebases for any remaining shadow usage that violates design.md:

```bash
cd apps/web-vite && grep -r "shadow-" app/components/ app/routes/ --include="*.tsx" | grep -v "scrollbar" | head -30
cd packages/ui && grep -r "shadow-" src/components/ --include="*.tsx" | head -30
```

Also search for:
- `box-shadow` in CSS/TSX
- `drop-shadow`
- `ring-` that might simulate shadows (ring is okay for focus, but not for elevation)

If any non-focus shadow usage is found, either remove it or replace with border-based elevation.

### Step 7: Search for Outfit font references

```bash
grep -r "Outfit" apps/web-vite/ packages/ui/ --include="*.css" --include="*.tsx" --include="*.ts" | grep -v node_modules | grep -v dist
```

Ensure all font references point to Inter, not Outfit.

### Step 8: Verify CSS variable coverage

Check that all design.md semantic tokens are defined:
- `success`, `success-subtle`, `error`, `error-subtle`, `warning`, `warning-subtle`, `info`, `info-subtle`
- `primary-active`, `primary-subtle`

If any are missing from globals.css, add them.

### Step 9: Document changes

Update `docs/20-design/` with a note about the design system change. Create or update `docs/20-design/design-system.md` with:
- The warm cream/ink palette
- Font choices (Inter, JetBrains Mono)
- Border-radius scale
- Status colors
- Link to design.md at project root

## Testing & Verification

All commands above must pass cleanly.

## Do NOT

- Do NOT skip failing tests without understanding why
- Do NOT ignore TypeScript errors
- Do NOT ignore lint errors
- Do NOT modify test logic to make tests pass — update snapshots or fix the code

## Must Update

- Any file with errors found during verification
- `docs/20-design/design-system.md`

## Check If Affected

- `docs/README.md` — update design system reference
- `AGENTS.md` — update if it references old colors/fonts

## Git Commit Convention

Commit message: `feat(design-system): verify build, fix regressions, document changes (DS-005)`
