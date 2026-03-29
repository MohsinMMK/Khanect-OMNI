---
phase: 35-mobile-navigation-v2
verified: 2026-03-29T04:05:00Z
status: passed
score: 12/12 must-haves verified
gaps: []
human_verification:
  - test: "Patient app renders 5 tabs (Home, Appointments, Records, Care, Profile) with correct icons"
    expected: "NativeTabs bar with Phosphor icons on Android, SF Symbols on iOS; tapping each tab navigates to the correct screen"
    why_human: "Visual rendering and native tab bar behavior cannot be verified programmatically"
  - test: "Staff app renders 5 tabs (Rounds, Tasks, Schedule, Alerts, Profile) with Scan FAB on Rounds/Tasks and header icon elsewhere"
    expected: "ScanFAB appears bottom-right on Rounds and Tasks; ScanHeaderIcon in header-right on Schedule, Alerts, Profile"
    why_human: "FAB positioning, animation (FadeInDown), and header icon placement require visual device verification"
  - test: "Deep link khanect://patient/appointments/abc-123 opens appointment detail when app is cold-started"
    expected: "App launches and navigates to the appointment detail screen for ID abc-123"
    why_human: "Cold-start deep linking requires actual device with URL scheme handler"
  - test: "Push notification tap navigates to the target screen"
    expected: "Tapping a push notification with data.link='khanect://staff/tasks' opens the Tasks tab"
    why_human: "Push notifications require physical device (Expo Go unsupported for push)"
  - test: "Modal transitions slide from bottom on voice-call, booking, emergency, scan screens"
    expected: "iOS slide-from-bottom and Android material axis modal animations"
    why_human: "Animation behavior and gesture handling require device testing"
  - test: "Haptic feedback fires on tab press and FAB press"
    expected: "Light haptic impact on each interaction"
    why_human: "Haptic feedback requires physical device"
  - test: "Badge counts appear on Care tab (patient) and Tasks/Alerts tabs (staff)"
    expected: "Numeric badges when counts > 0; Alerts badge turns red when hasEmergency is true"
    why_human: "Requires real data or mocked query state to visually verify badge rendering"
---

# Phase 35: Mobile Navigation v2 Verification Report

