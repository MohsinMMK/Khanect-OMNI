# Frontend Patterns

Use this folder for UI-adjacent runtime helpers: configuration, feature flags, i18n foundations, and data-fetching patterns that sit near the frontend layer.

## Verified Against

- `apps/web/src/config/index.ts`
- `apps/web/src/lib/config/env.ts`
- `apps/web/src/lib/features/feature-flags.tsx`
- `apps/web/src/lib/features/i18n.ts`
- `apps/web/src/lib/hooks/use-smart-query.ts`
- `apps/web/src/lib/trpc/react.tsx`
- `apps/web/src/lib/trpc/client.ts`
- `apps/web/src/server/trpc/`

## What This Folder Owns

| Doc | Owns |
| --- | --- |
| [`configuration.md`](./configuration.md) | shared config objects, env-backed defaults, and config drift notes |
| [`feature-flags.md`](./feature-flags.md) | local feature-flag utilities and current exposure status |
| [`i18n.md`](./i18n.md) | runtime language helpers and current localization maturity |
| [`data-fetching.md`](./data-fetching.md) | tRPC and client-side fetch patterns used by the web app |

## Current Status

- Live screen data flow is primarily `tRPC + React Query`.
- Config, feature-flag, and i18n utilities exist in the repo, but they are not the main shell or route source of truth.
- `useSmartQuery` exists as a helper, but it is not the default production data path for the current screen implementations.
- Route and shell ownership belong in [`../reference-map/`](../reference-map/README.md), not here.

## Practical Rules

- If the task changes route structure or persona layout, leave this folder and go to `reference-map/`.
- If the task changes a screen implementation, start at `screen-specs/` and the owning feature file.
- If a helper pattern exists in code but is not broadly adopted, document that as limited adoption rather than as platform-wide law.

## Related Docs

- [`../reference-map/source-of-truth.md`](../reference-map/source-of-truth.md)
- [`../reference-map/layout-and-shell.md`](../reference-map/layout-and-shell.md)
- [`../screen-specs/README.md`](../screen-specs/README.md)
