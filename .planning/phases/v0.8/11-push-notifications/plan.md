# Implementation Plan — Phase 11: Push Notifications

## Goal
Harden push notification infrastructure across both mobile apps and backend. Extract shared push utilities, achieve staff app parity with patient app, harden backend token handling, and build in-app notification center with tab bar badges.

---

## REQ-ID Traceability

| REQ-ID | Requirement | Wave | Target File(s) |
|--------|-------------|------|----------------|
| REQ-PUSH01 | Extract shared push permission helper | 1 | `packages/shared/src/push/permissions.ts` |
| REQ-PUSH02 | Refactor patient app to use shared helper | 1 | `apps/mobile-patient/src/lib/push.ts` |
| REQ-PUSH03 | Refactor staff app to use shared helper | 1 | `apps/mobile-staff/src/lib/push.ts` |
| REQ-PUSH04 | Add staff task reminder scheduling | 1 | `apps/mobile-staff/src/lib/notifications.ts` |
| REQ-PUSH05 | Add badge count management to both apps | 1 | `apps/mobile-patient/src/lib/push.ts`, `apps/mobile-staff/src/lib/push.ts`, layouts |
| REQ-PUSH06 | Backend push endpoints validate tokens | 2 | `supabase/migrations/008_push_notifications.sql` (or backend router) |
| REQ-PUSH07 | Push token deduplication (same token, different user) | 2 | SQL function + backend |
| REQ-PUSH08 | Push delivery logging (success/failure) | 2 | `push_notification_queue` schema / backend |
| REQ-PUSH09 | Push rate limiting (max 10/sec per tenant) | 2 | SQL or backend middleware |
| REQ-PUSH10 | Patient NotificationCenter component | 3 | `apps/mobile-patient/src/components/notifications/NotificationCenter.tsx` |
| REQ-PUSH11 | Staff NotificationCenter component | 3 | `apps/mobile-staff/src/components/notifications/NotificationCenter.tsx` |
| REQ-PUSH12 | Notification count badge on tab bars | 3 | `apps/mobile-patient/src/app/(tabs)/_layout.tsx`, `apps/mobile-staff/src/app/(tabs)/_layout.tsx` |
| REQ-PUSH13 | Push permission tests | 3 | `packages/shared/src/push/__tests__/permissions.test.ts` |
| REQ-PUSH14 | Notification scheduling tests | 3 | `apps/mobile-patient/src/lib/notifications.test.ts`, `apps/mobile-staff/src/lib/notifications.test.ts` |

---

## File List

### Existing (to modify)
- `apps/mobile-patient/src/lib/push.ts` — refactor to use shared permissions, add badge helpers
- `apps/mobile-patient/src/lib/pushPermissions.ts` — delete after extraction
- `apps/mobile-patient/src/app/_layout.tsx` — wire badge reset on logout, badge increment on notification received
- `apps/mobile-patient/src/app/(tabs)/_layout.tsx` — add notification badge to Care or Home tab
- `apps/mobile-staff/src/lib/push.ts` — refactor to use shared permissions, add badge helpers
- `apps/mobile-staff/src/app/_layout.tsx` — wire badge reset on logout, badge increment on notification received
- `apps/mobile-staff/src/app/(tabs)/_layout.tsx` — add notification badge to Alerts or Profile tab
- `packages/shared/src/index.ts` — export push permissions
- `supabase/migrations/008_push_notifications.sql` — harden `register_push_token`, add rate-limiting guard, add delivery log fields

### New (to create)
- `packages/shared/src/push/permissions.ts` — shared `hasGrantedNotificationPermission`
- `packages/shared/src/push/__tests__/permissions.test.ts` — unit tests for permission helper
- `apps/mobile-staff/src/lib/notifications.ts` — task reminder local scheduling (mirrors patient pattern)
- `apps/mobile-staff/src/lib/notifications.test.ts` — tests for task reminder scheduling
- `apps/mobile-patient/src/components/notifications/NotificationCenter.tsx` — in-app notification list
- `apps/mobile-staff/src/components/notifications/NotificationCenter.tsx` — in-app notification list
- `apps/mobile-patient/src/hooks/useNotificationBadge.ts` — unread count hook for tab badge
- `apps/mobile-staff/src/hooks/useNotificationBadge.ts` — unread count hook for tab badge

---

## Wave Breakdown

