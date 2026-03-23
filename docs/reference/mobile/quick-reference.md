# Mobile Quick Reference

## Verified Against

- `apps/mobile-patient/src/app/(tabs)/_layout.tsx`
- `apps/mobile-staff/src/app/(tabs)/_layout.tsx`
- `apps/mobile-patient/tailwind.config.js`
- `apps/mobile-staff/tailwind.config.js`
- `apps/mobile-patient/src/lib/auth/token-storage.ts`
- `apps/mobile-staff/src/lib/auth/token-storage.ts`

## Current Mobile Facts

### Patient App

- uses Expo Router
- bottom tabs: `Home`, `Appointments`, `Records`, `Messages`, `Profile`
- additional top-level routes: `booking`, `billing`, `compliance`, `emergency`, `voice-call`, `voice-history`, `login`, `signup`
- tab layout currently uses hardcoded blue and gray colors plus `lucide-react-native` icons

### Staff App

- uses Expo Router
- bottom tabs: `Rounds`, `Tasks`, `Schedule`, `Scan`, `Alerts`
- additional top-level routes: `login`, `patient/[id]`
- tab layout currently uses hardcoded blue, gray, and white values plus text-based tab labels

## Shared Mobile Implementation Notes

- both apps use NativeWind via `tailwind.config.js`
- both apps currently define a local `primary` blue palette and `gray` palette in Tailwind config
- both apps use `expo-secure-store` for token persistence through `src/lib/auth/token-storage.ts`
- both apps include token expiry and refresh checks in their auth storage helpers

## Documentation Rules

- do not describe the mobile apps as using the web semantic OKLCH token system unless that refactor actually happens
- do not reuse old generic healthcare design advice as if it were repo truth
- when documenting a mobile screen, inspect the matching route file under `apps/mobile-patient/src/app` or `apps/mobile-staff/src/app` first

## When To Expand This Section

Create fuller mobile reference docs only if one of these becomes true:

- the mobile apps get their own stable design-system contract
- mobile route coverage grows enough to justify persona or screen-spec docs
- the mobile apps adopt shared tokens or shared component packages with the web app

## Related Docs

- [`./research.md`](./research.md)
- [`../screen-specs/README.md`](../screen-specs/README.md)
