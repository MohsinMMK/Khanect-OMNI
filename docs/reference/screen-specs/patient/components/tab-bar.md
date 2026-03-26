# Patient Tab Bar

- Location: `apps/mobile-patient/src/app/(tabs)/_layout.tsx`
- Type: Expo Router `Tabs` component
- Owning feature: navigation

## Purpose

Primary navigation for the patient mobile app. Provides persistent access to the 5 main sections of the app.

## Tab Configuration

| Tab Name | Route | Icon | Description |
|----------|-------|------|-------------|
| Home | `index` | `Home` (lucide-react-native) | Dashboard with quick actions |
| Appointments | `appointments` | `Calendar` | Upcoming/past appointments |
| Records | `records` | `FileText` | Medical records & clinical summary |
| Messages | `messages` | `MessageCircle` | Notifications & alerts |
| Profile | `profile` | `User` | Settings, billing, compliance |

## Visual Design

- **Active tint**: `#2563eb` (primary-600)
- **Inactive tint**: `#6b7280` (gray-500)
- **Background**: `#ffffff` (white)
- **Border**: 1px top border, `#e5e7eb` (gray-200)
- **Height**: 60px
- **Padding**: 8px top, 8px bottom
- **Label style**: 12px, font-weight 500

## Code Reference

```tsx
<Tabs screenOptions={{
  headerShown: false,
  tabBarActiveTintColor: '#2563eb',
  tabBarInactiveTintColor: '#6b7280',
  tabBarStyle: { 
    backgroundColor: '#ffffff', 
    borderTopWidth: 1, 
    borderTopColor: '#e5e7eb', 
    paddingTop: 8, 
    paddingBottom: 8, 
    height: 60 
  },
  tabBarLabelStyle: { fontSize: 12, fontWeight: '500' },
}}>
  <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: ({ color, size }) => <Home color={color} size={size} /> }} />
  <Tabs.Screen name="appointments" options={{ title: 'Appointments', tabBarIcon: ({ color, size }) => <Calendar color={color} size={size} /> }} />
  <Tabs.Screen name="records" options={{ title: 'Records', tabBarIcon: ({ color, size }) => <FileText color={color} size={size} /> }} />
  <Tabs.Screen name="messages" options={{ title: 'Messages', tabBarIcon: ({ color, size }) => <MessageCircle color={color} size={size} /> }} />
  <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: ({ color, size }) => <User color={color} size={size} /> }} />
</Tabs>
```

## Platform Considerations

- Tab bar respects safe areas automatically via `SafeAreaView` context
- Icons scale with `size` prop provided by Expo Router
- No custom Android/iOS differences

## Navigation State

- Tab state persists during navigation within the app
- Stack screens (booking, billing, etc.) push over the tab bar (tab bar hidden)
- Return to tabs via `router.back()` or hardware back button

## Related Docs

- [`../README.md`](../README.md) - Patient persona overview
- [`../../mobile-shared.md`](../../mobile-shared.md) - Mobile navigation patterns
