# Mobile Design Reference

> Expo mobile apps, shared patterns, and web runtime configuration.


---

## Source: README.md

# Mobile Reference

Use this folder for supplementary notes about the Expo mobile apps:

- `apps/mobile-patient`
- `apps/mobile-staff`

This folder is not the primary source of truth for the web frontend. It exists so mobile-specific observations do not clutter the main `docs/reference/` entry path.

## Verified Against

- `apps/mobile-patient/app.json`
- `apps/mobile-patient/src/app/`
- `apps/mobile-patient/tailwind.config.js`
- `apps/mobile-patient/app/lib/auth/token-storage.ts`
- `apps/mobile-staff/app.json`
- `apps/mobile-staff/src/app/`
- `apps/mobile-staff/tailwind.config.js`
- `apps/mobile-staff/app/lib/auth/token-storage.ts`

## Current Mobile Shape

| App | Runtime | Navigation | Notable routes |
| --- | --- | --- | --- |
| patient | Expo Router + NativeWind | root stack plus 5-tab layout | `booking`, `billing`, `compliance`, `emergency`, `voice-call`, `voice-history` |
| staff | Expo Router + NativeWind | root stack plus 5-tab layout | `tasks`, `schedule`, `scan`, `alerts`, `patient/[id]` |

## Important Boundary

- These mobile apps do not currently share the web semantic token contract from `apps/web-vite/app/app/globals.css`.
- Both mobile apps still define their own NativeWind color palette in `tailwind.config.js`.
- Use this folder as a repo-grounded mobile note set, not as a generic healthcare design handbook.

## Open First

- [`quick-reference.md`](./quick-reference.md)
- [`research.md`](./research.md)

## Related Docs

- [`../reference-map/source-of-truth.md`](../reference-map/source-of-truth.md)
- [`../README.md`](../README.md)


---

## Source: quick-reference.md

# Mobile Quick Reference

## Verified Against

- `apps/mobile-patient/src/app/(tabs)/_layout.tsx`
- `apps/mobile-staff/src/app/(tabs)/_layout.tsx`
- `apps/mobile-patient/tailwind.config.js`
- `apps/mobile-staff/tailwind.config.js`
- `apps/mobile-patient/app/lib/auth/token-storage.ts`
- `apps/mobile-staff/app/lib/auth/token-storage.ts`

## Current Mobile Facts

### Patient App

- uses Expo Router
- bottom tabs: `Home`, `Appointments`, `Records`, `Messages`, `Profile`
- additional top-level routes: `booking`, `billing`, `compliance`, `emergency`, `voice-call`, `voice-history`, `login`, `signup`
- tab layout currently uses hardcoded blue and gray colors plus `lucide-react-native` icons

### Staff App

- uses Expo Router
- bottom tabs: `Rounds`, `Tasks`, `Schedule`, `Scan`, `Alerts`
- additional top-level routes: `login`, `patient/[id]`
- tab layout currently uses hardcoded blue, gray, and white values plus text-based tab labels

## Shared Mobile Implementation Notes

- both apps use NativeWind via `tailwind.config.js`
- both apps currently define a local `primary` blue palette and `gray` palette in Tailwind config
- both apps use `expo-secure-store` for token persistence through `app/lib/auth/token-storage.ts`
- both apps include token expiry and refresh checks in their auth storage helpers

## Documentation Rules

- do not describe the mobile apps as using the web semantic OKLCH token system unless that refactor actually happens
- do not reuse old generic healthcare design advice as if it were repo truth
- when documenting a mobile screen, inspect the matching route file under `apps/mobile-patient/src/app` or `apps/mobile-staff/src/app` first

## When To Expand This Section

Create fuller mobile reference docs only if one of these becomes true:

- the mobile apps get their own stable design-system contract
- mobile route coverage grows enough to justify persona or screen-spec docs
- the mobile apps adopt shared tokens or shared component packages with the web app

