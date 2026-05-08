# Progress

## Status
Complete

## Tasks
- Phase 12 Wave 1A: Patient App E2E (Maestro)
- Phase 12 Wave 1B: Staff App E2E (Maestro)

## Files Changed (Wave 1A)
- apps/mobile-patient/src/app/login.tsx — testIDs on email, password, sign-in button
- apps/mobile-patient/src/components/ui/FloatingDock.tsx — testIDs on tab buttons
- apps/mobile-patient/src/app/(tabs)/appointments.tsx — testIDs on header and appointment card
- apps/mobile-patient/src/app/(tabs)/records.tsx — testIDs on header and scroll content
- apps/mobile-patient/e2e/config.yaml — Maestro config (appId: com.khanect.patient)
- apps/mobile-patient/e2e/flows/login.yaml
- apps/mobile-patient/e2e/flows/tab-navigation.yaml
- apps/mobile-patient/e2e/flows/appointments.yaml
- apps/mobile-patient/e2e/flows/records.yaml
- apps/mobile-patient/package.json — added "e2e": "maestro test e2e/flows"

## Files Changed (Wave 1B)
- apps/mobile-staff/src/app/login.tsx — testIDs on email, password, sign-in button
- apps/mobile-staff/src/app/(tabs)/index.tsx — testID on ward items
- apps/mobile-staff/src/app/(tabs)/alerts.tsx — testID on alert items
- apps/mobile-staff/src/app/(tabs)/tasks.tsx — testIDs on filter buttons
- apps/mobile-staff/src/components/tasks/TaskCard.tsx — testID on task items
- apps/mobile-staff/e2e/config.yaml — Maestro config (appId: com.khanect.staff)
- apps/mobile-staff/e2e/flows/login.yaml
- apps/mobile-staff/e2e/flows/tab-navigation.yaml
- apps/mobile-staff/e2e/flows/tasks.yaml
- apps/mobile-staff/e2e/flows/rounds.yaml
- apps/mobile-staff/e2e/flows/alerts.yaml (P1)
- apps/mobile-staff/e2e/flows/schedule.yaml (P1)
- apps/mobile-staff/package.json — added "e2e": "maestro test e2e/flows"

## Notes
- NativeTabs.Trigger does not accept testID prop; tab navigation flow uses label-based taps.
- tsc --noEmit passes cleanly for both patient and staff apps.
