# Progress

## Status
Complete — Wave 1.7-1.8 (DPDP consent + offline banner)

## Tasks
- [x] Create apps/mobile-staff/src/app/consent.tsx — DPDP consent screen with Agree/Decline
- [x] Create apps/mobile-staff/src/components/OfflineBanner.tsx — NetInfo-driven dismissible banner
- [x] Create apps/mobile-staff/src/hooks/useNetworkStatus.ts — reusable network status hook
- [x] Update apps/mobile-staff/src/lib/auth/useAuth.ts — skip refresh when offline, no hard sign-out on network errors, expose isOffline
- [x] Update apps/mobile-staff/src/lib/auth/route-guard.ts — add /consent to PUBLIC_PATHS
- [x] Create apps/mobile-staff/src/app/__tests__/consent.test.tsx — 3 tests (render, agree, decline)
- [x] Fix StoredTokens.tenantId optionality — resolves pre-existing type errors in auth-client.ts, token-storage.test.ts
- [x] Install dev deps: @testing-library/react, @testing-library/react-native, react-test-renderer, react-native-web, happy-dom
- [x] Run typecheck — clean (0 errors)
- [x] Run tests — 74/74 pass (12/12 files)
- [x] Run lint — 0 errors, 12 warnings (pre-existing)

## Files Changed
- apps/mobile-staff/src/app/consent.tsx (new)
- apps/mobile-staff/src/components/OfflineBanner.tsx (new)
- apps/mobile-staff/src/hooks/useNetworkStatus.ts (new)
- apps/mobile-staff/src/lib/auth/useAuth.ts (updated)
- apps/mobile-staff/src/lib/auth/route-guard.ts (updated)
- apps/mobile-staff/src/lib/auth/token-storage.ts (updated — tenantId optional)
- apps/mobile-staff/src/lib/auth/auth-client.ts (updated — tenantId in storeTokens calls)
- apps/mobile-staff/src/lib/__tests__/token-storage.test.ts (updated — tenantId in mock)
- apps/mobile-staff/src/app/__tests__/consent.test.tsx (new)

## Notes
DPDP consent screen and offline banner implemented for Phase 04 Mobile Staff Auth.
Consent uses SecureStore flag `dpdp.staff_consent_given`. Decline triggers signOut + clearTokens + delete flag.
OfflineBanner uses NetInfo, dismissible, no auth side-effects.
useAuth skips token refresh when offline and suppresses hard sign-out on network errors.
