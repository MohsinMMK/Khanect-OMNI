# Staff Tab Bar

- Location: `apps/mobile-staff/src/app/(tabs)/_layout.tsx`
- Type: Expo Router `NativeTabs` from `expo-router/unstable-native-tabs`
- Owning feature: navigation

## Purpose

Primary navigation for the staff mobile app using the native tab bar (SDK 55+). Provides hardware-accelerated, platform-native tab switching with SF Symbols on iOS and Material Symbols on Android.

## Tab Configuration

| Tab Name | Route | Label | iOS Icon (sf) | Android Icon (md) | Description |
|----------|-------|-------|---------------|-------------------|-------------|
| Rounds | `index` | "Rounds" | `clipboard.fill` | `assignment` | Ward overview and bed status |
| Tasks | `tasks` | "Tasks" | `checkmark.square.fill` | `check_box` | Assigned tasks list |
| Schedule | `schedule` | "Schedule" | `calendar` | `calendar_today` | Today's schedule/timeline |
| Alerts | `alerts` | "Alerts" | `bell.fill` | `notifications` | Critical notifications |
| Profile | `profile` | "Profile" | `person.crop.circle.fill` | `account_circle` | Staff profile and sign out |

## Visual Design

- **Tint color**: Staff persona accent color (`mobilePersonas.staff.accent`)
- **Badge background**: Staff accent (normal) or destructive red (when urgent alerts present)
- **Haptics**: Light impact on every tab press via `expo-haptics`

## Badge Counts

| Tab | Source | Behavior |
|-----|--------|----------|
| Tasks | `useTaskBadgeCount()` | Shows pending task count; hidden at 0; capped at "99+" |
| Alerts | `useAlertBadgeCount()` | Shows active alert count; hidden at 0; capped at "99+"; badge turns emergency-red when urgent alerts exist |

## Code Reference

```tsx
<NativeTabs
  tintColor={staffPersona.accent}
  badgeBackgroundColor={hasEmergency ? mobileColorTokens.destructive : staffPersona.accent}
  screenListeners={{
    tabPress: () => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    },
  }}
>
  <NativeTabs.Trigger name="index">
    <NativeTabs.Trigger.Icon sf="clipboard.fill" md="assignment" />
    <NativeTabs.Trigger.Label>Rounds</NativeTabs.Trigger.Label>
  </NativeTabs.Trigger>

  <NativeTabs.Trigger name="tasks">
    <NativeTabs.Trigger.Icon sf="checkmark.square.fill" md="check_box" />
    <NativeTabs.Trigger.Label>Tasks</NativeTabs.Trigger.Label>
    {taskBadge != null && (
      <NativeTabs.Trigger.Badge>{taskBadge}</NativeTabs.Trigger.Badge>
    )}
  </NativeTabs.Trigger>

  <NativeTabs.Trigger name="schedule">
    <NativeTabs.Trigger.Icon sf="calendar" md="calendar_today" />
    <NativeTabs.Trigger.Label>Schedule</NativeTabs.Trigger.Label>
  </NativeTabs.Trigger>

  <NativeTabs.Trigger name="alerts">
    <NativeTabs.Trigger.Icon sf="bell.fill" md="notifications" />
    <NativeTabs.Trigger.Label>Alerts</NativeTabs.Trigger.Label>
    {alertBadge != null && (
      <NativeTabs.Trigger.Badge>{alertBadge}</NativeTabs.Trigger.Badge>
    )}
  </NativeTabs.Trigger>

  <NativeTabs.Trigger name="profile">
    <NativeTabs.Trigger.Icon sf="person.crop.circle.fill" md="account_circle" />
    <NativeTabs.Trigger.Label>Profile</NativeTabs.Trigger.Label>
  </NativeTabs.Trigger>
</NativeTabs>
```

## Platform Considerations

- `NativeTabs` uses the platform native tab bar (UITabBarController on iOS, BottomNavigationView on Android)
- Icons must use SF Symbol names on iOS and Material Symbol names on Android
- Safe area insets handled automatically by the native component
- Text labels scale with system font size settings

## Navigation State

- Tab state persists during navigation within the app
- Stack screens (patient detail, scan, etc.) push over the tab bar (tab bar hidden)
- Return to tabs via `router.back()` or hardware back button
- **Scan is NOT a tab** — it was moved to `/scan` as a stack screen accessible via FAB/header icon

## Related Docs

- [`../README.md`](../README.md) - Staff persona overview
- [`../../mobile-shared.md`](../../mobile-shared.md) - Mobile navigation patterns