**Phase Goal:** Unify mobile navigation patterns across patient and staff Expo apps. Establish shared navigation utilities in `@khanect/shared`, restructure tab layouts, implement unified deep linking, and standardize screen transitions.
**Verified:** 2026-03-29T04:05:00Z
**Status:** PASSED
**Re-verification:** No -- initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Shared navigation primitives live in @khanect/shared importable by both apps without app-specific auth | VERIFIED | `packages/shared/src/navigation/` has routes.ts, deep-link.ts, hooks.ts, analytics.ts, index.ts. Package.json exports `./navigation`. No auth imports in any shared navigation file. Both apps import via `@khanect/shared/navigation`. |
| 2 | Deep links use khanect:// scheme with typed parsing and Valibot validation | VERIFIED | `deep-link.ts` imports Valibot, defines `AppIdentifierSchema`, `DeepLinkPayloadSchema`, and `parseDeepLink()` returning discriminated `{ success, data/error }` result. |
| 3 | Route constants establish one source of truth for patient and staff paths | VERIFIED | `routes.ts` exports `PATIENT_ROUTES` (7 routes) and `STAFF_ROUTES` (7 routes) as const objects. Patient tab layout imports `PATIENT_ROUTES` for tab names. |
| 4 | Navigation analytics can record events without coupling to UI layout | VERIFIED | `analytics.ts` defines `NavigationAnalytics` interface with `trackScreenView`, `trackTiming`, `trackGesture`, `trackError`. Factory `createNavigationAnalytics()` takes a sender function. No UI imports. Patient bridge at `apps/mobile-patient/src/lib/analytics/navigation.ts`. |
| 5 | Patient tabs: Home, Appointments, Records, Care, Profile (NativeTabs + Phosphor) | VERIFIED | `apps/mobile-patient/src/app/(tabs)/_layout.tsx` uses `NativeTabs` from `expo-router/unstable-native-tabs` with 5 triggers: HOME, APPOINTMENTS, RECORDS, CARE, PROFILE. Phosphor icons: House, CalendarBlank, FolderOpen, Heart, UserCircle. |
| 6 | Care tab is the unified care-interaction entry point | VERIFIED | `apps/mobile-patient/src/app/(tabs)/care/index.tsx` renders a Care hub with links to Messages, AI, Voice Call, and Emergency. Stack layout at `care/_layout.tsx`. |
| 7 | Staff tabs: Rounds, Tasks, Schedule, Alerts, Profile (NativeTabs + Phosphor) | VERIFIED | `apps/mobile-staff/src/app/(tabs)/_layout.tsx` uses `NativeTabs` with 5 triggers: index (Rounds), tasks, schedule, alerts, profile. SF Symbol + Material Symbol icon pairs. |
| 8 | Scan no longer occupies a tab slot -- FAB on Rounds/Tasks, header icon elsewhere | VERIFIED | No scan tab in staff `_layout.tsx`. `ScanFAB` imported in `index.tsx` (Rounds) and `tasks.tsx`. `ScanHeaderIcon` imported in `schedule.tsx`, `alerts.tsx`, `profile.tsx`. Non-tab scan route at `apps/mobile-staff/src/app/scan.tsx`. |
| 9 | Both apps recognize khanect:// scheme for system deep links | VERIFIED | `apps/mobile-patient/app.json` has `scheme: "khanect"`. `apps/mobile-staff/app.json` has `scheme: "khanect"`. |
| 10 | Push notification taps hand off to shared deep-link parser | VERIFIED | Both root `_layout.tsx` files dynamically import `expo-notifications`, use `addNotificationResponseReceivedListener` and `getLastNotificationResponseAsync`, extract `data.link` via `extractDeepLinkFromNotification()`, and pass URL to `handleDeepLink()` which calls shared `parseDeepLink()`. |
| 11 | Modal vs stack behavior follows phase decisions | VERIFIED | Patient root layout: voice-call (modal, gesture off), booking (modal, gesture off), emergency (modal). Staff root layout: scan (modal). Detail screens use default stack push. Auth screens have gesture disabled. |
| 12 | Gesture disabling only on voice-call, booking confirmation, in-flight form submission | VERIFIED | `gestureEnabled: false` set only on voice-call, booking, and auth screens (login/signup). Emergency allows gesture dismiss. All other screens default to gesture enabled. |