### Wave 1: Shared Extraction + Staff Parity
Extract duplicated permission helper, refactor both apps, add badge count helpers, create staff notification scheduling.

### Wave 2: Backend Hardening
Harden `register_push_token` SQL function with token format validation, explicit deduplication policy, delivery tracking columns, and per-tenant rate limiting.

### Wave 3: Notification Center UI + Tests
Build reusable NotificationCenter components for both apps, wire tab bar badges, write tests for permissions and scheduling.

---

## Task Lists

### Wave 1: Shared Extraction + Staff Parity

| # | Task | File | Changes | Acceptance | Depends On |
|---|------|------|---------|------------|------------|
| 1.1 | Create shared push permissions module | `packages/shared/src/push/permissions.ts` | Extract `hasGrantedNotificationPermission` and `IOS_PROVISIONAL_AUTHORIZATION_STATUS` from patient `pushPermissions.ts` into shared package | Type-checks; exported from `packages/shared/src/index.ts` | — |
| 1.2 | Delete patient inline permission module | `apps/mobile-patient/src/lib/pushPermissions.ts` | Delete file; update all imports to `@khanect/shared` | Patient app compiles; no `pushPermissions.ts` remaining | 1.1 |
| 1.3 | Refactor patient `push.ts` | `apps/mobile-patient/src/lib/push.ts` | Import `hasGrantedNotificationPermission` from shared; keep `registerDevicePushToken`, `unregisterDevicePushToken`, `extractDeepLinkFromNotification` unchanged | Type-checks; runtime behavior identical | 1.2 |
| 1.4 | Refactor staff `push.ts` | `apps/mobile-staff/src/lib/push.ts` | Remove inline `hasGrantedNotificationPermission` and `IOS_PROVISIONAL_AUTHORIZATION_STATUS`; import from shared | Type-checks; no duplicate permission logic | 1.1 |
| 1.5 | Add badge count helpers to patient push | `apps/mobile-patient/src/lib/push.ts` | Export `incrementBadgeCount()`, `resetBadgeCount()` wrapping `expo-notifications.setBadgeCountAsync` | Functions exist and are exported | — |
| 1.6 | Add badge count helpers to staff push | `apps/mobile-staff/src/lib/push.ts` | Export `incrementBadgeCount()`, `resetBadgeCount()` wrapping `expo-notifications.setBadgeCountAsync` | Functions exist and are exported | — |
| 1.7 | Create staff task reminder scheduling | `apps/mobile-staff/src/lib/notifications.ts` | Mirror patient `notifications.ts` pattern: `scheduleTaskReminder(taskId, dueAt)`, `cancelTaskReminders(taskId)`, `getScheduledNotificationIds(taskId)` using AsyncStorage key `@mobile-staff/notifications/tasks` | Schedules 1h-before reminder; persists IDs; cancels correctly | — |
| 1.8 | Wire badge reset on patient logout | `apps/mobile-patient/src/app/_layout.tsx` | In auth state change listener (already exists), call `resetBadgeCount()` when `!isAuthenticated` | Badge clears on logout | 1.5 |
| 1.9 | Wire badge reset on staff logout | `apps/mobile-staff/src/app/_layout.tsx` | Same as 1.8 | Badge clears on logout | 1.6 |
| 1.10 | Wire badge increment on foreground notification | `apps/mobile-patient/src/app/_layout.tsx` | In `addNotificationReceivedListener` (new), call `incrementBadgeCount()` | Badge increments when push arrives while app foregrounded | 1.5 |
| 1.11 | Wire badge increment on foreground notification | `apps/mobile-staff/src/app/_layout.tsx` | Same as 1.10 for staff app | Badge increments when push arrives while app foregrounded | 1.6 |

### Wave 2: Backend Hardening

