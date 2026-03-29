---
phase: 35-mobile-navigation-v2
plan: 04
subsystem: mobile
tags: [expo, deep-linking, push-notifications, expo-router, expo-notifications, valibot]

requires:
  - phase: 35-01
    provides: "Shared navigation module with parseDeepLink(), route constants, Valibot validation"
  - phase: 35-02
    provides: "Patient app tab restructure with NativeTabs"
  - phase: 35-03
    provides: "Staff app tab restructure with NativeTabs"
provides:
  - "khanect:// URL scheme configured in both mobile apps"
  - "Deep link handling wired in both root layouts (cold + warm start)"
  - "Push notification tap-to-navigate using data.link convention (D-10)"
  - "Staff push module with token registration and notification extraction"
affects: [35-05-screen-transitions, mobile-patient, mobile-staff]

tech-stack:
  added: [expo-notifications (staff app)]
  patterns: [dynamic-import notification listeners, data.link push payload contract]

key-files:
  created:
    - apps/mobile-staff/src/lib/push.ts
  modified:
    - apps/mobile-patient/app.json
    - apps/mobile-staff/app.json
    - apps/mobile-patient/src/app/_layout.tsx
    - apps/mobile-staff/src/app/_layout.tsx
    - apps/mobile-patient/src/lib/push.ts
    - apps/mobile-staff/package.json

key-decisions:
  - "Dynamic import for expo-notifications listeners to avoid crashing web bundles"
  - "Push token registration added to staff root layout (was missing, mirrors patient pattern)"
  - "extractDeepLinkFromNotification helper added to both push modules for data.link extraction"

patterns-established:
  - "Deep link handler pattern: useCallback + Linking.getInitialURL + addEventListener"
  - "Notification tap pattern: dynamic import Notifications + addNotificationResponseReceivedListener + getLastNotificationResponseAsync"
  - "Push payload contract: data.link contains khanect:// URL passed through shared parseDeepLink()"

requirements-completed: [NAV-01]

duration: 8min
completed: 2026-03-29
---

# Phase 35-04: Deep Linking and Notification Navigation Summary

**khanect:// URL scheme with deep link handling and push notification tap-to-navigate wired in both patient and staff Expo apps**

## Performance

- **Duration:** 8 min
- **Started:** 2026-03-29T19:14:44Z
- **Completed:** 2026-03-29T19:23:00Z
- **Tasks:** 2
- **Files modified:** 7

## Accomplishments

- Both app manifests declare `scheme: "khanect"` enabling system URL handling
- Root layouts in both apps handle cold-start and warm-start deep links via Linking API
- Push notification taps extract `data.link` and navigate through shared `parseDeepLink()` resolver
- Staff app gained push token registration and `expo-notifications` dependency
- All deep link validation goes through the shared Valibot-based parser (no duplication)

## Task Commits

Each task was committed atomically:

1. **Task 1: Configure khanect:// URL handling in both Expo apps** - `720ad84c3` (feat)
2. **Task 2: Add shared push-notification tap handling for patient and staff** - `eb04d236a` (feat)

## Files Created/Modified

- `apps/mobile-patient/app.json` - Added `scheme: "khanect"`
- `apps/mobile-staff/app.json` - Added `scheme: "khanect"`
- `apps/mobile-patient/src/app/_layout.tsx` - Deep link handling + notification response listener
- `apps/mobile-staff/src/app/_layout.tsx` - Deep link handling + notification response listener + push registration
- `apps/mobile-patient/src/lib/push.ts` - Added `extractDeepLinkFromNotification` helper
- `apps/mobile-staff/src/lib/push.ts` - New staff push module with full registration and notification extraction
- `apps/mobile-staff/package.json` - Added `expo-notifications` dependency

## Decisions Made

- Used dynamic imports for `expo-notifications` in root layouts to avoid crashing the Metro web bundle (same pattern as patient app's LiveKit init)
- Added push token registration to staff root layout since it was missing -- staff app needs push tokens for notification delivery
- `extractDeepLinkFromNotification` is an app-specific helper (not shared) because it depends on expo-notifications types which are app-level dependencies
- Cold-start notification handling uses `getLastNotificationResponseAsync` in addition to the live listener to catch taps that happened while the app was killed

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing Critical] Added push token registration to staff root layout**
- **Found during:** Task 2
- **Issue:** Staff app had no push token registration (patient had it). Without this, push notifications cannot be delivered to staff devices.
- **Fix:** Added push token registration effect to staff root layout, mirroring patient's existing pattern.
- **Files modified:** `apps/mobile-staff/src/app/_layout.tsx`
- **Verification:** Typecheck passes
- **Committed in:** `eb04d236a` (Task 2 commit)

---

**Total deviations:** 1 auto-fixed (1 missing critical)
**Impact on plan:** Essential for push notification delivery to staff. No scope creep.

## Issues Encountered

None

## User Setup Required

None - no external service configuration required.

## Known Stubs

None - all functionality is wired to real shared parsers and notification APIs.

## Next Phase Readiness

- Deep linking and push navigation complete for both apps
- Ready for Plan 35-05 (screen transitions and motion)
- Physical device testing still needed for actual push notification delivery (Expo Go limitation)

---
*Phase: 35-mobile-navigation-v2*
*Completed: 2026-03-29*