## Related Docs

- [`./research.md`](./research.md)
- [`../screen-specs/README.md`](../screen-specs/README.md)


---

## Source: research.md

# Mobile Research Notes

This file replaces the old generic mobile healthcare research dump with repo-grounded notes that are easier to maintain.

## Verified Against

- `apps/mobile-patient/src/app/`
- `apps/mobile-patient/src/app/(tabs)/_layout.tsx`
- `apps/mobile-patient/src/components/voice/`
- `apps/mobile-patient/app/lib/auth/`
- `apps/mobile-staff/src/app/`
- `apps/mobile-staff/src/app/(tabs)/_layout.tsx`
- `apps/mobile-staff/app/lib/auth/`

## Repo-Grounded Observations

### Navigation and Surface Model

- both mobile apps use Expo Router
- both apps use a 5-tab structure
- patient mobile keeps voice and emergency actions as dedicated top-level routes, not as a centered tab shell
- staff mobile focuses on rounds, tasks, schedule, scan, and alerts

### Styling Maturity

- both mobile apps still use local NativeWind palette definitions based on blue and gray scales
- route-level tab layouts also contain hardcoded color values such as `#2563eb`, `#6b7280`, `#ffffff`, and `#e5e7eb`
- the mobile apps are therefore not yet aligned with the web app's semantic-token and palette-guardrail model

### Security and Auth

- both mobile apps use `expo-secure-store` for token persistence
- both mobile apps implement typed token-storage helpers with expiration checks
- both mobile apps include gateway-aligned token helpers under `app/lib/auth/token.ts`

### Domain Signals

- patient mobile contains voice and compliance routes in addition to booking and billing
- staff mobile contains scan and alert flows plus patient drill-in routes
- that split is a more useful mobile documentation axis than the old generic "healthcare app" framing

## What This Means For Future Docs

- if mobile work becomes a larger stream, create a dedicated `reference-map` for mobile instead of expanding web `screen-specs/`
- if mobile adopts shared tokens, document the convergence explicitly
- until then, keep mobile notes supplementary and source-backed

## Related Docs

- [`./quick-reference.md`](./quick-reference.md)
- [`../reference-map/source-of-truth.md`](../reference-map/source-of-truth.md)


---

## Source: README.md

# Mobile Architecture

Expo-based mobile apps for Khanect OMNI.

## Overview

Two mobile applications built with Expo SDK 55:

| App | Package | Target Users | Key Features |
|-----|---------|--------------|--------------|
| **mobile-patient** | `@khanect/mobile-patient` | Patients | Appointments, records, billing, LiveKit voice, emergency |
| **mobile-staff** | `@khanect/mobile-staff` | Hospital staff | Ward rounds, tasks, barcode scanning, alerts |

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Expo SDK 55 + React Native 0.79 |
| Router | Expo Router (file-based) |
| Styling | NativeWind (Tailwind CSS for RN) |
| State | Zustand |
| Data | TanStack Query + tRPC |
| Offline | WatermelonDB |
| Auth | Supabase Auth |
| Voice | LiveKit (patient app only) |
| Icons | Phosphor React Native |

## Project Structure

### Patient App