| # | Task | File | Changes | Acceptance | Depends On |
|---|------|------|---------|------------|------------|
| 2.1 | Add token format validation | `supabase/migrations/008_push_notifications.sql` | In `register_push_token`, add `CHECK` that `p_token` matches Expo push token format (`^ExponentPushToken\[.+\]$` or `^.{20,}$` minimum length); raise exception on invalid format | Invalid tokens rejected with clear error | — |
| 2.2 | Harden deduplication logic | `supabase/migrations/008_push_notifications.sql` | In `register_push_token`, when updating existing token with different `user_id`, add audit log entry or `RAISE NOTICE` documenting ownership transfer; optionally add `previous_user_id` column to `push_tokens` to track transfers | Same token re-registered by new user updates row and logs transfer | — |
| 2.3 | Add delivery logging columns | `supabase/migrations/008_push_notifications.sql` | Add `delivered_at TIMESTAMPTZ`, `delivery_error TEXT`, `expo_message_id TEXT` to `push_notification_queue` | Schema migration applies cleanly | — |
| 2.4 | Add push rate limiting function | `supabase/migrations/008_push_notifications.sql` | Create `check_push_rate_limit(p_tenant_id UUID, p_max_per_sec INTEGER DEFAULT 10)` using a sliding window in a new `push_rate_limits` table (or Redis if available); return boolean | Tenant exceeding 10 pushes/sec is blocked | — |
| 2.5 | Integrate rate limit into queue function | `supabase/migrations/008_push_notifications.sql` | In `queue_push_notification`, call `check_push_rate_limit` at start; if exceeded, skip insert and return `-1` | Rate-limited tenants get `-1` return | 2.4 |
| 2.6 | Verify backend endpoint wiring | Contextual | Confirm tRPC/mobile server functions proxying `mobile.push.register`/`unregister` call `register_push_token` RPC with authenticated `user_id` and `tenant_id` | End-to-end token registration succeeds | 2.1 |

### Wave 3: Notification Center UI + Tests

| # | Task | File | Changes | Acceptance | Depends On |
|---|------|------|---------|------------|------------|
| 3.1 | Create patient NotificationCenter | `apps/mobile-patient/src/components/notifications/NotificationCenter.tsx` | FlatList of notifications with title, body, timestamp, mark-read/delete actions; uses `expo-notifications` to list delivered notifications | Renders; scrollable; empty state shown | — |
| 3.2 | Create staff NotificationCenter | `apps/mobile-staff/src/components/notifications/NotificationCenter.tsx` | Same as 3.1, styled with staff persona tokens | Renders; scrollable; empty state shown | 3.1 |
| 3.3 | Create notification badge hooks | `apps/mobile-patient/src/hooks/useNotificationBadge.ts`, `apps/mobile-staff/src/hooks/useNotificationBadge.ts` | Hook returning unread notification count from `expo-notifications.getBadgeCountAsync()` + in-app state | Returns non-negative integer; updates on focus | — |
| 3.4 | Wire patient tab bar badge | `apps/mobile-patient/src/app/(tabs)/_layout.tsx` | Add `useNotificationBadge()`; display badge on Care tab (or Home if Care absent); cap at "99+" | Badge shows on iOS NativeTabs and Android FloatingDock | 3.3 |
| 3.5 | Wire staff tab bar badge | `apps/mobile-staff/src/app/(tabs)/_layout.tsx` | Add `useNotificationBadge()`; display badge on Alerts tab (or Profile); cap at "99+"; respect existing task/alert badge logic | Badge composes with existing badges without conflict | 3.3 |
| 3.6 | Write shared permission tests | `packages/shared/src/push/__tests__/permissions.test.ts` | Test granted, denied, undetermined, iOS provisional status 3 | All 4 cases pass | 1.1 |
| 3.7 | Write patient notification scheduling tests | `apps/mobile-patient/src/lib/notifications.test.ts` | Test `scheduleAppointmentReminder` returns IDs, `cancelAppointmentReminders` removes from AsyncStorage, past appointments schedule nothing | Tests pass | — |
| 3.8 | Write staff notification scheduling tests | `apps/mobile-staff/src/lib/notifications.test.ts` | Test `scheduleTaskReminder` returns IDs, `cancelTaskReminders` removes from AsyncStorage, past due tasks schedule nothing | Tests pass | 1.7 |
| 3.9 | Wire NotificationCenter into patient app | `apps/mobile-patient/src/app/(tabs)/care.tsx` (or new route) | Add "Notifications" row/button that opens NotificationCenter modal/screen | Opens center; shows list | 3.1 |
| 3.10 | Wire NotificationCenter into staff app | `apps/mobile-staff/src/app/(tabs)/alerts.tsx` (or new route) | Add "Notifications" row/button that opens NotificationCenter modal/screen | Opens center; shows list | 3.2 |

---

## Dependencies

