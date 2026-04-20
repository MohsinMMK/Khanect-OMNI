# Frontend Patterns

Use this folder for UI-adjacent runtime helpers: configuration, feature flags, i18n foundations, and data-fetching patterns that sit near the frontend layer.

## Verified Against

- `apps/web-vite/app/lib/config/runtime.ts`
- `apps/web-vite/app/lib/config/route-access.ts`
- `apps/web-vite/app/lib/config/runtime-shared.ts`
- `apps/web-vite/app/lib/server-fns/` (TanStack Start server functions)
- `apps/web-vite/app/lib/data-layer/` (TanStack Query hooks)

## What This Folder Owns

| Doc | Owns |
| --- | --- |
| [`configuration.md`](./configuration.md) | shared config objects, env-backed defaults, and config drift notes |
| [`feature-flags.md`](./feature-flags.md) | local feature-flag utilities and current exposure status |
| [`i18n.md`](./i18n.md) | runtime language helpers and current localization maturity |
| [`data-fetching.md`](./data-fetching.md) | TanStack Start server functions and data fetching patterns |

## Current Status

- Live screen data flow is primarily **TanStack Start server functions + TanStack Query**.
- Config and utilities exist in the repo, but they are not the main shell or route source of truth.
- Server functions in `app/lib/server-fns/` are the default production data path.
- Route and shell ownership belong in [`../reference-map/`](../reference-map/README.md), not here.

## Practical Rules

- If the task changes route structure or persona layout, leave this folder and go to `reference-map/`.
- If the task changes a screen implementation, start at `screen-specs/` and the owning feature file.
- If a helper pattern exists in code but is not broadly adopted, document that as limited adoption rather than as platform-wide law.

## Related Docs

- [`../reference-map/source-of-truth.md`](../reference-map/source-of-truth.md)
- [`../reference-map/layout-and-shell.md`](../reference-map/layout-and-shell.md)
- [`../screen-specs/README.md`](../screen-specs/README.md)
