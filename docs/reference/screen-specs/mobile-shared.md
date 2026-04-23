# Mobile Shared Patterns

Common patterns and conventions used across both mobile apps (mobile-patient and mobile-staff).

## Navigation Architecture

### Tab Navigation

Both apps use Expo Router's `Tabs` layout for primary navigation:

```
app/
├── (tabs)/
│   ├── _layout.tsx    # Tab bar configuration
│   ├── index.tsx      # Default tab screen
│   └── ...            # Other tab screens
├── _layout.tsx        # Root layout (auth, providers)
└── other-screens.tsx  # Stack/modal screens
```

### Stack Navigation

Non-tab screens are defined at the root level:
- `/booking`, `/billing`, `/compliance` (patient)
- `/patient/[id]` (staff)
- `/login`, `/signup` (both apps, separate implementations)

### Navigation Type Summary

| Type | Tab Bar | Use Case |
|------|---------|----------|
| `tabs` | Visible | Main app sections |
| `stack` | Hidden | Detail views, forms, modals |
| `modal` | Hidden | Full-screen overlays (emergency)

## Shell Patterns

### SafeAreaView

All screens use `SafeAreaView` from `react-native-safe-area-context`:

```tsx
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Screen() {
  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Content */}
    </SafeAreaView>
  );
}
```

### Common Layout Structure

```tsx
<SafeAreaView className="flex-1 bg-gray-50">
  <ScrollView 
    className="flex-1 px-4"
    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    showsVerticalScrollIndicator={false}
  >
    {/* Header */}
    <View className="py-6">
      <Text className="text-2xl font-bold text-gray-900">Title</Text>
    </View>
    
    {/* Content */}
  </ScrollView>
</SafeAreaView>
```

## Styling Conventions

### NativeWind (Tailwind for React Native)

Both apps use NativeWind v5 with Tailwind CSS v4:

- Utility classes like web Tailwind
- `className` prop on React Native components
- Colors from `tailwind.config.js` theme

### Common Color Tokens

| Token | Hex | Usage |
|-------|-----|-------|
| primary-600 | #2563eb | Primary buttons, active states |
| primary-100 | #dbeafe | Light backgrounds, badges |
| gray-50 | #f9fafb | Screen backgrounds |
| gray-100 | #f3f4f6 | Card backgrounds |
| gray-200 | #e5e7eb | Borders |
| gray-900 | #111827 | Primary text |
| gray-600 | #4b5563 | Secondary text |
| gray-500 | #6b7280 | Tertiary text |

### Card Pattern

```tsx
<View className="bg-white rounded-2xl border border-gray-100 p-4 mb-4">
  {/* Card content */}
</View>
```

### Badge Pattern

```tsx
<View className="bg-{color}-100 px-2 py-1 rounded-full">
  <Text className="{color}-700 text-xs font-medium">Label</Text>
</View>
```

## Native Module Gating

### Platform.OS Checks

Native-only modules must be gated for web compatibility:

```tsx
import { Platform } from 'react-native';

if (Platform.OS !== 'web') {
  // Use native module
}
```

### LiveKit Example

```tsx
// Initialize LiveKit globals exactly once at app startup.
// @livekit/react-native is native-only so we dynamic-import it.
let liveKitInitialized = false;

async function initializeLiveKit(): Promise<void> {
  if (liveKitInitialized || Platform.OS === 'web') {
    return;
  }
  try {
    const { registerGlobals, AudioSession } = await import('@livekit/react-native');
    registerGlobals();
    await AudioSession.startAudioSession();
    liveKitInitialized = true;
  } catch (err) {
    console.error('Failed to initialize LiveKit:', err);
  }
}
```

### Metro Configuration

For web builds, native modules must be excluded:

```js
// metro.config.js
applyMonorepoResolver(config, {
  webEmptyModules: ['@livekit/react-native', 'better-sqlite3'],
});
```

## Data Fetching Patterns

### API Client

Both apps use shared API functions in `lib/api.ts`:

```tsx
import { fetchScheduleEvents } from '../lib/api';

const events = await fetchScheduleEvents({ from, to });
```

### Loading States

```tsx
const [loading, setLoading] = useState(true);
const [refreshing, setRefreshing] = useState(false);

const loadData = async (mode: 'initial' | 'refresh' = 'initial') => {
  if (mode === 'refresh') setRefreshing(true);
  else setLoading(true);
  
  try {
    const data = await fetchData();
    setData(data);
  } finally {
    setLoading(false);
    setRefreshing(false);
  }
};
```

### Error Handling

```tsx
const [error, setError] = useState<string | null>(null);

try {
  setError(null);
  const data = await fetchData();
} catch (err) {
  setError(err instanceof Error ? err.message : 'Failed to load');
}
```

## List Patterns

### FlatList (Long Lists)

```tsx
<FlatList
  data={items}
  keyExtractor={(item) => item.id}
  renderItem={renderItem}
  contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 24 }}
  refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
  ListEmptyComponent={<EmptyState />}
/>
```

### ScrollView (Short Lists)

```tsx
<ScrollView
  className="flex-1 px-4"
  refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
  showsVerticalScrollIndicator={false}
>
  {items.map(item => <ItemCard key={item.id} item={item} />)}
</ScrollView>
```

## Form Patterns

### Text Input

```tsx
<TextInput
  value={value}
  onChangeText={setValue}
  placeholder="Placeholder text"
  className="rounded-xl border border-gray-200 px-3 py-3 text-gray-900"
  keyboardType="email-address"
  autoCapitalize="none"
/>
```

### Keyboard Handling

```tsx
<KeyboardAvoidingView 
  behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
  className="flex-1"
>
  <ScrollView keyboardShouldPersistTaps="handled">
    {/* Form fields */}
  </ScrollView>
</KeyboardAvoidingView>
```

## Icon Usage

Both apps use `phosphor-react-native`:

```tsx
import { House, CalendarBlank, User } from 'phosphor-react-native';

<House color="#2563eb" size={24} weight="duotone" />
```

## Auth Patterns

### Store-based Auth

Both apps use Zustand stores for auth state:

```tsx
// Patient
import { useAuthStore } from '../stores/authStore';
const { user, signOut } = useAuthStore();

// Staff (separate store)
import { useAuthStore } from '../stores/authStore';
const signIn = useAuthStore(state => state.signIn);
```

### Protected Routes

Root layout handles auth gating:

```tsx
// Redirect to login if not authenticated
useEffect(() => {
  if (!user && !isLoading) {
    router.replace('/login');
  }
}, [user, isLoading]);
```

## Related Documentation

- [`patient/README.md`](./patient/README.md) - Patient app screens
- [`staff/README.md`](./staff/README.md) - Staff app screens
- [`../../operations/mobile-web-runtime.md`](../../operations/mobile-web-runtime.md) - Web runtime configuration
- [`../../CLAUDE.md`](../../CLAUDE.md) - Project architecture
