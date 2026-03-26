# Staff Tab Bar

- Location: `apps/mobile-staff/src/app/(tabs)/_layout.tsx`
- Type: Expo Router `Tabs` component
- Owning feature: navigation

## Purpose

Primary navigation for the staff mobile app. Optimized for clinical workflow with text-based labels for clarity.

## Tab Configuration

| Tab Name | Route | Label | Description |
|----------|-------|-------|-------------|
| Rounds | `index` | "Rounds" | Ward overview and bed status |
| Tasks | `tasks` | "Tasks" | Assigned tasks list |
| Schedule | `schedule` | "Schedule" | Today's schedule/timeline |
| Scan | `scan` | "Scan" | Patient wristband scanner |
| Alerts | `alerts` | "Alerts" | Critical notifications |

## Visual Design

- **Active tint**: `#2563eb` (primary-600) with semibold font
- **Inactive tint**: `#6b7280` (gray-500)
- **Background**: `#ffffff` (white)
- **Border**: 1px top border, `#e5e7eb` (gray-200)
- **Height**: 60px
- **Padding**: 8px top, 8px bottom

## Tab Bar Icon Pattern

Unlike the patient app, staff app uses text labels instead of icons:

```tsx
function TabBarIcon({ focused, label }: { focused: boolean; label: string }) {
  return (
    <Text className={`text-xs ${focused ? 'text-primary-600 font-semibold' : 'text-gray-500'}`}>
      {label}
    </Text>
  );
}
```

This provides:
- Clearer identification for clinical staff
- Larger touch targets
- Reduced cognitive load during shifts

## Code Reference

```tsx
<Tabs
  screenOptions={{
    headerShown: false,
    tabBarStyle: {
      backgroundColor: '#ffffff',
      borderTopWidth: 1,
      borderTopColor: '#e5e7eb',
      paddingTop: 8,
      paddingBottom: 8,
      height: 60,
    },
    tabBarActiveTintColor: '#2563eb',
    tabBarInactiveTintColor: '#6b7280',
  }}
>
  <Tabs.Screen name="index" options={{ title: 'Rounds', tabBarIcon: ({ focused }) => <TabBarIcon focused={focused} label="Rounds" /> }} />
  <Tabs.Screen name="tasks" options={{ title: 'Tasks', tabBarIcon: ({ focused }) => <TabBarIcon focused={focused} label="Tasks" /> }} />
  <Tabs.Screen name="schedule" options={{ title: 'Schedule', tabBarIcon: ({ focused }) => <TabBarIcon focused={focused} label="Schedule" /> }} />
  <Tabs.Screen name="scan" options={{ title: 'Scan', tabBarIcon: ({ focused }) => <TabBarIcon focused={focused} label="Scan" /> }} />
  <Tabs.Screen name="alerts" options={{ title: 'Alerts', tabBarIcon: ({ focused }) => <TabBarIcon focused={focused} label="Alerts" /> }} />
</Tabs>
```

## Platform Considerations

- Tab bar respects safe areas automatically via `SafeAreaView` context
- Text labels scale with system font size settings
- No custom Android/iOS differences

## Navigation State

- Tab state persists during navigation within the app
- Stack screens (patient detail) push over the tab bar (tab bar hidden)
- Return to tabs via `router.back()` or hardware back button

## Related Docs

- [`../README.md`](../README.md) - Staff persona overview
- [`../../mobile-shared.md`](../../mobile-shared.md) - Mobile navigation patterns
