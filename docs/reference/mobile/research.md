# Mobile Research Notes

This file replaces the old generic mobile healthcare research dump with repo-grounded notes that are easier to maintain.

## Verified Against

- `apps/mobile-patient/src/app/`
- `apps/mobile-patient/src/app/(tabs)/_layout.tsx`
- `apps/mobile-patient/src/components/voice/`
- `apps/mobile-patient/src/lib/auth/`
- `apps/mobile-staff/src/app/`
- `apps/mobile-staff/src/app/(tabs)/_layout.tsx`
- `apps/mobile-staff/src/lib/auth/`

## Repo-Grounded Observations

### Navigation and Surface Model

- both mobile apps use Expo Router
- both apps use a 5-tab structure
- patient mobile keeps voice and emergency actions as dedicated top-level routes, not as a centered tab shell
- staff mobile focuses on rounds, tasks, schedule, scan, and alerts

### Styling Maturity

- both mobile apps still use local NativeWind palette definitions based on blue and gray scales
- route-level tab layouts also contain hardcoded color values such as `#2563eb`, `#6b7280`, `#ffffff`, and `#e5e7eb`
- the mobile apps are therefore not yet aligned with the web app's semantic-token and palette-guardrail model

### Security and Auth

- both mobile apps use `expo-secure-store` for token persistence
- both mobile apps implement typed token-storage helpers with expiration checks
- both mobile apps include gateway-aligned token helpers under `src/lib/auth/token.ts`

### Domain Signals

- patient mobile contains voice and compliance routes in addition to booking and billing
- staff mobile contains scan and alert flows plus patient drill-in routes
- that split is a more useful mobile documentation axis than the old generic "healthcare app" framing

## What This Means For Future Docs

- if mobile work becomes a larger stream, create a dedicated `reference-map` for mobile instead of expanding web `screen-specs/`
- if mobile adopts shared tokens, document the convergence explicitly
- until then, keep mobile notes supplementary and source-backed

## Related Docs

- [`./quick-reference.md`](./quick-reference.md)
- [`../reference-map/source-of-truth.md`](../reference-map/source-of-truth.md)
