# Dependency Audit — Khanect OMNI
**Date:** 2026-05-12 | **Profile:** lean (docker-mcp: tavily, fetch)

---

## Executive Summary

| Category | Count |
|----------|-------|
| Up to date | 52 |
| Patch updates available | 15 |
| Minor updates available | 17 |
| Major updates available | 3 |
| Special / Pinned | 4 |

**Highest priority:** Genkit Go `v1.6.1 → v1.8.0` (2 minors behind), `react-day-picker` `v9 → v10` (breaking), Go runtime `1.26 → 1.26.3` (security patches).

---

## Frontend (apps/web-vite)

| Package | Current | Latest | Severity | Notes |
|---------|---------|--------|----------|-------|
| react | `^19.2.5` | `19.2.6` | 🔵 patch | |
| react-dom | `^19.2.5` | `19.2.6` | 🔵 patch | |
| @tanstack/react-start | `1.167.63` | `1.167.65` | 🔵 patch | |
| @tanstack/react-router | `1.169.1` | `1.169.2` | 🔵 patch | |
| @tanstack/react-query | `^5.100.9` | `5.100.10` | 🔵 patch | |
| @tanstack/react-form | `1.29.1` | `1.32.0` | 🟡 minor | |
| @tanstack/react-router-devtools | `1.166.13` | `1.166.13` | ✅ | |
| @tanstack/router-plugin | `1.167.33` | `1.167.35` | 🔵 patch | devDep |
| @tanstack/react-table | `^8.21.3` | `8.21.3` | ✅ | |
| @tanstack/react-virtual | `3.13.24` | `3.13.24` | ✅ | |
| @tanstack/react-store | `^0.11.0` | `0.11.0` | ✅ | |
| @tanstack/valibot-form-adapter | `^0.42.1` | `0.42.1` | ✅ | |
| tailwindcss | `^4.2.4` | `4.3.0` | 🟡 minor | v4 stable |
| @tailwindcss/postcss | `^4.2.4` | *(same)* | 🟡 minor | Match tailwindcss |
| tw-animate-css | `^1.4.0` | `1.4.0` | ✅ | |
| tailwind-merge | `^3.5.0` | `3.6.0` | 🔵 patch | |
| @base-ui/react | `^1.4.1` | `1.4.1` | ✅ | |
| class-variance-authority | `^0.7.1` | `0.7.1` | ✅ | |
| clsx | `^2.1.1` | `2.1.1` | ✅ | |
| shadcn | `4.3.1` | `4.7.0` | 🟡 minor | CLI only |
| date-fns | `^4.1.0` | `4.1.0` | ✅ | |
| react-day-picker | `^9.14.0` | `10.0.0` | 🔴 major | **Breaking API changes** |
| embla-carousel-react | `^8.6.0` | `8.6.0` | ✅ | |
| gsap | `^3.15.0` | `3.15.0` | ✅ | |
| lenis | `^1.3.23` | `1.3.23` | ✅ | |
| input-otp | `^1.4.2` | `1.4.2` | ✅ | |
| jspdf | `^4.2.0` | `4.2.1` | 🔵 patch | |
| jspdf-autotable | `^5.0.3` | `5.0.7` | 🔵 patch | |
| react-grid-layout | `^2.2.3` | `2.2.3` | ✅ | |
| valibot | `^1.3.1` | `1.4.0` | 🟡 minor | |
| @phosphor-icons/react | `^2.1.10` | `2.1.10` | ✅ | |
| @fontsource-variable/inter | `^5.2.8` | `5.2.8` | ✅ | |
| @fontsource-variable/jetbrains-mono | `^5.2.8` | `5.2.8` | ✅ | |

### DevDeps

