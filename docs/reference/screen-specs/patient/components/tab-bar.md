# Patient Tab Bar

- Location: `apps/mobile-patient/src/app/(tabs)/_layout.tsx`
- Type: Expo Router `NativeTabs` component (`expo-router/unstable-native-tabs`)
- Owning feature: navigation

## Purpose

Primary navigation for the patient mobile app. Provides persistent access to the 5 main sections of the app using native-style tabs with Phosphor icons and haptic feedback.

## Tab Configuration

| Tab Name | Route | Icon (default) | Icon (selected) | Description |
|----------|-------|----------------|-----------------|-------------|
| Home | `index` | `House` | `House` (fill) | Dashboard with quick actions |
| Appointments | `appointments` | `CalendarBlank` | `CalendarBlank` (fill) | Upcoming/past appointments |
| Records | `records` | `FolderOpen` | `FolderOpen` (fill) | Medical records & clinical summary |
| Care | `care` | `Heart` | `Heart` (fill) | Care hub (messages, AI, voice, emergency) |
| Profile | `profile` | `UserCircle` | `UserCircle` (fill) | Settings, billing, compliance |

## Visual Design

- **Active tint**: `patientPersona.accent` (primary brand color)
- **Inactive tint**: `mobileColorTokens.mutedForeground` (gray)
- **Label style**: 12px, font-weight 600
- Icons sourced from `phosphor-react-native` with `weight="fill"` when selected
- Light haptic feedback on tab press via `expo-haptics`

## Code Reference

```tsx
import { NativeTabs } from 'expo-router/unstable-native-tabs';
import { House, CalendarBlank, FolderOpen, Heart, UserCircle } from 'phosphor-react-native';

<NativeTabs
  tintColor={patientPersona.accent}
  iconColor={{
    default: mobileColorTokens.mutedForeground,
    selected: patientPersona.accent,
  }}
  labelStyle={{ default: { fontSize: 12, fontWeight: '600', ... }, selected: { ... } }}
  screenListeners={{ tabPress: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light) }}
>
  <NativeTabs.Trigger name={PATIENT_ROUTES.HOME}>...</NativeTabs.Trigger>
  <NativeTabs.Trigger name={PATIENT_ROUTES.APPOINTMENTS}>...</NativeTabs.Trigger>
  <NativeTabs.Trigger name={PATIENT_ROUTES.RECORDS}>...</NativeTabs.Trigger>
  <NativeTabs.Trigger name={PATIENT_ROUTES.CARE}>...</NativeTabs.Trigger>
  <NativeTabs.Trigger name={PATIENT_ROUTES.PROFILE}>...</NativeTabs.Trigger>
</NativeTabs>
```

## Platform Considerations

- `NativeTabs` provides native iOS tab bar appearance and behavior
- Tab bar respects safe areas automatically via `SafeAreaView` context
- Haptics gracefully degrade on simulator (swallowed silently)
- No custom Android/iOS differences beyond `NativeTabs` defaults

## Navigation State

- Tab state persists during navigation within the app
- Stack screens (booking, billing, etc.) push over the tab bar (tab bar hidden)
- Return to tabs via `router.back()` or hardware back button
- Care tab contains its own stack (messages, AI) while keeping the tab bar visible

## Related Docs

- [`../README.md`](../README.md) - Patient persona overview
- [`../../mobile-shared.md`](../../mobile-shared.md) - Mobile navigation patterns
