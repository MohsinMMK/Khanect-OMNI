---
phase: 35-mobile-navigation-v2
plan: 02
subsystem: navigation
tags: [expo-router, native-tabs, phosphor-react-native, mobile, patient-app, tab-bar]

# Dependency graph
requires:
  - phase: 35-01
    provides: "Shared route constants (PATIENT_ROUTES), navigation barrel export"
provides:
  - "Patient app NativeTabs shell with Phosphor icons and haptic feedback"
  - "Care route group with hub screen, messages, and AI placeholder"
  - "Badge plumbing on Care tab (useCareTabBadge hook)"
  - "SF Symbol + Phosphor dual-icon setup for cross-platform native feel"
affects: [35-03-PLAN, 35-04-PLAN, 35-05-PLAN]

# Tech tracking
tech-stack:
  added: ["phosphor-react-native@^3.0.4 (in @khanect/mobile-patient)"]
  patterns: ["NativeTabs with sf+src icon pairs for iOS SF Symbols and Phosphor fallback", "Care route group as nested Stack under tabs", "Badge count formatting with 99+ cap"]

key-files:
  created:
    - apps/mobile-patient/src/app/(tabs)/care/_layout.tsx
    - apps/mobile-patient/src/app/(tabs)/care/index.tsx
    - apps/mobile-patient/src/app/(tabs)/care/messages.tsx
    - apps/mobile-patient/src/app/(tabs)/care/ai.tsx
  modified:
    - apps/mobile-patient/package.json
    - apps/mobile-patient/src/app/(tabs)/_layout.tsx
    - pnpm-lock.yaml

key-decisions:
  - "Used sf+src icon pairs on NativeTabs.Trigger.Icon for native SF Symbols on iOS with Phosphor React element fallback on Android"
  - "Care hub links to voice-call and emergency via router.push() (app root modals) rather than moving them under care/ -- preserves modal presentation per D-13"
  - "Badge hook returns undefined placeholder; will wire to useUnreadCount from @khanect/data-layer when real-time query is available"
  - "Old (tabs)/messages.tsx deleted and migrated to care/messages.tsx with Phosphor icon swap"

patterns-established:
  - "NativeTabs icon pattern: sf={{ default: 'name', selected: 'name.fill' }} + src={{ default: <Icon />, selected: <Icon weight='fill' /> }}"
  - "Care route group: Stack navigator under tabs for multi-screen care surface"

requirements-completed: [NAV-01]

# Metrics
duration: 5min
completed: 2026-03-30
---

# Phase 35 Plan 02: Patient Navigation Restructure Summary

**NativeTabs patient shell with 5-tab layout (Home, Appointments, Records, Care, Profile), Phosphor icons, haptic feedback, and Care route group with hub/messages/AI screens**

## Performance

- **Duration:** 5 min
- **Started:** 2026-03-29T19:00:00Z
- **Completed:** 2026-03-29T19:05:00Z
- **Tasks:** 2
- **Files modified:** 7

## Accomplishments
- Patient app tab shell migrated from JS `<Tabs>` + Lucide to `NativeTabs` + Phosphor, with SF Symbol pairs for native iOS feel
- Care tab replaces Messages tab as the unified care-interaction entry point, grouping messages, AI, voice call, and emergency
- All 39 existing patient tests remain green; typecheck clean on both tasks
- Badge plumbing on Care tab ready for data source wiring

## Task Commits

Each task was committed atomically:

1. **Task 1: Replace patient tab shell with NativeTabs and Phosphor icons** - `140b3b8a2` (feat)
2. **Task 2: Create Care route group and migrate patient navigation entry points** - `cb356b308` (feat)

## Files Created/Modified
- `apps/mobile-patient/src/app/(tabs)/_layout.tsx` - NativeTabs shell with 5 tabs, Phosphor+SF Symbol icons, haptic feedback, badge support
- `apps/mobile-patient/src/app/(tabs)/care/_layout.tsx` - Stack navigator for Care tab screens
- `apps/mobile-patient/src/app/(tabs)/care/index.tsx` - Care hub with "Start Care Session" CTA and links to all care surfaces
- `apps/mobile-patient/src/app/(tabs)/care/messages.tsx` - Migrated messages screen with Phosphor Bell icon
- `apps/mobile-patient/src/app/(tabs)/care/ai.tsx` - AI assistant placeholder with voice session link
- `apps/mobile-patient/package.json` - Added phosphor-react-native dependency

## Decisions Made
- SF Symbol + Phosphor dual-icon approach: iOS gets native SF Symbols (house.fill, heart.fill, etc.), Android gets Phosphor React elements via `src` prop. Provides optimal native feel per platform.
- Voice-call and emergency stay at app root (not moved under care/) to preserve modal presentation. Care hub links to them via `router.push()`.
- Badge hook (`useCareTabBadge`) is a placeholder returning `undefined`. The real data source (`useUnreadCount` from `@khanect/data-layer`) can be wired in when the unread messages query exists.
- Deleted old `(tabs)/messages.tsx` since the messages surface now lives at `care/messages.tsx`.

## Deviations from Plan

None - plan executed exactly as written.

## Known Stubs

| File | Line | Stub | Reason |
|------|------|------|--------|
| `(tabs)/_layout.tsx` | 22-25 | `useCareTabBadge()` returns `undefined` | Badge data source (useUnreadCount) not yet available; plumbing is correct and ready to wire |
| `(tabs)/care/ai.tsx` | full file | AI screen is navigation placeholder | Plan explicitly calls for "navigation placeholder for the assistant surface" |

Both stubs are intentional per plan requirements and do not prevent the plan's navigation restructure goal from being achieved.

## Issues Encountered
None

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Patient app tab structure matches the approved 5-tab model
- Care route group is established and ready for content enhancement
- Icon migration pattern (SF Symbol + Phosphor) is proven and reusable for staff app (Plan 03)
- Staff app tab restructure is the logical next step

## Self-Check: PASSED

- All 4 created files exist on disk
- All 3 modified files exist on disk
- Old `(tabs)/messages.tsx` correctly removed
- Commit `140b3b8a2` found (Task 1)
- Commit `cb356b308` found (Task 2)
- Patient typecheck: clean
- Patient tests: 39 passing (7 files)

---
*Phase: 35-mobile-navigation-v2*
*Completed: 2026-03-30*