```
Wave 1 internal:
  1.1 → 1.2 → 1.3
  1.1 → 1.4
  1.5 → 1.8, 1.10
  1.6 → 1.9, 1.11

Wave 2 internal:
  2.4 → 2.5
  2.1, 2.2, 2.3, 2.5 are independent schema changes (can batch in one migration)
  2.6 depends on 2.1 (validation must be live before E2E verification)

Wave 3 internal:
  3.1 → 3.2 (staff mirrors patient)
  3.3 → 3.4, 3.5
  3.1 → 3.9
  3.2 → 3.10

Cross-wave:
  Wave 1 → Wave 2: none (schema changes are additive)
  Wave 1 → Wave 3: 1.1 → 3.6; 1.7 → 3.8
  Wave 2 → Wave 3: none (UI does not depend on backend hardening)
```

---

## Risks

1. **Backend endpoint location ambiguous.** The tRPC `mobile.push.register`/`unregister` server-side implementation is not visible in the codebase. It may live in `apps/web-vite` server functions, a separate tRPC server, or be unimplemented. **Mitigation:** Before Wave 2, locate or create the endpoint proxy that calls `register_push_token` Supabase RPC. If the endpoint is missing, add a task to create it in Wave 2.

2. **Token deduplication security.** `register_push_token` currently updates `user_id` when the same token is re-registered. This enables token theft if User B guesses User A's token. **Mitigation:** Add `previous_user_id` tracking (Task 2.2) and consider requiring an additional device-proof nonce in a future phase.

3. **Badge count on Android FloatingDock.** Patient Android uses a custom `FloatingDock` component instead of `NativeTabs`. The dock may not support native badges. **Mitigation:** If `FloatingDock` lacks badge support, add a custom badge dot overlay or skip Android badge for this phase (document in plan).

4. **Rate limiting without Redis.** The project has Redis (DOKS `data` namespace) but mobile apps may not have a shared Redis client. **Mitigation:** Implement rate limiting in PostgreSQL (`push_rate_limits` table) for simplicity; migrate to Redis in v0.9 if throughput demands it.

5. **Expo push token format changes.** Expo may change token prefixes. **Mitigation:** Use minimum-length validation (≥20 chars) rather than strict prefix regex, with optional prefix check for `ExponentPushToken`.

---

## Rollback Plan

| Step | Action | Safe? |
|------|--------|-------|
| 1 | Revert schema changes: drop `push_rate_limits` table, remove added columns from `push_notification_queue`, restore original `register_push_token` | Yes — additive only |
| 2 | Revert patient app: restore `pushPermissions.ts`, revert `push.ts` imports, remove badge wiring from `_layout.tsx` | Yes |
| 3 | Revert staff app: remove `notifications.ts`, revert `push.ts` imports, remove badge wiring from `_layout.tsx` | Yes |
| 4 | Delete new components/hooks/tests | Yes |
| 5 | Revert `packages/shared/src/index.ts` export | Yes |

All changes are additive or file replacements. No destructive data migrations. Rollback is `git revert` safe.

---

## DAG (Mermaid)

```mermaid
graph TD
    subgraph W1["Wave 1: Shared + Staff Parity"]
        A[1.1 Shared permissions.ts] --> B[1.2 Delete patient pushPermissions.ts]
        B --> C[1.3 Refactor patient push.ts]
        A --> D[1.4 Refactor staff push.ts]
        E[1.5 Patient badge helpers] --> F[1.8 Wire patient logout reset]
        E --> G[1.10 Wire patient foreground increment]
        H[1.6 Staff badge helpers] --> I[1.9 Wire staff logout reset]
        H --> J[1.11 Wire staff foreground increment]
        K[1.7 Staff notifications.ts]
    end

    subgraph W2["Wave 2: Backend Hardening"]
        L[2.1 Token format validation]
        M[2.2 Deduplication audit]
        N[2.3 Delivery logging columns]
        O[2.4 Rate limit function]
        O --> P[2.5 Integrate rate limit]
        L --> Q[2.6 Verify endpoint wiring]
    end

    subgraph W3["Wave 3: UI + Tests"]
        R[3.1 Patient NotificationCenter] --> S[3.2 Staff NotificationCenter]
        T[3.3 Badge hooks] --> U[3.4 Patient tab badge]
        T --> V[3.5 Staff tab badge]
        R --> W[3.9 Wire patient UI]
        S --> X[3.10 Wire staff UI]
        A --> Y[3.6 Permission tests]
        K --> Z[3.8 Staff scheduling tests]
        AA[3.7 Patient scheduling tests]
    end

    W1 --> W3
```