**Score:** 12/12 truths verified

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `packages/shared/src/navigation/routes.ts` | PATIENT_ROUTES, STAFF_ROUTES | VERIFIED | 7 patient + 7 staff routes, path builders, validators |
| `packages/shared/src/navigation/deep-link.ts` | parseDeepLink | VERIFIED | 187 lines, Valibot schemas, discriminated result type |
| `packages/shared/src/navigation/hooks.ts` | useTypedRouter / createTypedRouter | VERIFIED | TypedRouter interface + createTypedRouter factory |
| `packages/shared/src/navigation/analytics.ts` | navigation analytics contract | VERIFIED | NavigationAnalytics interface + createNavigationAnalytics factory with silent-failure guarantee |
| `packages/shared/src/navigation/index.ts` | barrel exports | VERIFIED | Re-exports all route, deep-link, hook, and analytics symbols |
| `apps/mobile-patient/src/app/(tabs)/_layout.tsx` | NativeTabs patient shell | VERIFIED | 5-tab NativeTabs with Phosphor icons, haptic feedback, badge support |
| `apps/mobile-patient/src/app/(tabs)/care/index.tsx` | Care hub | VERIFIED | Full care hub screen with links to Messages, AI, Voice, Emergency |
| `apps/mobile-patient/src/app/(tabs)/care/_layout.tsx` | Care stack layout | VERIFIED | Stack navigator for care sub-screens |
| `apps/mobile-patient/src/app/(tabs)/care/messages.tsx` | Messages in care stack | VERIFIED | Migrated messages screen with Phosphor Bell, pull-to-refresh |
| `apps/mobile-patient/src/app/(tabs)/care/ai.tsx` | AI placeholder | VERIFIED | Navigation placeholder with voice session CTA (intentional per plan) |
| `apps/mobile-staff/src/app/(tabs)/_layout.tsx` | NativeTabs staff shell | VERIFIED | 5-tab NativeTabs with SF/MD icons, badge counts, haptic feedback |
| `apps/mobile-staff/src/app/scan.tsx` | Non-tab scan route | VERIFIED | Full camera scan screen with barcode scanning and result display |
| `apps/mobile-staff/src/components/ScanFAB.tsx` | Floating action button | VERIFIED | 56px FAB with Reanimated animation, Phosphor QrCode icon |
| `apps/mobile-staff/src/components/ScanHeaderIcon.tsx` | Header scan icon | VERIFIED | 44px touch target, Phosphor QrCode, haptic feedback |
| `apps/mobile-staff/src/hooks/useBadgeCounts.ts` | Badge count hooks | VERIFIED | useTaskBadgeCount + useAlertBadgeCount with non-suspense useQuery |
| `apps/mobile-staff/src/lib/push.ts` | Staff push module | VERIFIED | Token registration, extractDeepLinkFromNotification helper |
| `apps/mobile-patient/src/lib/analytics/navigation.ts` | Patient analytics bridge | VERIFIED | Uses createNavigationAnalytics factory with fetch-based sender |
| `packages/shared/src/navigation/__tests__/routes.test.ts` | Route tests | VERIFIED | 17+ test cases |
| `packages/shared/src/navigation/__tests__/deep-link.test.ts` | Deep link tests | VERIFIED | 21+ test cases |
| `apps/mobile-patient/src/lib/analytics/__tests__/navigation.test.ts` | Analytics tests | VERIFIED | 13 test cases |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| Patient _layout.tsx | @khanect/shared/navigation | import parseDeepLink, getPatientRoute | WIRED | Used in handleDeepLink callback |
| Patient tabs _layout.tsx | @khanect/shared/navigation | import PATIENT_ROUTES | WIRED | Used for all 5 NativeTabs.Trigger name props |
| Staff _layout.tsx | @khanect/shared/navigation | import parseDeepLink, getStaffRoute | WIRED | Used in handleDeepLink callback |
| Patient _layout.tsx | expo-notifications | dynamic import | WIRED | Notification tap listener + cold start check |
| Staff _layout.tsx | expo-notifications | dynamic import | WIRED | Notification tap listener + cold start check |
| Patient _layout.tsx | Linking API | getInitialURL + addEventListener | WIRED | Cold and warm start deep link handling |
| Staff _layout.tsx | Linking API | getInitialURL + addEventListener | WIRED | Cold and warm start deep link handling |
| Staff Rounds/Tasks | ScanFAB | import + JSX render | WIRED | Renders FAB in index.tsx and tasks.tsx |
| Staff Schedule/Alerts/Profile | ScanHeaderIcon | import + JSX render | WIRED | Renders header icon in 3 screens |
| Staff tabs _layout.tsx | useBadgeCounts | import + hook call | WIRED | Badge counts rendered on Tasks and Alerts tabs |
| Patient analytics bridge | createNavigationAnalytics | import from shared | WIRED | Factory called with 'patient' app identifier |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Shared typecheck | `pnpm --filter @khanect/shared run typecheck` | Clean (0 errors) | PASS |
| Patient typecheck | `pnpm --filter @khanect/mobile-patient run typecheck` | Clean (0 errors) | PASS |
| Staff typecheck | `pnpm --filter @khanect/mobile-staff run typecheck` | Clean (0 errors) | PASS |
| Patient tests | `pnpm --filter @khanect/mobile-patient run test:run` | 7 files, 39 tests, all pass | PASS |
| Staff tests | `pnpm --filter @khanect/mobile-staff run test:run` | 9 files, 49 tests, all pass | PASS |

### Decision Compliance Matrix