| Package | Current | Latest | Severity | Notes |
|---------|---------|--------|----------|-------|
| typescript | `^6.0.3` | `6.0.3` | ✅ | |
| vite | `npm:@voidzero-dev/vite-plus-core@0.1.18` | `8.0.12` upstream | ⚪ fork | Using Vite+ fork; upstream 8.0.12 |
| @vitejs/plugin-react | `^6.0.1` | `6.0.1` | ✅ | |
| vite-plugin-compression2 | `^2.5.3` | `2.5.3` | ✅ | |
| @playwright/test | `^1.59.1` | `1.60.0` | 🔵 patch | |
| @axe-core/playwright | `4.11.2` | `4.11.3` | 🔵 patch | |
| @livekit/components-react | `^2.9.20` | `2.9.21` | 🔵 patch | |
| livekit-client | `2.18.4` | `2.18.9` | 🔵 patch | |
| @openfga/sdk | `0.9.5` | `0.9.6` | 🔵 patch | |
| @supabase/supabase-js | `^2.105.3` | `2.105.4` | 🔵 patch | |
| @supabase/ssr | `^0.10.2` | `0.10.3` | 🔵 patch | |
| msw | `2.13.4` | `2.14.6` | 🟡 minor | Mock Service Worker |
| happy-dom | `20.9.0` | `20.9.0` | ✅ | |
| sonner | `^2.0.7` | `2.0.7` | ✅ | |
| vaul | `^1.1.2` | `1.1.2` | ✅ | |
| cmdk | `^1.1.1` | `1.1.1` | ✅ | |
| react-resizable-panels | `4.10.0` | `4.11.0` | 🟡 minor | |
| next-themes | `^0.4.6` | `0.4.6` | ✅ | |
| recharts | `3.8.1` | `3.8.1` | ✅ | |
| rollup-plugin-visualizer | `^7.0.1` | `7.0.1` | ✅ | |
| @testing-library/react | `^16.3.2` | `16.3.2` | ✅ | |
| @testing-library/jest-dom | `^6.9.1` | `6.9.1` | ✅ | |
| @testing-library/user-event | `^14.6.1` | `14.6.1` | ✅ | |
| @types/react | `^19.2.14` | `19.2.14` | ✅ | |
| @types/react-dom | `^19.2.3` | `19.2.3` | ✅ | |
| @types/node | `^25.6.0` | `25.7.0` | 🔵 patch | |

---

## Mobile (apps/mobile-patient, apps/mobile-staff)

| Package | Current | Latest | Severity | Notes |
|---------|---------|--------|----------|-------|
| expo | `~55.0.15` | `55.0.23` | 🔵 patch | **Recommend upgrade** |
| react-native | `0.83.0` | `0.85.3` | ⚪ pinned | Expo 55 pins RN 0.83 |
| react | `19.2.5` | `19.2.6` | 🔵 patch | |
| react-dom | `19.2.5` | `19.2.6` | 🔵 patch | |
| react-native-reanimated | `4.3.0` | `4.3.1` | 🔵 patch | |
| react-native-screens | `~4.24.0` | `4.25.0` | 🔵 patch | |
| react-native-safe-area-context | `~5.7.0` | `5.7.0` | ✅ | |
| react-native-css-interop | `0.2.3` | `0.2.3` | ✅ | |
| react-native-worklets | `0.8.1` | `0.8.3` | 🔵 patch | |
| phosphor-react-native | `3.0.4` | `3.0.6` | 🔵 patch | |
| nativewind | `^4.2.3` | `4.2.3` | ✅ | |
| @tanstack/react-query | `^5.100.9` | `5.100.10` | 🔵 patch | |
| @trpc/client | `^11.16.0` | `11.17.0` | 🟡 minor | |
| zustand | `^5.0.13` | `5.0.13` | ✅ | |
| date-fns | `^4.1.0` | `4.1.0` | ✅ | |
| @supabase/supabase-js | `^2.105.3` | `2.105.4` | 🔵 patch | |
| @react-native-async-storage/async-storage | `^3.0.2` | `3.0.2` | ✅ | |
| @react-native-community/netinfo | `12.0.1` | `12.0.1` | ✅ | |
| @nozbe/watermelondb | `^0.28.0` | `0.28.0` | ✅ | |
| react-native-web | `0.21.2` | `0.21.2` | ✅ | |

### Expo Modules (check with `expo install --check` after Expo bump)
- expo-camera, expo-constants, expo-crypto, expo-device, expo-document-picker, expo-haptics, expo-linking, expo-local-authentication, expo-notifications, expo-router, expo-secure-store, expo-status-bar — all pinned to Expo 55 baseline. Upgrade Expo first, then run `expo install --fix`.

---

## Backend Go (services/backend)

