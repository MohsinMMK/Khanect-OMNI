---
phase: 40
plan: 01
wave: 1
type: summary
status: completed
completed_date: 2026-03-30
---

# Phase 40-01 Summary: Standardize Icon Library (lucide → phosphor)

## Task
Migrate all `lucide-react-native` imports in mobile-patient to `phosphor-react-native` for consistency with mobile-staff and the Care tab screens.

## Changes Made

### 1. Tab Screens (4 files)

| File | Changes |
|------|---------|
| `apps/mobile-patient/src/app/(tabs)/index.tsx` | Calendar → CalendarBlank, migrated to phosphor |
| `apps/mobile-patient/src/app/(tabs)/appointments.tsx` | Calendar → CalendarBlank, ChevronRight → CaretRight |
| `apps/mobile-patient/src/app/(tabs)/records.tsx` | ChevronRight → CaretRight |
| `apps/mobile-patient/src/app/(tabs)/profile.tsx` | HelpCircle → Question, LogOut → SignOut, ChevronRight → CaretRight |

### 2. App Screens (3 files)

| File | Changes |
|------|---------|
| `apps/mobile-patient/src/app/emergency.tsx` | Migrated to phosphor (no name changes) |
| `apps/mobile-patient/src/app/compliance.tsx` | ChevronLeft → CaretLeft |
| `apps/mobile-patient/src/app/voice-call.tsx` | Mic → Microphone, MicOff → MicrophoneSlash, RefreshCw → ArrowsClockwise, AlertCircle → WarningCircle |

### 3. Voice Components (4 files)

| File | Changes |
|------|---------|
| `apps/mobile-patient/src/components/voice/BookingConfirmation.tsx` | Calendar → CalendarBlank |
| `apps/mobile-patient/src/components/voice/EmergencyButton.tsx` | Migrated to phosphor (no name changes) |
| `apps/mobile-patient/src/components/voice/EscalationButton.tsx` | Migrated to phosphor (no name changes) |
| `apps/mobile-patient/src/components/voice/VoiceButton.tsx` | Mic → Microphone, MicOff → MicrophoneSlash, AlertCircle → WarningCircle |

### 4. Package.json

- Removed `lucide-react-native` dependency
- `phosphor-react-native` remains as the sole icon library

## Icon Mapping Summary

| Lucide Icon | Phosphor Equivalent |
|-------------|---------------------|
| Calendar | CalendarBlank |
| ChevronRight | CaretRight |
| ChevronLeft | CaretLeft |
| HelpCircle | Question |
| LogOut | SignOut |
| Mic | Microphone |
| MicOff | MicrophoneSlash |
| RefreshCw | ArrowsClockwise |
| AlertCircle | WarningCircle |

## Verification

```bash
✓ pnpm --filter @khanect/mobile-patient run typecheck
# No remaining lucide imports in mobile-patient source
```

## Result

- **12 files migrated** from lucide-react-native to phosphor-react-native
- **30+ icon imports** updated across all files
- **lucide-react-native removed** from package.json
- Consistent icon library across both mobile apps (mobile-patient and mobile-staff)
- Reduced bundle size by removing duplicate icon library
