# Configuration

## Verified Against

- `apps/web-vite/app/config/index.ts`
- `apps/web-vite/app/lib/config/env.ts`
- `apps/web-vite/app/components/config/ConfigPreview.tsx`

## Current Config Sources

| Object | Purpose |
| --- | --- |
| `APP_CONFIG` | application metadata, feature defaults, API defaults, pagination, auth, upload, compliance settings |
| `UI_CONFIG` | layout constants, animation defaults, breakpoints, z-index, data-display defaults |
| `THEME_CONFIG` | theme preset list, mode defaults, font variables, radius scale |
| `NAV_CONFIG` | secondary route-label metadata for some personas |
| `ERROR_MESSAGES` | centralized user-facing error strings |
| `env` | validated browser-safe environment access and feature-env defaults |

## Important Caveats

- `UI_CONFIG` is not the source of truth for the live shell. The current right drawer implementation is `w-[480px]`, even though `UI_CONFIG.layout.rightSidebar.width` still says `384`.
- `NAV_CONFIG` is not the authoritative navigation map for active web routes. The live sidebar contract is `apps/web-vite/app/components/shared/layout/sidebar-config.ts`.
- `ConfigPreview`, `ConfigPanel`, and related config components exist under `apps/web-vite/app/components/config`, but the current route tree does not mount them as a primary user-facing settings surface.

## Environment Model

`env.ts` currently validates and exposes:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_APP_VERSION`
- `NEXT_PUBLIC_APP_ENV`
- `NEXT_PUBLIC_API_URL`
- `NEXT_PUBLIC_WS_URL`
- optional feature flags such as `NEXT_PUBLIC_FEATURE_ANALYTICS`, `NEXT_PUBLIC_FEATURE_NOTIFICATIONS`, and `NEXT_PUBLIC_FEATURE_AI`

Build and test fallbacks exist for the required Supabase values. Do not document those fallbacks as production behavior.

## How To Use This Doc

- Use `APP_CONFIG` and `env` when you need the current repo-level configuration surface.
- Use `sidebar-config.ts`, `UniversalLayout.tsx`, or `RightSidebarDrawer.tsx` when the question is about live navigation or shell measurements.
- If config and live implementation disagree, follow [`../reference-map/source-of-truth.md`](../reference-map/source-of-truth.md).

## Related Docs

- [`./feature-flags.md`](./feature-flags.md)
- [`./data-fetching.md`](./data-fetching.md)
- [`../reference-map/layout-and-shell.md`](../reference-map/layout-and-shell.md)