```
apps/mobile-patient/
â”œâ”€â”€ src/
â”‚   â”œâ”€â”€ app/                    # Expo Router screens
â”‚   â”‚   â”œâ”€â”€ _layout.tsx         # Root layout
â”‚   â”‚   â”œâ”€â”€ login.tsx           # Auth screens
â”‚   â”‚   â”œâ”€â”€ signup.tsx
â”‚   â”‚   â”œâ”€â”€ booking.tsx         # Modal screens
â”‚   â”‚   â”œâ”€â”€ billing.tsx
â”‚   â”‚   â”œâ”€â”€ voice-call.tsx
â”‚   â”‚   â”œâ”€â”€ emergency.tsx
â”‚   â”‚   â””â”€â”€ (tabs)/             # Tab navigation
â”‚   â”‚       â”œâ”€â”€ _layout.tsx
â”‚   â”‚       â”œâ”€â”€ index.tsx       # Home
â”‚   â”‚       â”œâ”€â”€ appointments.tsx
â”‚   â”‚       â”œâ”€â”€ records.tsx
â”‚   â”‚       â”œâ”€â”€ profile.tsx
â”‚   â”‚       â””â”€â”€ care/
â”‚   â”‚           â”œâ”€â”€ ai.tsx
â”‚   â”‚           â””â”€â”€ messages.tsx
â”‚   â”œâ”€â”€ components/
â”‚   â”‚   â”œâ”€â”€ patient-screen-shell.tsx
â”‚   â”‚   â””â”€â”€ voice/              # Voice UI components
â”‚   â”œâ”€â”€ contexts/
â”‚   â”‚   â””â”€â”€ VoiceContext.tsx
â”‚   â”œâ”€â”€ db/                     # WatermelonDB
â”‚   â”‚   â”œâ”€â”€ schema.ts
â”‚   â”‚   â”œâ”€â”€ database.ts
â”‚   â”‚   â””â”€â”€ appointmentRepository.ts
â”‚   â”œâ”€â”€ hooks/
â”‚   â”‚   â”œâ”€â”€ useVoiceRoom.ts
â”‚   â”‚   â””â”€â”€ useEmergency.ts
â”‚   â”œâ”€â”€ lib/
â”‚   â”‚   â”œâ”€â”€ api.ts              # tRPC client
â”‚   â”‚   â”œâ”€â”€ auth/
â”‚   â”‚   â”œâ”€â”€ sync/worker.ts      # Background sync
â”‚   â”‚   â””â”€â”€ analytics/
â”‚   â””â”€â”€ stores/
â”‚       â”œâ”€â”€ authStore.ts
â”‚       â””â”€â”€ voiceStore.ts
```

### Staff App

```
apps/mobile-staff/
â”œâ”€â”€ src/
â”‚   â”œâ”€â”€ app/
â”‚   â”‚   â”œâ”€â”€ _layout.tsx
â”‚   â”‚   â”œâ”€â”€ login.tsx
â”‚   â”‚   â”œâ”€â”€ scan.tsx            # Barcode scanner
â”‚   â”‚   â”œâ”€â”€ patient/[id].tsx    # Patient detail
â”‚   â”‚   â””â”€â”€ (tabs)/
â”‚   â”‚       â”œâ”€â”€ _layout.tsx
â”‚   â”‚       â”œâ”€â”€ index.tsx       # Rounds
â”‚   â”‚       â”œâ”€â”€ tasks.tsx
â”‚   â”‚       â”œâ”€â”€ schedule.tsx
â”‚   â”‚       â”œâ”€â”€ alerts.tsx
â”‚   â”‚       â””â”€â”€ profile.tsx
â”‚   â”œâ”€â”€ components/
â”‚   â”‚   â”œâ”€â”€ staff-screen-shell.tsx
â”‚   â”‚   â”œâ”€â”€ ScanFAB.tsx
â”‚   â”‚   â””â”€â”€ ScanHeaderIcon.tsx
â”‚   â”œâ”€â”€ db/
â”‚   â”‚   â”œâ”€â”€ schema.ts           # tasks, alerts, schedule
â”‚   â”‚   â””â”€â”€ repositories/
â”‚   â”œâ”€â”€ lib/
â”‚   â”‚   â”œâ”€â”€ api.ts
â”‚   â”‚   â”œâ”€â”€ auth/
â”‚   â”‚   â””â”€â”€ sync/worker.ts
â”‚   â””â”€â”€ stores/
â”‚       â””â”€â”€ authStore.ts
```

## Navigation Patterns

### Tab Navigation

Both apps use 5-tab navigation via Expo Router:

```tsx
// (tabs)/_layout.tsx
<Tabs>
  <Tabs.Screen name="index" options={{ title: 'Home' }} />
  <Tabs.Screen name="appointments" options={{ title: 'Appointments' }} />
  <Tabs.Screen name="records" options={{ title: 'Records' }} />
  <Tabs.Screen name="care" options={{ title: 'Care' }} />
  <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
</Tabs>
```

### Stack Navigation

Detail screens use stack navigation:

```tsx
// patient/[id].tsx - Stack screen for patient details
export default function PatientDetailScreen() {
  const { id } = useLocalSearchParams();
  // ...
}
```

### Modal Screens

Modals are defined at the root level:

```tsx
// booking.tsx - Modal for appointment booking
export default function BookingModal() {
  return (
    <Modal>
      <BookingForm />
    </Modal>
  );
}
```

## Offline-First Architecture

### WatermelonDB Schema

Patient app:
```sql
-- appointments table
CREATE TABLE appointments (
  id TEXT PRIMARY KEY,
  patient_id TEXT,
  provider_id TEXT,
  scheduled_at INTEGER,
  status TEXT,
  sync_status TEXT
);

-- sync_queue table
CREATE TABLE sync_queue (
  id TEXT PRIMARY KEY,
  operation TEXT,
  table_name TEXT,
  record_id TEXT,
  payload TEXT,
  created_at INTEGER
);
```

### Sync Worker

Background sync runs when connectivity is restored:

```ts
// lib/sync/worker.ts
export async function syncPendingChanges() {
  const pending = await getPendingChanges();
  for (const change of pending) {
    await syncChange(change);
    await markAsSynced(change.id);
  }
}
```

## Authentication Flow

1. User enters credentials on login screen
2. Supabase Auth validates and returns session
3. Auth store saves session token
4. tRPC client uses token for requests
5. Token refresh handled automatically

```tsx
// lib/auth/AuthContext.tsx
const { data: session } = useQuery({
  queryKey: ['auth', 'session'],
  queryFn: () => supabase.auth.getSession(),
});
```

## Voice Integration (Patient App)

LiveKit integration for AI voice calls:

```tsx
// hooks/useVoiceRoom.ts
export function useVoiceRoom() {
  const room = useMemo(() => new Room(), []);
  
  const connect = async (token: string) => {
    await room.connect(LIVEKIT_URL, token);
  };
  
  return { room, connect };
}
```

## Development

### Start Development Server

```bash
# Patient app
pnpm nx run mobile-patient:dev

# Staff app
pnpm nx run mobile-staff:dev
```

### Build for Testing

```bash
# Create development build
pnpm nx run mobile-patient:build:dev

# Create preview build
pnpm nx run mobile-patient:build:preview
```

### Environment Setup

Required in `.env.local`:

```
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
EXPO_PUBLIC_TRPC_URL=
EXPO_PUBLIC_LIVEKIT_URL=       # Patient app only
```


---

## Source: mobile-shared.md

# Mobile Shared Patterns

Common patterns and conventions used across both mobile apps (mobile-patient and mobile-staff).

## Navigation Architecture

### Tab Navigation

Both apps use Expo Router's `Tabs` layout for primary navigation:

```
app/
â”œâ”€â”€ (tabs)/
â”‚   â”œâ”€â”€ _layout.tsx    # Tab bar configuration
â”‚   â”œâ”€â”€ index.tsx      # Default tab screen
â”‚   â””â”€â”€ ...            # Other tab screens
â”œâ”€â”€ _layout.tsx        # Root layout (auth, providers)
â””â”€â”€ other-screens.tsx  # Stack/modal screens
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
- Web runtime configuration (see section below)
- [`../../AGENTS.md`](../../AGENTS.md) - Project architecture


---

## Source: landing.md

# Landing Page

- Route: `/`
- Route group: public (no auth required)
- Wrapper file: `apps/web-vite/app/routes/index.tsx` (route stub)
- Primary component: `LandingPage` (in `apps/web-vite/app/routes/index.lazy.tsx`)
- Supporting components:
  - `apps/web-vite/app/components/persona-card.tsx` â€” `PersonaCard`
  - `ComplianceCard` (inline helper in route file)
- Layout shell: none â€” standalone full-page dark layout with its own `<header>` and `<footer>`
- Owning feature: marketing / entry point

## Design

**Theme:** "Verdant Obsidian" â€” forced dark mode. Deep navy backdrop (`oklch(0.09 0.015 230)`) with animated teal aurora glow, editorial Outfit typography, per-persona accent colors, CSS-only staggered entrance animations.

### Landing CSS vars (defined on `.landing-root`)

| Variable | Value | Purpose |
|---|---|---|
| `--land-bg` | `oklch(0.09 0.015 230)` | Page background |
| `--land-surface` | `oklch(0.13 0.012 225)` | Card/surface background |
| `--land-border` | `oklch(1 0 0 / 8%)` | Subtle white border |
| `--land-text` | `oklch(0.95 0.008 90)` | Primary text (warm white) |
| `--land-muted` | `oklch(0.6 0.018 220)` | Secondary/muted text |
| `--land-primary` | `oklch(0.68 0.16 165)` | Teal accent |
| `--land-glow` | `oklch(0.55 0.18 165 / 18%)` | Teal ambient glow |

These vars are set via `LANDING_STYLES` (a module-level CSS string injected via `<style dangerouslySetInnerHTML>`) and apply to the `.landing-root` selector. The root wrapper also carries the `.dark` class, activating dark-mode tokens for all `@khanect/ui` components.

### Animations (CSS keyframes, all in `LANDING_STYLES`)

| Name | Effect |
|---|---|
| `fadeSlideUp` + `.landing-delay-1â€¦5` | Staggered hero element entrance |
| `fadeSlideDown` | Nav entrance from top |
| `auroraShift` / `auroraShift2` | Slow drifting orb movement (13s / 17s) |
| `marquee` | Role strip infinite scroll (30s) |
| `scrollBounce` | Scroll-hint arrow bounce |

## Purpose

Public entry point for the platform. Communicates the product value proposition with a premium dark aesthetic, surfaces the four user personas with per-persona accent colors, highlights India-specific compliance features, and routes the visitor to login or dashboard depending on auth state.

## Composition

### Sticky Navigation

- Height: 56px (`h-14`), `sticky top-0 z-50`
- Transparent background that gains `backdrop-blur` + border on scroll via `scrolled` state (scroll listener, threshold 24px)
- Left: `K` rounded logo mark (teal fill) + "Khanect" wordmark
- Right: "Sign in" ghost button â†’ `/login`
- Entrance: `landing-fade-down` CSS animation

### Hero Section (`min-h-[calc(100svh-3.5rem)]`)

- Background: two animated aurora orbs (teal + sky, `blur-[130px]`) + dot-grid overlay (`28px` spacing, 6% opacity dots)
- **Pill badge** (delay 0.1s): "Built for Indian Healthcare" â€” teal tinted border + text
- **H1** (delay 0.25s): "Healthcare management" + `<br>` + gradient "reimagined." (`--land-primary` â†’ `oklch(0.78 0.1 175)`)
- **Subheadline** (delay 0.4s): "One platform for every role â€” built for Indian hospitals."
- **CTA row** (delay 0.55s):
  - Primary: solid teal â†’ `/dashboard` (auth) or `/login` (unauth)
  - Secondary: ghost border â†’ same path
  - Both show "Loadingâ€¦" while auth check is in flight
- **Stat chips row** (delay 0.7s): 4 pills â€” "5+ Hospitals", "10,000+ Patients", "ABDM Ready", "DPDP Compliant"
- **Scroll hint**: bouncing `ArrowDown` at bottom center

### Role Marquee Strip

- Full-width, `border-y`, `overflow-hidden`
- CSS `marquee` animation (30s infinite): "Administrator Â· Clinical Provider Â· Facilities Manager Â· Fulfillment Staff Â· Platform Admin Â· Hospital CXO Â· Â·Â·Â·"
- Content duplicated Ã—2 for seamless loop

### Persona Bento Grid (`py-24`)

- H2: "Built for every role" + description paragraph
- `grid grid-cols-1 md:grid-cols-2 auto-rows-[15rem] gap-3`
- Four `PersonaCard` tiles with distinct accent colors:

| Persona | Icon | Accent color (OKLCH) |
|---------|------|---------------------|
| Admin | `Gear` (Phosphor) | `oklch(0.75 0.15 78)` â€” amber |
| Provider | `Stethoscope` (Phosphor) | `oklch(0.68 0.16 165)` â€” teal |
| Facilities | `Buildings` (Phosphor) | `oklch(0.68 0.14 230)` â€” sky |
| Fulfillment | `Package` (Phosphor) | `oklch(0.72 0.14 290)` â€” violet |

### Compliance Strip (`py-20`)

- H2: "India-first, compliance-ready" + subline
- `grid grid-cols-1 md:grid-cols-3 gap-4`
- Three `ComplianceCard` components:

| Feature | Icon | Accent |
|---------|------|--------|
| DPDP Compliant | `ShieldCheck` | amber `oklch(0.75 0.15 78)` |
| ABDM Ready | `CalendarDots` | teal `oklch(0.68 0.16 165)` |
| Multi-tenant | `Buildings` | sky `oklch(0.68 0.14 230)` |

Each card: `--land-surface` background, `border-left: 3px solid accentColor`, accent-tinted icon badge, `hover:-translate-y-0.5`.

### CTA Band

- `mx-4 mb-16 rounded-2xl overflow-hidden` â€” inset rounded block
- Background: teal radial gradient + dot grid overlay + subtle border ring
- "Ready to transform your operations?" H2 + subline
- Single CTA button (warm-white background, dark text) â†’ `primaryPath`

### Footer

- `border-t`, `py-8`
- Logo mark + "Khanect Health" wordmark (left)
- `Â© 2025 Khanect Health. All rights reserved.` (right on sm+)

## Key Dependencies

- `@tanstack/react-router` â€” `createFileRoute("/")`, `Link`
- `@khanect/ui/lib/utils` â€” `cn`
- `@phosphor-icons/react` â€” `ArrowRight`, `ArrowDown`, `Gear`, `Stethoscope`, `Package`
- `@/components/icons/phosphor` â€” `Buildings`, `CalendarDots`, `ShieldCheck`
- `apps/web-vite/app/lib/auth/browser-session.ts` â€” `getBrowserTenantSession`
- `apps/web-vite/app/components/persona-card.tsx` â€” `PersonaCard`

## Auth Behaviour

On mount a `useEffect` calls `getBrowserTenantSession()`:
- `isChecking=true` (initial) â†’ CTAs and CTA band show "Loadingâ€¦"
- Resolves with valid `userId` + `tenantId` â†’ `isAuthenticated=true` â†’ CTAs point to `/dashboard`
- Resolves without valid session â†’ `isAuthenticated=false` â†’ CTAs point to `/login`
- Rejects â†’ `isAuthenticated=false` (fails safe to login)

This is a **client-side check only** â€” loader returns `null`; no server-side auth.

## PersonaCard Behaviour

- Colored left border (3px, `accentColor` prop)
- Background: large duotone icon at 7% opacity, scales up on hover
- Icon badge: accent-tinted background, shrinks on hover (`group-hover:scale-75`)
- Glow ring: `box-shadow: 0 0 0 1px accentColor, 0 8px 32px accentGlow` on hover
- Bloom: hidden glow div at card top fades in on hover
- Desktop: "Learn more" + `ArrowRight` slides up from bottom (`translate-y-full` â†’ `translate-y-0`)
- Mobile: "Learn more" link always visible below card content

## Implementation Notes

- Dark mode forced locally via `.dark` class on wrapper â€” does not affect authenticated app pages
- `LANDING_STYLES` is a module-level constant (CSS string) injected via `<style dangerouslySetInnerHTML>` â€” safe for SSR since content is static
- Scroll listener uses `{ passive: true }` for performance
- `ComplianceCard` is an inline helper (not exported); move to `components/` if reuse needed
- Icons use the project-standard Phosphor-only rule â€” no Lucide

## Related Docs

- [`./admin/dashboard.md`](./admin/dashboard.md) â€” destination after authenticated "Continue to Dashboard"
- [`../reference-map/routes.md`](../reference-map/routes.md) â€” root and auth route inventory
- [`../components/`](../components/) â€” shared UI component docs


---

## Source: mobile-web-runtime.md

# Mobile Web Runtime Operations

## Overview

The mobile patient app can run on web (via Expo web) for development and testing purposes. This document covers the web-specific configuration and known issues.

## Web vs Native Differences

### Native-Only Modules

These modules are stubbed/empty on web:

| Module | Native Use | Web Behavior |
|--------|-----------|--------------|
| `@livekit/react-native` | Voice calls via WebRTC | Dynamically imported, skipped on web |
| `expo-haptics` | Haptic feedback | No-op polyfill |
| `expo-local-authentication` | Biometric auth | No-op polyfill |
| `expo-secure-store` | Secure storage | Web localStorage fallback |

### LiveKit Web Runtime

The LiveKit native SDK (`@livekit/react-native`) uses `requireNativeComponent` which crashes the Metro web bundler. This is handled by:

1. **Dynamic Import:** Only imported when `Platform.OS !== 'web'`
2. **Metro Config:** Added to `webEmptyModules` list

```tsx
// src/app/_layout.tsx
async function initializeLiveKit(): Promise<void> {
  if (liveKitInitialized || Platform.OS === 'web') {
    return; // Skip on web
  }
  const { registerGlobals, AudioSession } = await import('@livekit/react-native');
  // ... native-only initialization
}
```

## Configuration Files

### babel.config.js

Required for NativeWind CSS transformation:

```js
module.exports = function (api) {
  api.cache(true);
  return {
    presets: [['babel-preset-expo', { jsxImportSource: 'nativewind' }]],
    plugins: ['react-native-reanimated/plugin'],
  };
};
```

### tailwind.config.js

Requires `darkMode: 'class'` for NativeWind v4:

```js
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  darkMode: 'class', // Required for NativeWind
  // ... theme config
};
```

### metro.config.js

Native-only modules are stubbed on web:

```js
applyMonorepoResolver(config, {
  webEmptyModules: ['better-sqlite3', '@livekit/react-native'],
});
```

## Signup Flow

The mobile signup includes tenant association:

1. App fetches available tenants via `list_signup_tenants()` RPC
2. Auto-selects the tenant only when exactly one provider is available
3. Requires an explicit provider choice when multiple tenants are returned
4. Sends only `tenant_id` and `full_name` in user metadata
5. Database trigger validates the tenant and assigns the profile role server-side

## Development

### Start Web Dev Server

```bash
cd apps/mobile-patient
npx expo start --web --clear
```

### Verify Web Build

```bash
npx expo export --platform web
```

## Troubleshooting

### Blank Screen / No Styles

**Cause:** Missing babel.config.js or wrong darkMode setting

**Fix:**
- Ensure `babel.config.js` exists with `jsxImportSource: 'nativewind'`
- Ensure `tailwind.config.js` has `darkMode: 'class'`

### requireNativeComponent Crash

**Cause:** Metro trying to bundle native-only modules

**Fix:**
- Check `webEmptyModules` includes the problematic package
- Verify dynamic import with Platform.OS check

### Signup "Database Error"

**Cause:** Missing tenant_id in user metadata

**Fix:**
- Verify `list_signup_tenants()` RPC returns tenants
- Check signup sends `tenant_id` in metadata
- Verify the profile trigger assigns the role server-side and rejects non-public tenants

## Related Files

- `apps/mobile-patient/src/app/_layout.tsx` - LiveKit initialization
- `apps/mobile-patient/src/app/signup.tsx` - Tenant-aware signup
- `apps/mobile-patient/metro.config.js` - Web empty modules
- `apps/mobile-patient/babel.config.js` - NativeWind Babel config
- `apps/mobile-patient/tailwind.config.js` - Tailwind + dark mode


---

## Source: mobile-store-submission.md

# Mobile Store Submission Checklist

## Prerequisites

### Apple App Store (iOS)

| Requirement | Status | Notes |
|-------------|--------|-------|
| Apple Developer Account | âŒ Not set up | $99/year â€” requires D-U-N-S number for organization |
| App Store Connect App | âŒ Not created | Create after Apple Developer enrollment |
| ASC App ID | âŒ Not set | Populate `ascAppId` in `eas.json` |
| Apple Team ID | âŒ Not set | Populate `appleTeamId` in `eas.json` |
| Apple ID | âŒ Not set | Populate `appleId` in `eas.json` |
| Push Notifications cert | â¸ï¸ Pending | Required for appointment reminders |
| Privacy Policy URL | âœ… Set | `https://khanect.com/privacy` in `app.json` |
| Terms of Service URL | âœ… Set | `https://khanect.com/terms` in `app.json` |

