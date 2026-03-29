---
phase: 35-mobile-navigation-v2
plan: 03
subsystem: navigation
tags: [expo-router, native-tabs, phosphor, fab, badges, mobile, staff]

# Dependency graph
requires:
  - phase: 35-mobile-navigation-v2
    plan: 01
    provides: "Shared navigation module with route constants"
provides:
  - "Staff app NativeTabs shell with five tabs: Rounds, Tasks, Schedule, Alerts, Profile"
  - "Scan FAB component with Reanimated animation and haptic feedback"
  - "Scan header icon for non-FAB screens"
  - "Badge counts for Tasks (pending) and Alerts (active, emergency-red variant)"
  - "Non-tab scan route at app root"
affects: [35-04-PLAN, 35-05-PLAN]

# Tech tracking
tech-stack:
  added: ["phosphor-react-native 3.0.4 (staff app)", "expo-haptics (staff app)"]
  patterns: ["NativeTabs with screenListeners for haptic feedback", "Non-suspense useQuery for badge counts in tab layout", "ScanFAB with Reanimated press scale animation"]

key-files:
  created:
    - apps/mobile-staff/src/app/(tabs)/profile.tsx
    - apps/mobile-staff/src/app/scan.tsx
    - apps/mobile-staff/src/components/ScanFAB.tsx
    - apps/mobile-staff/src/components/ScanHeaderIcon.tsx
    - apps/mobile-staff/src/hooks/useBadgeCounts.ts
  modified:
    - apps/mobile-staff/package.json
    - apps/mobile-staff/src/app/(tabs)/_layout.tsx
    - apps/mobile-staff/src/app/(tabs)/index.tsx
    - apps/mobile-staff/src/app/(tabs)/tasks.tsx
    - apps/mobile-staff/src/app/(tabs)/schedule.tsx
    - apps/mobile-staff/src/app/(tabs)/alerts.tsx

key-decisions:
  - "screenListeners.tabPress used for haptic feedback instead of deprecated onTabButtonPress"
  - "Non-suspense useQuery used for badge counts in tab layout to avoid Suspense boundary issues"
  - "badgeBackgroundColor on NativeTabs toggles between accent and emergency-red based on urgent alerts"
  - "Supabase User.user_metadata used for profile display (name, role, department, hospital_name)"
  - "expo-haptics added to staff app (was missing) for FAB and tab press feedback"

patterns-established:
  - "ScanFAB: Reanimated animated pressable with FadeInDown entry and spring scale feedback"
  - "ScanHeaderIcon: header-right scan access pattern for non-primary scan screens"
  - "useBadgeCounts: non-suspense query hooks for tab layout badge rendering"

requirements-completed: [NAV-01]

# Metrics
duration: 10min
completed: 2026-03-29
---

# Phase 35 Plan 03: Staff Navigation Restructure Summary

**NativeTabs five-tab shell with Scan FAB/header pattern, Phosphor icons via SF Symbols/Material Symbols, and real-time badge counts for Tasks and Alerts**

## Performance

- **Duration:** 10 min
- **Started:** 2026-03-29T10:26:24Z
- **Completed:** 2026-03-29T10:36:00Z
- **Tasks:** 2
- **Files modified:** 12

## Accomplishments

- Replaced JS `<Tabs>` with `NativeTabs` from `expo-router/unstable-native-tabs` in staff app
- Five static tabs: Rounds, Tasks, Schedule, Alerts, Profile using SF Symbols (iOS) and Material Symbols (Android)
- Scan removed from tab bar entirely and relocated to non-tab route at `apps/mobile-staff/src/app/scan.tsx`
- ScanFAB component on Rounds and Tasks screens (56px, bottom-right, Reanimated FadeInDown entry, spring scale press feedback)
- ScanHeaderIcon component on Schedule, Alerts, and Profile screens (header-right, 44px touch target)
- Badge counts wired: Tasks shows pending count, Alerts shows active count with emergency-red when urgent alerts present
- Haptic feedback on tab press (expo-haptics Light impact) and on FAB/header icon press
- Profile tab created with staff member info from Supabase auth user_metadata
- All existing tests remain green (9 files / 49 tests)

