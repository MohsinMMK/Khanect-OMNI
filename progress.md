# Progress

## Status
Wave 3A Complete — Notification Center UI (Patient App)

## Tasks
- [x] Create `useNotifications` hook (load/persist via AsyncStorage, unread count, mark read, clear all)
- [x] Create `NotificationCenter` modal/drawer component (list, mark all read, clear all, empty state)
- [x] Add notification badge to profile tab in `_layout.tsx` (iOS NativeTabs.Badge + Android/web FloatingDock badge)
- [x] Integrate NotificationCenter into Profile screen via "Notifications" setting row
- [x] Verify TypeScript compilation (`tsc --noEmit`)

## Files Changed
- apps/mobile-patient/src/hooks/useNotifications.ts (new)
- apps/mobile-patient/src/components/notifications/NotificationCenter.tsx (new)
- apps/mobile-patient/src/app/(tabs)/_layout.tsx
- apps/mobile-patient/src/components/ui/FloatingDock.tsx
- apps/mobile-patient/src/app/(tabs)/profile.tsx

## Notes
- Phosphor icons only (`Bell`, `X`, `Checks`, `Trash`)
- Uses `cn()` for conditional classes
- Badge clears automatically when NotificationCenter opens (markAllRead)
- FloatingDock accepts optional `badgeCounts` map for future extensibility
