# Plan Review — Phase 11: Push Notifications

## Correct (what is already good)

- **REQ-ID coverage:** All 14 REQ-IDs (PUSH01–PUSH14) are mapped to tasks. No orphan requirements.
- **Duplication identified correctly:** `hasGrantedNotificationPermission` and `IOS_PROVISIONAL_AUTHORIZATION_STATUS` are literally duplicated between `apps/mobile-patient/src/lib/pushPermissions.ts` and inline in `apps/mobile-staff/src/lib/push.ts`. Extraction to `packages/shared` is the right fix.
- **Badge helpers are additive:** `incrementBadgeCount()` / `resetBadgeCount()` wrappers around `expo-notifications.setBadgeCountAsync` are simple, side-effect-free exports.
- **Rollback plan is accurate for app code:** All app changes are additive or file replacements. `git revert` safe.
- **Risk 4 (rate limiting without Redis):** Choosing PostgreSQL `push_rate_limits` table for v0.8 is pragmatic.
- **Risk 5 (Expo token format changes):** Minimum-length validation (≥20 chars) with optional prefix check is the correct mitigation.
- **Patient `_layout.tsx` push wiring already exists:** Dynamic import of `expo-notifications`, `getLastNotificationResponseAsync`, and `addNotificationResponseReceivedListener` are already in place. Foreground-received listener is the only net-new wiring.
- **Patient `signOut` already unregisters token:** `authStore.ts` calls `unregisterDevicePushToken` before `supabase.auth.signOut()`. Good.

## Fixed (issue, location, and resolution)

None applied — review-only.

## Blocker (critical issues that must be resolved before proceeding)

### BLOCKER-1: Wave 2 edits already-run migration file
- **Location:** Wave 2 tasks 2.1–2.5 target `supabase/migrations/008_push_notifications.sql`
- **Issue:** Migration `008_push_notifications.sql` already exists in the repo and has been applied (created 2026-02-23). Editing an existing migration file will cause drift in environments where it was already run. The plan states rollback is "`git revert` safe", but modifying applied migrations is **not** schema-rollback-safe.
- **Resolution:** Create a **new** migration file (e.g., `009_push_notifications_hardening.sql`) containing only the additive schema changes:
  - `ALTER TABLE push_tokens ADD COLUMN previous_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;`
  - `ALTER TABLE push_notification_queue ADD COLUMN delivered_at TIMESTAMPTZ, ADD COLUMN delivery_error TEXT, ADD COLUMN expo_message_id TEXT;`
  - New `push_rate_limits` table.
  - New or replaced functions (`register_push_token`, `check_push_rate_limit`, `queue_push_notification`) using `CREATE OR REPLACE FUNCTION` in the new file is acceptable, but **do not edit the old file**.

### BLOCKER-2: NotificationCenter has no persistent history strategy
- **Location:** Wave 3 tasks 3.1, 3.2 — `NotificationCenter.tsx` for both apps
- **Issue:** The plan says "uses `expo-notifications` to list delivered notifications". `expo-notifications.getPresentedNotificationsAsync()` only returns notifications **currently displayed** on the device. Once a user dismisses a notification, it is gone. A "Notification Center" UI implies persistent history. Without local persistence or a backend fetch, the component will be empty most of the time.
- **Resolution:** Choose one of:
  1. **Local persistence:** In `_layout.tsx`, inside `addNotificationReceivedListener`, persist each incoming notification to AsyncStorage (`@mobile-*/notification_history`). `NotificationCenter` reads from AsyncStorage. Add "Mark read" / "Clear all" mutations.
  2. **Backend history API:** Add a `user_notifications` table (or query `push_notification_queue` by `user_id`) and expose a tRPC/mobile endpoint. This is heavier but enables cross-device history.
  3. **Clarify scope:** If the goal is only "presented notifications inbox", document the limitation explicitly in the plan and UI (empty state: "No active notifications").

### BLOCKER-3: Staff `signOut` never unregisters push token
- **Location:** `apps/mobile-staff/src/stores/authStore.ts` `signOut`
- **Issue:** Patient `signOut` calls `unregisterDevicePushToken` before signing out. Staff `signOut` does **not**. This means staff push tokens remain active in `push_tokens` after logout, causing ghost notifications. The plan does not list this fix in any wave.
- **Resolution:** Add task to Wave 1 (after 1.4):
  - **1.4b** — Update `apps/mobile-staff/src/stores/authStore.ts` `signOut` to call `unregisterDevicePushToken(accessToken)` before `supabase.auth.signOut()`, mirroring patient pattern.

## Note (observations, risks, missing edge cases)

