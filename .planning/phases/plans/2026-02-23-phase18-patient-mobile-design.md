# Phase 18: Patient Mobile App (AI-native UX) - Design Document
Last Updated: 2026-02-26


> **Status:** Design Complete → Implementation Complete (February 23, 2026)

## Goal

Build a high-quality patient-facing mobile experience with:

- Secure authentication with biometric support
- Fast appointment booking flow
- Offline-first document access
- Push notification support

## Tech Stack

| Layer        | Choice                       | Rationale                              |
| ------------ | ---------------------------- | -------------------------------------- |
| Framework    | Expo 52 + React Native 0.76  | Shared monorepo from Phase 17          |
| Navigation   | Expo Router (file-based)     | Consistent with web patterns           |
| Server State | TanStack Query v5            | Cache, stale-while-revalidate, offline |
| Client State | Zustand v5                   | Lightweight, no boilerplate            |
| Styling      | NativeWind v4                | Token parity with web Tailwind         |
| Icons        | lucide-react-native          | Consistent with web icon set           |
| Auth Storage | expo-secure-store            | Encrypted on-device session            |
| Backend      | Direct Supabase client + RLS | No custom BFF layer needed             |

## Architecture

```
apps/mobile-patient/
├── src/
│   ├── app/                  # Expo Router file-based routes
│   │   ├── _layout.tsx       # Root: auth gate + providers
│   │   ├── login.tsx         # Public: email/password
│   │   ├── signup.tsx        # Public: registration
│   │   └── (tabs)/           # Authenticated tab group
│   │       ├── _layout.tsx   # Tab navigator (5 tabs)
│   │       ├── index.tsx     # Home dashboard
│   │       ├── appointments.tsx
│   │       ├── records.tsx
│   │       ├── messages.tsx
│   │       └── profile.tsx
│   ├── components/
│   │   └── providers/
│   │       └── QueryProvider.tsx
│   ├── lib/
│   │   └── supabase.ts       # Typed client + SecureStore adapter
│   └── stores/
│       └── authStore.ts      # Zustand auth state
├── nativewind-env.d.ts
├── tailwind.config.js
├── metro.config.js
└── app.json
```

## Key Design Decisions

### 1. Auth Gating at Root Layout

- Root `_layout.tsx` wraps all routes with auth check
- Unauthenticated users redirect to `/login`
- Authenticated users on public routes redirect to `/`
- Loading spinner during initial session check

### 2. SecureStore for Session Persistence

- Supabase client uses `expo-secure-store` instead of AsyncStorage
- Encrypted at rest on both iOS and Android
- Automatic token refresh with `autoRefreshToken: true`

### 3. Tab-Based Navigation

- 5 primary tabs: Home, Appointments, Records, Messages, Profile
- Bottom tab bar with lucide icons
- Each tab is a self-contained feature area

### 4. Mock Data First

- All screens render with realistic mock data
- Decoupled from backend for rapid iteration
- Ready for TanStack Query hooks integration

### 5. Shared Package Integration

- `Database` type imported from `@khanect/shared`
- TypeScript path aliases in tsconfig
- No type drift between web and mobile

## Data Flow

```mermaid
graph TD
    A[App Launch] --> B{Session in SecureStore?}
    B -->|Yes| C[Restore Session]
    B -->|No| D[Show Login]
    C --> E[Auth State Change Listener]
    E --> F[Zustand Store Update]
    F --> G[Router Redirect]
    D -->|Login Success| E
    G -->|Authenticated| H[Tab Navigator]
    G -->|Unauthenticated| D
```

## Screen Inventory

| Screen       | Tab          | Key Features                                                         |
| ------------ | ------------ | -------------------------------------------------------------------- |
| Home         | Home         | Welcome card, quick actions, upcoming appointment, stats, health tip |
| Appointments | Appointments | Upcoming/past split, status badges, booking CTA                      |
| Records      | Records      | Category filters (All/Lab/Rx/Imaging), document list                 |
| Messages     | Messages     | Notification feed, read/unread visual states                         |
| Profile      | Profile      | User card, settings list, biometric toggle, sign-out                 |
| Login        | —            | Email/password, validation, error display                            |
| Signup       | —            | Full name, email, password + confirm, email verification             |

## Exit Criteria

1. ✅ Tab navigation works across all 5 tabs
2. ✅ Auth flow: Login → redirect to home, Logout → redirect to login
3. ✅ Home dashboard renders with mock data cards
4. ✅ Appointments screen shows upcoming and past lists
5. ✅ Records screen displays filterable documents
6. ✅ Messages screen shows notifications with read/unread
7. ✅ Profile screen with settings and sign-out
8. ✅ Expo dev server starts without runtime errors

## Trade-offs Considered

| Approach             | Pros                | Cons               | Decision                                |
| -------------------- | ------------------- | ------------------ | --------------------------------------- |
| **BFF API layer**    | Custom endpoints    | Extra complexity   | ❌ Direct Supabase + RLS sufficient     |
| **Redux Toolkit**    | Mature ecosystem    | Boilerplate heavy  | ❌ Zustand simpler for mobile           |
| **React Navigation** | Feature-rich        | Manual config      | ❌ Expo Router: file-based, less config |
| **AsyncStorage**     | Standard RN storage | Unencrypted        | ❌ SecureStore for auth tokens          |
| **Live data first**  | Real integration    | Blocks UI progress | ❌ Mock data first, integrate later     |

## Risks & Mitigations

| Risk                                            | Mitigation                                       |
| ----------------------------------------------- | ------------------------------------------------ |
| `@types/react@19` vs `@18` conflict in monorepo | `skipLibCheck` + workspace-scoped type roots     |
| NativeWind className compat                     | `nativewind-env.d.ts` type declarations          |
| Offline data access                             | TanStack Query `gcTime` + stale-while-revalidate |
| SecureStore size limits                         | Only store auth tokens, not bulk data            |

## Future Enhancements (Phase 18.5+)

1. **Booking flow** — multi-step appointment creation with provider selection
2. **Live data integration** — replace mock data with TanStack Query hooks
3. **Biometric unlock** — `expo-local-authentication` for Face ID / fingerprint
4. **Push notifications** — integrate with Phase 20 push pipeline
5. **Document upload** — camera capture + chunked upload to Supabase Storage
6. **Offline sync** — delta sync with Phase 20 sync API

---

**Implemented by:** Claude 4.5 Opus  
**Date:** February 23, 2026

