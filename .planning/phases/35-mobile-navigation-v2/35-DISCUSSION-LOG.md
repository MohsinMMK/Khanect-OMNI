# Phase 35: Mobile Navigation v2 - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md -- this log preserves the alternatives considered.

**Date:** 2026-03-29
**Phase:** 35-mobile-navigation-v2
**Areas discussed:** Shared nav utilities, Tab structure, Deep linking & params, Screen transitions

---

## Shared Nav Utilities

| Option | Description | Selected |
|--------|-------------|----------|
| Shared package | Create navigation utilities in @khanect/shared -- auth guards, route constants, type-safe link helpers, common layouts | ✓ |
| Shared patterns only | Keep navigation code in each app but standardize patterns | |
| You decide | Claude picks based on codebase patterns | |

**User's choice:** Shared package
**Notes:** All navigation utilities go into existing @khanect/shared package

---

| Option | Description | Selected |
|--------|-------------|----------|
| @khanect/shared | Add to existing shared package | ✓ |
| New @khanect/nav | Dedicated navigation package | |
| Inside @khanect/data-layer | Colocate with data hooks | |

**User's choice:** @khanect/shared

---

| Option | Description | Selected |
|--------|-------------|----------|
| Unified guard | One shared createAuthGuard() for both apps | |
| Shared utility, app wiring | Shared resolveAuthRedirect() with per-app wiring | |
| Keep separate | Auth guards stay app-specific | ✓ |

**User's choice:** Keep separate
**Notes:** Patient and staff auth flows differ enough (patient has signup) to justify independent guards

---

| Option | Description | Selected |
|--------|-------------|----------|
| Type-safe route constants | Shared route path constants and TypeScript types | ✓ |
| Navigation helpers | useTypedRouter(), useRequireAuth(), useDeepLink() | ✓ |
| Common layout components | Screen wrappers, safe area, headers, loading/error | ✓ |
| Route analytics | Screen tracking, navigation timing, route change logging | ✓ |

**User's choice:** All four utilities selected (multiSelect)

---

| Option | Description | Selected |
|--------|-------------|----------|
| Unified tab bar | Shared configurable TabBar component | ✓ |
| Screen wrappers only | Shared SafeScreen, ErrorBoundary, LoadingScreen only | |
| Both | Tab bar AND screen wrappers | |

**User's choice:** Unified tab bar

---

| Option | Description | Selected |
|--------|-------------|----------|
| Screen views + timing | Track screen views and navigation duration | |
| Full navigation events | Screen views, timing, gesture events, navigation errors | ✓ |
| You decide | Claude picks appropriate level | |

**User's choice:** Full navigation events

---

## Tab Structure

| Option | Description | Selected |
|--------|-------------|----------|
| Keep 5 tabs each | Current layout, just unify styling | |
| Restructure patient tabs | Rethink patient tab grouping | |
| Restructure staff tabs | Rethink staff tab grouping | |
| Restructure both | Rethink layouts for both apps | ✓ |

**User's choice:** Restructure both

---

### Patient Tabs

| Option | Description | Selected |
|--------|-------------|----------|
| Home, Health, Appts, Messages, Profile | Consolidate Records into broader Health tab | |
| Home, Appts, Records, Care, Profile | Replace Messages with Care tab (messages + voice + AI + emergency) | ✓ |
| Keep current 5 | Unchanged, just unify styling | |

**User's choice:** Home, Appointments, Records, Care, Profile

---

### Staff Tabs

| Option | Description | Selected |
|--------|-------------|----------|
| Rounds, Tasks, Patients, Schedule, More | Replace Scan+Alerts with Patients and More overflow | |
| Rounds, Tasks, Schedule, Alerts, Profile | Drop Scan from tabs, make it FAB/header icon | ✓ |
| Keep current 5 | Unchanged | |

**User's choice:** Rounds, Tasks, Schedule, Alerts, Profile. Scan becomes FAB + header icon.

---

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, real-time badges | Badge counts on relevant tabs, updated via query/realtime | ✓ |
| Dot indicators only | Simple red dot, no count | |
| No badges | Clean tab bar | |

**User's choice:** Yes, real-time badges

---

| Option | Description | Selected |
|--------|-------------|----------|
| Floating action button | Persistent FAB in bottom-right | |
| Header bar icon | Scan icon in navigation header | |
| Both contexts | FAB on key screens + header icon everywhere else | ✓ |

**User's choice:** Both contexts (FAB on Rounds/Tasks, header icon elsewhere)

---

| Option | Description | Selected |
|--------|-------------|----------|
| Phosphor everywhere | Switch to phosphor-react-native matching web | ✓ |
| Keep Lucide on mobile | Stay on lucide-react-native | |
| You decide | Claude picks | |

**User's choice:** Phosphor everywhere

---

## Deep Linking & Params

| Option | Description | Selected |
|--------|-------------|----------|
| Unified scheme | Single khanect:// with path-based routing | ✓ |
| Separate schemes | khanect-patient:// and khanect-staff:// | |
| Universal links only | HTTPS universal links only | |

**User's choice:** Unified khanect:// scheme with shared parseDeepLink() resolver

---

| Option | Description | Selected |
|--------|-------------|----------|
| Deep link in payload | Push payload includes khanect:// link, shared handler | ✓ |
| Type + ID routing | Push payload has type and entity ID, per-app mapping | |

**User's choice:** Deep link in payload with shared onNotificationTap() handler

---

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, Valibot params | Validate with Valibot schemas matching web-vite pattern | ✓ |
| TypeScript only | TS generics for useLocalSearchParams, no runtime validation | |
| You decide | Claude picks | |

**User's choice:** Valibot params (matching web-vite parseParams pattern)

---

## Screen Transitions

| Option | Description | Selected |
|--------|-------------|----------|
| Platform native | iOS slide/Android material -- follows platform conventions | ✓ |
| Unified cross-platform | Same animation on both platforms | |
| Custom spring-based | Custom spring animations with reanimated | |

**User's choice:** Platform native

---

| Option | Description | Selected |
|--------|-------------|----------|
| Modals for creation/actions | Booking, voice, scan, forms = modal. Detail views = push | ✓ |
| Modals only for overlays | Only alerts/confirmations as modals | |
| You decide | Claude determines | |

**User's choice:** Modals for creation/actions (booking, voice, scan, quick forms, emergency)

---

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, with exceptions | Swipe-back global, disabled on voice/booking/form submission | ✓ |
| Yes, everywhere | No exceptions | |
| Stack only, not modals | Modals require explicit close | |

**User's choice:** Yes, with exceptions (disabled on voice calls, booking confirmation, form submission)

---

## Claude's Discretion

- TabBar component implementation details (animation, haptic API)
- Expo Router modal group configuration
- Route analytics event schema and batching
- FAB component positioning and animation

## Deferred Ideas

None -- all discussion stayed within phase scope