### NOTE-1: Staff tab bar badge composition is undefined
- **Location:** Wave 3 task 3.5 — `apps/mobile-staff/src/app/(tabs)/_layout.tsx`
- **Issue:** Staff `alerts` tab already renders `<NativeTabs.Trigger.Badge>{alertBadge}</NativeTabs.Trigger.Badge>` from `useAlertBadgeCount()`. Task 3.5 wants to add a notification badge to the same `alerts` tab. Two `<Badge>` children on one `<Trigger>` will cause a React children conflict or last-render-wins behavior.
- **Mitigation:** The `useNotificationBadge()` hook must **sum** the notification count with the existing alert count (or the plan must pick a different tab, e.g., `profile`). Clarify composition logic: `totalBadge = alertCount + notifCount`, capped at "99+".

### NOTE-2: Missing badge-clear on notification tap
- **Location:** Patient and staff `_layout.tsx` deep-link handlers
- **Issue:** When a user taps a notification (cold or warm start), the badge count is not decremented or reset. iOS users expect the badge to clear when they open the app via the notification.
- **Mitigation:** In the `addNotificationResponseReceivedListener` callback (already present), call `resetBadgeCount()` or `setBadgeCountAsync(newCount - 1)` after extracting the deep link.

### NOTE-3: `packages/shared/src/index.ts` barrel export gap
- **Location:** `packages/shared/src/index.ts`
- **Issue:** Current `index.ts` exports `types`, `navigation`, `mobile-ui`. There is no `push/` subdirectory yet. The plan says "update `packages/shared/src/index.ts` export" but doesn't show the exact line. This is trivial, but verify the monorepo build picks up the new export path.

### NOTE-4: `register_push_token` token theft risk not mitigated, only audited
- **Location:** Wave 2 task 2.2
- **Issue:** Adding `previous_user_id` tracks ownership transfer but does **not** prevent a malicious user from registering another user's token and hijacking their notifications. The plan acknowledges this in Risk 2 but the mitigation is insufficient for a production healthcare app (DPDP Act 2023 / HIPAA-adjacent concerns).
- **Mitigation for this phase:** Accept audit-only fix, but add a follow-up item to v0.9 or security backlog: "Require device-proof nonce or signed token registration challenge."

### NOTE-5: Permission re-prompt edge case missing
- **Location:** Wave 1 tasks 1.3, 1.4
- **Issue:** If a user denies permission, `registerDevicePushToken` returns `null`. There is no re-prompt strategy or UI to guide the user to Settings. The plan does not address this.
- **Mitigation:** Not a blocker for v0.8, but add a note to the backlog: "Add 'Enable Notifications' settings row that deep-links to OS Settings when permission is denied."

### NOTE-6: `queue_push_notification` rate-limit integration needs transaction safety
- **Location:** Wave 2 task 2.5
- **Issue:** `queue_push_notification` is a PL/pgSQL function that loops over tokens and inserts rows. If `check_push_rate_limit` is called at the start and returns `false`, the function should exit early. However, if the rate-limit check uses a counter table (`push_rate_limits`), concurrent calls from multiple backend workers could race.
- **Mitigation:** Use `SELECT ... FOR UPDATE` on the rate-limit row, or implement the rate limit in application-layer middleware (Go/Node) where Redis or a memory store is easier to coordinate. For v0.8, document that PostgreSQL-based rate limiting is best-effort.

### NOTE-7: Test coverage gaps
- **Location:** Wave 3 tasks 3.6–3.8
- **Issue:**
  - Task 3.6 lists 4 test cases (granted, denied, undetermined, iOS provisional). Missing: `undetermined` with `ios.status: 2` (ephemeral) should return `false`.
  - Task 3.7 tests `scheduleAppointmentReminder`, `cancelAppointmentReminders`. Missing: reschedule flow (cancel old + schedule new for same appointmentId).
  - Task 3.8 tests `scheduleTaskReminder`. Missing: what if `dueAt` is within the next hour? The reminder should still schedule (or not) — behavior needs to be specified.

### NOTE-8: Staff `notifications.ts` integration point unspecified
- **Location:** Wave 1 task 1.7
- **Issue:** The plan creates `apps/mobile-staff/src/lib/notifications.ts` with `scheduleTaskReminder`, but does not specify which staff screen or component will call it. Without a caller, the module is dead code.
- **Mitigation:** Either add a task to wire it into a task detail screen, or accept that the module is a library utility and document that screen integration is out of scope for this phase.

---

**Overall verdict:** The plan is well-structured and covers the stated requirements. The three blockers above must be addressed before execution starts. After fixes, the plan is ready for implementation.