| Package | Current | Latest | Severity | Notes |
|---------|---------|--------|----------|-------|
| **Go runtime** | `1.26` | `1.26.3` | 🔵 patch | Security fixes in 1.26.1–1.26.3 |
| encore.dev | `v1.52.1` | `v1.52.1` | ✅ | |
| firebase/genkit/go | `v1.6.1` | `v1.8.0` | 🟡 minor | **2 minors behind** |
| getsentry/sentry-go | `v0.45.1` | `v0.46.2` | 🟡 minor | |
| go-playground/validator/v10 | `v10.30.2` | `v10.30.2` | ✅ | |
| golang-jwt/jwt/v5 | `v5.3.1` | `v5.3.1` | ✅ | |
| google/uuid | `v1.6.0` | `v1.6.0` | ✅ | |
| gorilla/websocket | `v1.5.4-0.20250319132907-e064f32e3674` | `v1.5.3` stable | ⚪ pre-release | Using pre-release commit; consider pinning stable or newer |
| livekit/media-sdk | `v0.0.0-20260409112027-28f10249a925` | n/a | ⚪ pseudo | Pseudo-version; check for tagged release |
| livekit/protocol | `v1.45.3` | `v1.45.8` | 🔵 patch | |
| livekit/server-sdk-go/v2 | `v2.16.2` | `v2.16.3` | 🔵 patch | |
| pion/opus | pseudo-version | n/a | ⚪ pseudo | Check for tagged release |
| pion/webrtc/v4 | `v4.2.11` | `v4.2.12` | 🔵 patch | |
| prometheus/client_golang | `v1.23.2` | `v1.23.2` | ✅ | |
| redis/go-redis/v9 | `v9.18.0` | `v9.19.0` | 🟡 minor | |
| sony/gobreaker | `v1.0.0` | `v1.0.0` | ✅ | |
| stretchr/testify | `v1.11.1` | `v1.11.1` | ✅ | |
| xuri/excelize/v2 | `v2.10.1` | `v2.10.1` | ✅ | |
| golang.org/x/crypto | `v0.50.0` | `v0.51.0` | 🟡 minor | |
| golang.org/x/text | `v0.36.0` | `v0.37.0` | 🟡 minor | |

---

## Recommended Update Order

1. **Go runtime** `1.26 → 1.26.3` — security patches, zero risk
2. **Expo** `55.0.15 → 55.0.23` — patch fixes, run `expo install --fix` after
3. **React + React DOM** `19.2.5 → 19.2.6` — patch, safe
4. **TanStack patch triad** — Start, Router, Query (all patch bumps)
5. **Genkit Go** `v1.6.1 → v1.8.0` — review changelog for Go API changes
6. **LiveKit patch stack** — client, server-sdk, protocol (coordinated upgrade)
7. **tailwindcss v4** `4.2.4 → 4.3.0` — minor, check migration notes
8. **react-day-picker** `v9 → v10` — **defer until planned**; breaking changes in prop API
9. **redis, sentry, crypto, text** — Go minors, review changelogs
10. **shadcn CLI** `4.3.1 → 4.7.0` — low risk, CLI-only

---

## Commands to Apply

```bash
# Frontend patches
pnpm add react@19.2.6 react-dom@19.2.6
pnpm add @tanstack/react-start@1.167.65 @tanstack/react-router@1.169.2 @tanstack/react-query@5.100.10
pnpm add @tanstack/react-form@1.32.0
pnpm add tailwindcss@4.3.0 @tailwindcss/postcss@4.3.0
pnpm add -D @playwright/test@1.60.0 @axe-core/playwright@4.11.3 livekit-client@2.18.9 @livekit/components-react@2.9.21
pnpm add -D @openfga/sdk@0.9.6 @supabase/supabase-js@2.105.4 @supabase/ssr@0.10.3
pnpm add -D msw@2.14.6 react-resizable-panels@4.11.0 valibot@1.4.0 tailwind-merge@3.6.0
pnpm add -D jspdf@4.2.1 jspdf-autotable@5.0.7

# Mobile (both apps)
cd apps/mobile-patient && pnpm add expo@55.0.23 && pnpm add react@19.2.6 react-dom@19.2.6
pnpm add react-native-reanimated@4.3.1 react-native-screens@4.25.0 react-native-worklets@0.8.3 phosphor-react-native@3.0.6
# Then run: expo install --fix

# Backend Go
cd services/backend
go mod edit -go=1.26.3
go get encore.dev@v1.52.1
go get github.com/firebase/genkit/go@v1.8.0
go get github.com/getsentry/sentry-go@v0.46.2
go get github.com/livekit/protocol@v1.45.8
go get github.com/livekit/server-sdk-go/v2@v2.16.3
go get github.com/pion/webrtc/v4@v4.2.12
go get github.com/redis/go-redis/v9@v9.19.0
go get golang.org/x/crypto@v0.51.0
go get golang.org/x/text@v0.37.0
go mod tidy
```

---

## Notes

- **Vite+ fork** (`@voidzero-dev/vite-plus-core@0.1.18`) tracks Vite upstream 8.x. No action unless upstream Vite+ releases.
- **gorilla/websocket** using a pre-release pseudo-version from 2025-03. Consider switching to `v1.5.3` stable or monitoring for `v1.6.0`.
- **React Native 0.85.3** exists but Expo 55 requires 0.83. Wait for Expo SDK 56 for RN 0.85.
- **Go 1.27** not yet released (May 2026). Stay on 1.26.x.
- Run full test suite (`pnpm nx run-many -t lint,typecheck,test,build --all` and `encore check --tests`) after any batch update.