| Decision | Description | Status | Evidence |
|----------|-------------|--------|----------|
| D-01 | Navigation utilities in @khanect/shared | COMPLIANT | `packages/shared/src/navigation/` with 5 source files |
| D-02 | Auth guard logic stays app-specific | COMPLIANT | No auth imports in shared navigation; each app has its own auth store/guard |
| D-03 | Shared utilities: routes, hooks, layout, analytics | COMPLIANT | routes.ts, hooks.ts, analytics.ts all implemented |
| D-04 | Patient tabs: Home, Appointments, Records, Care, Profile | COMPLIANT | Exact 5-tab configuration in patient _layout.tsx |
| D-05 | Staff tabs: Rounds, Tasks, Schedule, Alerts, Profile; Scan becomes FAB | COMPLIANT | 5 tabs in staff _layout.tsx; ScanFAB on Rounds+Tasks; ScanHeaderIcon on others |
| D-06 | Configurable TabBar in shared | PARTIAL | Apps use NativeTabs directly (SDK 55 native component) rather than a shared wrapper. Route constants are shared but TabBar config is app-specific. This is a reasonable deviation since NativeTabs is a platform-native component. |
| D-07 | Real-time badge counts | COMPLIANT | useBadgeCounts.ts uses TanStack Query; patient badge placeholder ready for wiring |
| D-08 | Phosphor icon migration | COMPLIANT | Patient uses phosphor-react-native; Staff uses SF/Material Symbols (native) with Phosphor for FAB/header |
| D-09 | khanect:// deep link scheme | COMPLIANT | Both app.json files set scheme; parseDeepLink handles path-based routing |
| D-10 | Push notification data.link contract | COMPLIANT | extractDeepLinkFromNotification in both push modules; root layouts wire notification listeners |
| D-11 | Route param validation with Valibot | COMPLIANT | deep-link.ts uses Valibot v.safeParse for payload validation |
| D-12 | Platform-native transitions | COMPLIANT | Stack navigator with presentation:'modal' for modals; default stack push for detail views |
| D-13 | Modal vs stack classification | COMPLIANT | voice-call, booking, emergency, scan = modal; patient detail, billing, compliance = stack push |
| D-14 | Gesture disable on dangerous screens | COMPLIANT | gestureEnabled:false on voice-call, booking, auth; enabled on emergency and all others |
| D-15 | Navigation event analytics | COMPLIANT | NavigationAnalytics interface covers screen_view, navigation_timing, gesture, navigation_error |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|------------|-------------|--------|----------|
| NAV-01 | 35-01 through 35-05 | Mobile navigation v2 | SATISFIED | All 12 truths verified, all artifacts exist, all tests pass |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| patient (tabs)/_layout.tsx | 22 | useCareTabBadge returns undefined (placeholder) | Info | Intentional -- badge data source not yet available; plumbing is correct |
| patient care/ai.tsx | full | Navigation placeholder screen | Info | Intentional per plan -- AI agent surface not yet built; screen is navigable with CTA |

No blocker or warning anti-patterns found.

### Known Intentional Stubs

1. **useCareTabBadge()** in patient `_layout.tsx` returns `undefined`. The badge rendering pipeline (formatBadge, NativeTabs.Trigger.Badge) is fully wired and will display counts once `useUnreadCount` from `@khanect/data-layer` is available. Not a blocker.

2. **care/ai.tsx** is a navigation placeholder with a voice session CTA. This is explicitly scoped as a placeholder per plan requirements. The AI assistant content depends on a future phase.

### Human Verification Required

Seven items require physical device or visual testing. See YAML frontmatter for details. Key items:

1. **Tab bar rendering** -- NativeTabs with Phosphor/SF Symbol icons on both platforms
2. **FAB positioning and animation** -- ScanFAB bottom-right with FadeInDown entry
3. **Deep link cold-start handling** -- khanect:// URL scheme launches correct screen
4. **Push notification tap navigation** -- Requires physical device
5. **Modal transition animations** -- slide-from-bottom behavior
6. **Haptic feedback** -- Requires physical device
7. **Badge count rendering** -- Requires data or mocked query state

### Gaps Summary

No gaps found. All 12 observable truths are verified. All artifacts exist, are substantive, and are wired. All three projects typecheck clean. All 88 mobile tests pass (39 patient + 49 staff). Decision compliance is strong across all 15 decisions (D-06 has a minor deviation where apps use NativeTabs directly instead of a shared TabBar wrapper, which is a reasonable architectural choice given SDK 55's native tab component).

The phase delivers a complete navigation skeleton for both mobile apps with shared primitives, type-safe deep linking, push notification navigation, and proper modal/stack transition classification. Seven items require human verification on physical devices before mobile apps can ship.

---

_Verified: 2026-03-29T04:05:00Z_
_Verifier: Claude (gsd-verifier)_
