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
├── src/
│   ├── app/                    # Expo Router screens
│   │   ├── _layout.tsx         # Root layout
│   │   ├── login.tsx           # Auth screens
│   │   ├── signup.tsx
│   │   ├── booking.tsx         # Modal screens
│   │   ├── billing.tsx
│   │   ├── voice-call.tsx
│   │   ├── emergency.tsx
│   │   └── (tabs)/             # Tab navigation
│   │       ├── _layout.tsx
│   │       ├── index.tsx       # Home
│   │       ├── appointments.tsx
│   │       ├── records.tsx
│   │       ├── profile.tsx
│   │       └── care/
│   │           ├── ai.tsx
│   │           └── messages.tsx
│   ├── components/
│   │   ├── patient-screen-shell.tsx
│   │   └── voice/              # Voice UI components
│   ├── contexts/
│   │   └── VoiceContext.tsx
│   ├── db/                     # WatermelonDB
│   │   ├── schema.ts
│   │   ├── database.ts
│   │   └── appointmentRepository.ts
│   ├── hooks/
│   │   ├── useVoiceRoom.ts
│   │   └── useEmergency.ts
│   ├── lib/
│   │   ├── api.ts              # tRPC client
│   │   ├── auth/
│   │   ├── sync/worker.ts      # Background sync
│   │   └── analytics/
│   └── stores/
│       ├── authStore.ts
│       └── voiceStore.ts
```

### Staff App

```
apps/mobile-staff/
├── src/
│   ├── app/
│   │   ├── _layout.tsx
│   │   ├── login.tsx
│   │   ├── scan.tsx            # Barcode scanner
│   │   ├── patient/[id].tsx    # Patient detail
│   │   └── (tabs)/
│   │       ├── _layout.tsx
│   │       ├── index.tsx       # Rounds
│   │       ├── tasks.tsx
│   │       ├── schedule.tsx
│   │       ├── alerts.tsx
│   │       └── profile.tsx
│   ├── components/
│   │   ├── staff-screen-shell.tsx
│   │   ├── ScanFAB.tsx
│   │   └── ScanHeaderIcon.tsx
│   ├── db/
│   │   ├── schema.ts           # tasks, alerts, schedule
│   │   └── repositories/
│   ├── lib/
│   │   ├── api.ts
│   │   ├── auth/
│   │   └── sync/worker.ts
│   └── stores/
│       └── authStore.ts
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