### Google Play Store (Android)

| Requirement | Status | Notes |
|-------------|--------|-------|
| Google Play Developer Account | âŒ Not set up | $25 one-time fee |
| Google Play Console App | âŒ Not created | Create after developer account |
| Service Account Key | âŒ Not created | JSON key for EAS submit â€” place at `google-play-service-account.json` |
| Data Safety Form | â¸ï¸ Pending | Required for health apps |
| Privacy Policy URL | âœ… Set | `https://khanect.com/privacy` in `app.json` |
| Terms of Service URL | âœ… Set | `https://khanect.com/terms` in `app.json` |

## EAS Project Setup

```bash
# Patient App
cd apps/mobile-patient
eas init  # Creates project in Expo dashboard, writes projectId to app.json

# Staff App
cd apps/mobile-staff
eas init
```

## Build Commands

```bash
# Development build (local testing)
cd apps/mobile-patient && eas build --profile development --platform android
cd apps/mobile-staff && eas build --profile development --platform android

# Preview build (internal distribution)
cd apps/mobile-patient && eas build --profile preview --platform android
cd apps/mobile-staff && eas build --profile preview --platform android

# Production build (store submission)
cd apps/mobile-patient && eas build --profile production --platform android
cd apps/mobile-staff && eas build --profile production --platform ios
```

## CI/CD

The `.github/workflows/eas-build.yaml` workflow handles automated builds:
- Triggers on mobile app changes
- Supports manual dispatch with platform/profile/app selection
- Gracefully skips when `EXPO_TOKEN` is not configured

### Required GitHub Secrets

| Secret | Purpose |
|--------|---------|
| `EXPO_TOKEN` | EAS CLI authentication |

### Optional GitHub Secrets (for store submit)

| Secret | Purpose |
|--------|---------|
| `GOOGLE_PLAY_SERVICE_ACCOUNT_KEY` | JSON content for Android store submit |
| `APPLE_ASC_APP_ID` | App Store Connect App ID |
| `APPLE_TEAM_ID` | Apple Developer Team ID |

## DPDP Compliance Notes

- All patient data stays in India (DOKS BLR1)
- Mobile apps must not use third-party analytics without consent
- Voice calls via LiveKit stay within BLR1 region
- Push notification data (if any) must not leave India
