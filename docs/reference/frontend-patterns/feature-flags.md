# Feature Flags

## Verified Against

- `apps/web-vite/app/config/index.ts`
- `apps/web-vite/app/lib/config/env.ts`
- `apps/web-vite/app/lib/features/feature-flags.tsx`
- `apps/web-vite/app/components/config/FeatureFlagPanel.tsx`

## Current Implementation

The repo has a local feature-flag utility with localStorage overrides.

| Concern | Current implementation |
| --- | --- |
| Hook for one flag | `useFeatureFlag(flag)` |
| Hook for all flags | `useFeatureFlags()` |
| Gate component | `FeatureGate` |
| Override storage | `localStorage["khanect-feature-flags"]` |
| Broadcast event | `feature-flag-change` |

## Available Flags

| Flag | Default |
| --- | --- |
| `analytics` | `false` |
| `notifications` | `false` |
| `realTime` | `true` |
| `aiAssistant` | `false` |
| `darkMode` | `true` |
| `multiLanguage` | `false` |
| `betaFeatures` | `false` |
| `maintenanceMode` | `false` |

Defaults come from `APP_CONFIG` plus hardcoded fallback states in `feature-flags.tsx`.

## Current Exposure Status

- The support UI exists: `FeatureFlagPanel`, `ConfigPanel`, and `ConfigPreview`.
- As of the March 24, 2026 code scan, those config components are present in the repo but are not mounted by the active route tree.
- Treat this system as an available helper layer, not as a heavily used production control plane.

## Practical Rules

- Do not confuse feature flags with auth or persona gating.
- If a rollout decision changes route access, update route and RBAC logic, not just a local flag.
- If you document a new flag, also document where it is surfaced and how it is overridden.

## Related Docs

- [`./configuration.md`](./configuration.md)
- [`./i18n.md`](./i18n.md)
- [`../reference-map/source-of-truth.md`](../reference-map/source-of-truth.md)
