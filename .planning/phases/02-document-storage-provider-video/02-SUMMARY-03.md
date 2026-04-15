---
phase: "02-document-storage-provider-video"
plan: "03"
subsystem: ui
tags: [react, livekit, video, audit]

requires:
  - phase: "02-document-storage-provider-video"
    provides: server-side upload helpers and signed URL generation

provides:
  - Enabled "Start video" quick action in the patient workspace
  - useLiveKit hook extension for video calls with patient-scoped room names
  - VideoCallDialog using LiveKitRoom + VideoConference for full tile layout
  - Audit logging for video call initiation
  - Component tests for VideoCallDialog

affects:
  - phase 04 (pilot hardening will test 5-minute video stability)
  - phase 10 (regulatory compliance will audit call logs)

tech-stack:
  added: []
  patterns:
    - "Dialog-embedded LiveKit video with auto-connect on open and cleanup on close"
    - "Audit logging on token generation for DPDP call traceability"

key-files:
  created:
    - apps/web-vite/src/components/patient/modals/VideoCallDialog.tsx
    - apps/web-vite/src/components/patient/modals/VideoCallDialog.test.tsx
  modified:
    - apps/web-vite/src/components/patient/workspace/PatientQuickActions.tsx
    - apps/web-vite/src/components/patient/workspace/PatientWorkspace.tsx
    - apps/web-vite/src/lib/livekit/useLiveKit.ts
    - apps/web-vite/src/lib/server-fns/livekit.ts

key-decisions:
  - "Used LiveKitRoom + VideoConference directly instead of PreJoin/ActiveCall/CallControls to simplify the dialog UX and leverage the built-in tile layout"
  - "Room name prefixed with consult: and includes patientId for audit correlation"

patterns-established:
  - "Video dialog: open → auto-request token → render LiveKitRoom → close → end session"
  - "Audit event on token generation links roomName and patientId for compliance"

requirements-completed:
  - VOICE-04

duration: 40min
completed: 2026-04-15
---

# Phase 02 Plan 03: Provider Video Call Integration Summary

**LiveKit video call dialog in the provider patient workspace with audit-logged token generation and embedded VideoConference layout**

## Performance

- **Duration:** ~40 min
- **Started:** 2026-04-15T09:05:00Z
- **Completed:** 2026-04-15T09:45:00Z
- **Tasks:** 6
- **Files modified:** 6

## Accomplishments

- Enabled the previously-disabled "Start video" button in `PatientQuickActions` and wired it to `PatientWorkspace`
- Extended `useLiveKit` with `startVideoCall(roomName, patientId?)` for video-specific room naming
- Created `VideoCallDialog` using `LiveKitRoom` and `VideoConference` with `video={true}`, auto-connect on open, and session cleanup on close
- Integrated `VideoCallDialog` into `PatientWorkspace` with patient name in the header
- Added DPDP audit logging in `requestLiveKitTokenServerFn` for video call starts (`action: video_call_start`)
- Added `VideoCallDialog.test.tsx` with 5 passing tests covering open/closed states, loading, video conference render, and error display

## Task Commits

All tasks committed atomically in:

- **Task 1–6:** `32a8bac9b` (feat(phase-02): document storage and provider video call integration)

## Files Created/Modified

- `apps/web-vite/src/components/patient/workspace/PatientQuickActions.tsx` — Enabled video action
- `apps/web-vite/src/components/patient/workspace/PatientWorkspace.tsx` — Wired dialog and handlers
- `apps/web-vite/src/components/patient/modals/VideoCallDialog.tsx` — LiveKit video dialog
- `apps/web-vite/src/components/patient/modals/VideoCallDialog.test.tsx` — Dialog tests
- `apps/web-vite/src/lib/livekit/useLiveKit.ts` — Added `startVideoCall`
- `apps/web-vite/src/lib/server-fns/livekit.ts` — Audit logging on token generation

## Decisions Made

- Replaced the planned `PreJoin` + `ActiveCall` + `CallControls` composition with `LiveKitRoom` + `VideoConference` to reduce custom UI surface and get built-in participant tiles and controls.
- Auto-start the call when the dialog opens to reduce friction for providers in clinical workflows.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - UX] Simplified video dialog by using VideoConference instead of custom PreJoin/ActiveCall/CallControls**
- **Found during:** Task 3 (VideoCallDialog creation)
- **Issue:** Assembling PreJoin, ActiveCall, and CallControls manually would require more state coordination and custom layout for a feature that LiveKit already provides.
- **Fix:** Used `@livekit/components-react`'s `VideoConference` inside `LiveKitRoom`, which provides participant tiles, screen sharing, and mute/leave controls out of the box.
- **Files modified:** `apps/web-vite/src/components/patient/modals/VideoCallDialog.tsx`
- **Verification:** Dialog renders and connects; `typecheck` and tests pass.
- **Committed in:** `32a8bac9b`

**2. [Rule 2 - Missing Critical] Added TypeScript interface for quick actions to resolve disabled/title prop errors**
- **Found during:** Task 1 (PatientQuickActions update)
- **Issue:** Removing the `disabled` and `title` props from the video action caused TypeScript errors because the map destructuring still expected those fields.
- **Fix:** Introduced an explicit `ActionItem` interface with optional `disabled` and `title` fields.
- **Files modified:** `apps/web-vite/src/components/patient/workspace/PatientQuickActions.tsx`
- **Verification:** `typecheck` passes.
- **Committed in:** `32a8bac9b`

---

**Total deviations:** 2 auto-fixed (1 UX improvement, 1 TS fix)
**Impact on plan:** Both deviations improved reliability and reduced UI boilerplate. No scope creep.

## Issues Encountered

- None blocking. The `VideoCallDialog.test.tsx` required mocking `LiveKitRoom` and `VideoConference` to avoid JSDOM issues with WebRTC APIs.

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

- Video call feature is integrated and auditable.
- Ready for UAT verification (check audio/video permissions, dialog open/close flow) and then pilot hardening in Phase 04.
