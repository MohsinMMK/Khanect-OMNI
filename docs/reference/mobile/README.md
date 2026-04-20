# Mobile Reference

Use this folder for supplementary notes about the Expo mobile apps:

- `apps/mobile-patient`
- `apps/mobile-staff`

This folder is not the primary source of truth for the web frontend. It exists so mobile-specific observations do not clutter the main `docs/reference/` entry path.

## Verified Against

- `apps/mobile-patient/app.json`
- `apps/mobile-patient/src/app/`
- `apps/mobile-patient/tailwind.config.js`
- `apps/mobile-patient/app/lib/auth/token-storage.ts`
- `apps/mobile-staff/app.json`
- `apps/mobile-staff/src/app/`
- `apps/mobile-staff/tailwind.config.js`
- `apps/mobile-staff/app/lib/auth/token-storage.ts`

## Current Mobile Shape

| App | Runtime | Navigation | Notable routes |
| --- | --- | --- | --- |
| patient | Expo Router + NativeWind | root stack plus 5-tab layout | `booking`, `billing`, `compliance`, `emergency`, `voice-call`, `voice-history` |
| staff | Expo Router + NativeWind | root stack plus 5-tab layout | `tasks`, `schedule`, `scan`, `alerts`, `patient/[id]` |

## Important Boundary

- These mobile apps do not currently share the web semantic token contract from `apps/web-vite/app/app/globals.css`.
- Both mobile apps still define their own NativeWind color palette in `tailwind.config.js`.
- Use this folder as a repo-grounded mobile note set, not as a generic healthcare design handbook.

## Open First

- [`quick-reference.md`](./quick-reference.md)
- [`research.md`](./research.md)

## Related Docs

- [`../reference-map/source-of-truth.md`](../reference-map/source-of-truth.md)
- [`../README.md`](../README.md)
