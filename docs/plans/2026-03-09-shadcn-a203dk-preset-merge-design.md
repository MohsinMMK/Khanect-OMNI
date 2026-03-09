# Shadcn a203Dk Preset Merge Design

## Summary

Apply shadcn preset `a203Dk` to `apps/web` in merge mode so the project keeps its current Base UI architecture while adopting the preset's config and theme foundation.

## Current Context

- The web app lives in `apps/web`.
- The project is already a shadcn setup with:
  - `style: base-nova`
  - `base: base`
  - `iconLibrary: phosphor`
  - Tailwind v4 with globals in `apps/web/src/app/globals.css`
- Existing UI components have local customizations and must not be blindly reinstalled.

## Chosen Approach

Use shadcn's merge-safe preset flow:

1. Run `pnpm dlx shadcn@latest init --preset a203Dk --force --no-reinstall` from `apps/web`.
2. Inspect the generated diff for `components.json`, Tailwind/global CSS, and any supporting config changes.
3. Refresh shadcn project info and compare affected UI files.
4. Keep current component source where it is already correct, and only merge changes that improve the shared design foundation without regressing current product behavior.

## Why This Approach

- It preserves the current Base UI migration work.
- It avoids destructive component overwrites.
- It keeps the repo aligned with shadcn's documented preset-switch workflow.
- It gives us a stable UI foundation for future frontend tasks using the `enterprise-frontend-saas-shadcn` and `shadcn` skill stack.

## Out of Scope

- No page redesign in this step.
- No arbitrary component rewrites just because the preset changes.
- No registry block imports unless the preset application explicitly requires them.

## Verification

- Confirm the preset applies cleanly in `apps/web`.
- Inspect resulting diffs for config and design-token correctness.
- Run targeted lint/typecheck/build checks for the web app.
