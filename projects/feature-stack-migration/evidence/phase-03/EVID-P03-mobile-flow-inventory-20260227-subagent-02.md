# Mobile Flow Inventory (Phase 03, Subagent 2/5)

## Patient Flows

1. **Auth + App Entry**
- `login.tsx` and `signup.tsx` authenticate directly with Supabase Auth and route to app shell on success.
- Root layout gates navigation (`/login`, `/signup` are public), initializes auth session, and auto-registers push token after auth.

2. **Home -> Action Flows**
- Tab shell exposes: Home, Appointments, Records, Messages, Profile.
- Home quick actions route to Booking (`/booking`) and Records (`/records`).

3. **Appointments + Booking**
- Appointments tab loads schedule events via mobile API (`/schedule/events`), splits upcoming vs past, and supports pull-to-refresh.
- Booking screen validates provider/date/time, creates event via mobile API (`POST /schedule/events`), then redirects to appointments list.

4. **Records + Messages + Profile**
- Records screen is currently mock-data driven and links to `/records/upload` (no route file currently exists in patient app tree).
- Messages/Notifications tab is mock-data driven (not server-backed).
- Profile supports sign-out and triggers push unregister attempt before Supabase sign-out.

## Staff Flows

1. **Auth + App Entry**
- Staff app has `/login` as the only public route; root layout redirects authenticated users into tab shell.

2. **Primary Tab Flows**
- Tabs: Rounds, Tasks, Schedule, Scan, Alerts.

3. **Rounds**
- Loads ward/bed occupancy summary via `fetchWards()` (`GET /mobile/wards`).
- Ward card tap routes to `/patients?ward_id=...` (no `/patients` route file currently exists; only `/patient/[id]` exists).

4. **Tasks**
- Loads assigned tasks via `fetchTasks()` (`GET /mobile/tasks`) with status filtering.
- Status transitions (`pending -> in_progress`, `in_progress -> completed`) use `PATCH /mobile/tasks/:id`.

5. **Schedule**
- Loads today's timeline via `fetchScheduleEvents()` with `include_tasks=true` from `/mobile/schedule/events`.
- Displays both appointment and task events in one timeline.

6. **Scan -> Patient Chart**
- Scan tab requests camera permission, posts barcode to `/mobile/scan`, and routes to `/patient/[id]` on success.
- Patient chart fetches `/mobile/patients/:id` and exposes Overview / Appointments / Tasks tabs.

7. **Alerts**
- Alerts tab polls `/mobile/alerts`; patient-linked alerts deep-link to `/patient/[id]`.

## Offline/Sync Points

1. **Implemented in Mobile Clients**
- Both apps persist Supabase auth session in `expo-secure-store` (`persistSession: true`), enabling session survival across app restarts.
- Staff API client retries once after `401` by refreshing session and replaying the request.
- Most data screens use pull-to-refresh and in-memory state; no durable domain-data cache/queue is implemented.
- Patient app includes React Query provider, but no persisted query cache/offline mutation queue is configured.

2. **Backend Capability Present (Not Wired in Current Clients)**
- Delta sync endpoint exists at `POST /api/v1/mobile/sync` with `last_sync_at`, entity filtering, deletion tracking, and cursor pagination.
- Chunked upload endpoints exist (`/mobile/upload`, `/mobile/upload/:id/status`) backed by `upload_sessions` + signed chunk URLs.
- Current patient/staff mobile source does not call `/mobile/sync`; upload usage is not implemented despite `records` linking to `/records/upload`.

3. **Operational Constraint for Mobile Sync Traffic**
- Proxy applies rate limiting to all `/api/v1/mobile/*` routes and returns `Retry-After` for 429 responses, which clients must respect during sync/retry loops.

## Push/Notification Dependencies

1. **Patient App (Implemented Registration Path)**
- Depends on `expo-notifications` + `expo-constants` to request permission and mint Expo push token.
- Registers token after auth (`/mobile/push/register`) and unregisters on sign-out (`/mobile/push/unregister`).

2. **Backend Push Plumbing**
- Register/unregister endpoints enforce auth + tenant lookup before mutating token state.
- Push library stores active tokens in `push_tokens` and queues outbound pushes in `push_notification_queue` via `sendPushNotification()`.

3. **Current Gaps / Non-Wired Areas**
- Staff app has no push client dependency/integration (`expo-notifications` absent, no register/unregister call path).
- Patient messages screen is mock-only and not fed from server push queue.
- Repository shows queueing primitives, but no in-repo delivery worker binding push queue to Expo/APNs/FCM in this phase evidence set.

## Evidence Notes

- Patient tab structure and routing:
  - `apps/mobile-patient/src/app/(tabs)/_layout.tsx` (tab inventory)
  - `apps/mobile-patient/src/app/(tabs)/index.tsx` (quick actions)
- Patient appointment/booking API usage:
  - `apps/mobile-patient/src/app/(tabs)/appointments.tsx`
  - `apps/mobile-patient/src/app/booking.tsx`
  - `apps/mobile-patient/src/lib/api.ts`
- Patient push registration + sign-out unregister:
  - `apps/mobile-patient/src/app/_layout.tsx`
  - `apps/mobile-patient/src/lib/push.ts`
  - `apps/mobile-patient/src/stores/authStore.ts`
- Patient mock-only notifications/records and missing upload route target:
  - `apps/mobile-patient/src/app/(tabs)/messages.tsx`
  - `apps/mobile-patient/src/app/(tabs)/records.tsx`
  - App route inventory: `apps/mobile-patient/src/app` (no `records/upload` route file)
- Staff flow wiring:
  - `apps/mobile-staff/src/app/(tabs)/_layout.tsx`
  - `apps/mobile-staff/src/app/(tabs)/index.tsx`
  - `apps/mobile-staff/src/app/(tabs)/tasks.tsx`
  - `apps/mobile-staff/src/app/(tabs)/schedule.tsx`
  - `apps/mobile-staff/src/app/(tabs)/scan.tsx`
  - `apps/mobile-staff/src/app/(tabs)/alerts.tsx`
  - `apps/mobile-staff/src/app/patient/[id].tsx`
- Staff API contracts and auth-refresh behavior:
  - `apps/mobile-staff/src/lib/api.ts`
  - `apps/mobile-staff/src/stores/authStore.ts`
- Backend mobile sync/offline primitives:
  - `apps/web/src/app/api/v1/mobile/sync/route.ts`
  - `apps/web/src/lib/mobile/sync/delta-sync.ts`
  - `apps/web/src/lib/mobile/sync/types.ts`
- Backend upload/session primitives:
  - `apps/web/src/app/api/v1/mobile/upload/route.ts`
  - `apps/web/src/app/api/v1/mobile/upload/[id]/status/route.ts`
  - `apps/web/src/lib/mobile/upload/chunked-upload.ts`
- Backend push endpoints + queue plumbing:
  - `apps/web/src/app/api/v1/mobile/push/register/route.ts`
  - `apps/web/src/app/api/v1/mobile/push/unregister/route.ts`
  - `apps/web/src/lib/notifications/push.ts`
- Mobile API rate limit envelope:
  - `apps/web/src/proxy.ts`
  - `apps/web/src/lib/mobile/rate-limit.ts`
- Mobile schedule RBAC constraints (patient cancel-only):
  - `apps/web/src/lib/schedule/mobile-handlers.ts`