## Task Commits

Each task was committed atomically:

1. **Task 1: Replace staff tab shell and migrate Scan** - `61d6c9aa4` (feat)
2. **Task 2: Add Scan FAB, header icons, and badge counts** - `6ad6c6805` (feat)

## Files Created/Modified

- `apps/mobile-staff/src/app/(tabs)/_layout.tsx` - NativeTabs shell with 5 tabs, badge counts, haptic feedback
- `apps/mobile-staff/src/app/(tabs)/profile.tsx` - New Profile tab with auth user info and sign out
- `apps/mobile-staff/src/app/scan.tsx` - Relocated scan screen (non-tab route)
- `apps/mobile-staff/src/components/ScanFAB.tsx` - Floating action button with Reanimated animation
- `apps/mobile-staff/src/components/ScanHeaderIcon.tsx` - Header-right scan icon component
- `apps/mobile-staff/src/hooks/useBadgeCounts.ts` - Non-suspense hooks for task/alert badge counts
- `apps/mobile-staff/src/app/(tabs)/index.tsx` - Added ScanFAB to Rounds screen
- `apps/mobile-staff/src/app/(tabs)/tasks.tsx` - Added ScanFAB to Tasks screen
- `apps/mobile-staff/src/app/(tabs)/schedule.tsx` - Added ScanHeaderIcon to header
- `apps/mobile-staff/src/app/(tabs)/alerts.tsx` - Added ScanHeaderIcon to header
- `apps/mobile-staff/package.json` - Added phosphor-react-native and expo-haptics dependencies

## Decisions Made

- Used `screenListeners.tabPress` for haptic feedback since `onTabButtonPress` does not exist on the NativeTabs API
- Badge counts use `useQuery` (non-suspense) rather than `useSuspenseQuery` to avoid suspending the entire tab layout
- `badgeBackgroundColor` on NativeTabs is set globally -- toggles between accent blue and emergency red based on whether any urgent alerts exist
- Profile screen reads from `user.user_metadata` (Supabase User type) for name, role, department, hospital_name
- `expo-haptics` added as a new dependency to the staff app (was not previously installed)

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] NativeTabs API mismatch for haptic callback**
- **Found during:** Task 1
- **Issue:** `onTabButtonPress` prop does not exist on `NativeTabsProps`. The RESEARCH.md suggested it but the actual SDK 55 API uses `screenListeners.tabPress`.
- **Fix:** Replaced `onTabButtonPress` with `screenListeners: { tabPress: () => ... }` which is a valid NativeTabs prop.
- **Files modified:** `apps/mobile-staff/src/app/(tabs)/_layout.tsx`
- **Commit:** 61d6c9aa4

**2. [Rule 2 - Missing functionality] expo-haptics not installed in staff app**
- **Found during:** Task 1
- **Issue:** `expo-haptics` was listed as needed in RESEARCH.md but not in staff app dependencies. Required for tab press and FAB haptic feedback.
- **Fix:** Installed alongside `phosphor-react-native` in the initial dependency install step.
- **Files modified:** `apps/mobile-staff/package.json`
- **Commit:** 61d6c9aa4

---

**Total deviations:** 2 auto-fixed (1 blocking, 1 missing functionality)
**Impact on plan:** Minimal -- both were straightforward fixes that didn't change scope.

## Known Stubs

None -- all components render real data from existing query hooks. Badge counts are wired to actual task/alert list queries.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Staff app navigation restructure complete
- Scan entry pattern (FAB + header icon) established and reusable
- Badge count hooks available for other consumers
- Profile tab provides sign-out and basic user info display
- Ready for Plan 04 (deep linking) and Plan 05 (screen transitions/analytics)

## Self-Check: PASSED

- All 5 created files exist on disk
- All 6 modified files verified
- Commit `61d6c9aa4` found (Task 1)
- Commit `6ad6c6805` found (Task 2)
- Staff typecheck: clean
- Staff tests: 49 passing (9 files)

---
*Phase: 35-mobile-navigation-v2*
*Completed: 2026-03-29*
