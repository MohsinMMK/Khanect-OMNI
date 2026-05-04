# Design System Task Area

## Domain
This area owns the visual design system implementation for Khanect OMNI — the `@khanect/ui` package and its integration into `apps/web-vite`.

## Current State
- `packages/ui/src/styles/globals.css` uses OKLCH colors with Outfit font, emerald/sky/teal themes
- `apps/web-vite/app/globals.css` adds shadow utilities and gradient backgrounds that violate the new design.md
- Components in `packages/ui/src/components/` use base-mira shadcn style with current tokens
- The `design.md` at project root defines a warm cream/ink SaaS design system to replace the current look

## Files Owned
- `packages/ui/src/styles/globals.css`
- `packages/ui/src/components/*.tsx`
- `packages/ui/src/index.ts`
- `apps/web-vite/app/globals.css`
- `apps/web-vite/app/fonts.ts`

## Standards
- Use Tailwind v4 with `@theme inline` and `@import "tailwindcss"`
- shadcn/ui base-mira style via `@base-ui/react`
- Phosphor icons only
- No hardcoded hex values — always use CSS variables
- Hairline borders only — no drop shadows
- Inter font for sans, JetBrains Mono for monospace

## Next Task ID
DS-011

## Active Tasks
- DS-001-css-foundation
- DS-002-app-css-integration
- DS-003-core-components
- DS-004-extended-components
- DS-005-verification-build
- DS-007-mobile-hex-colors
- DS-008-command-palette
- DS-009-notification-center
- DS-010-recent-activity-widget
