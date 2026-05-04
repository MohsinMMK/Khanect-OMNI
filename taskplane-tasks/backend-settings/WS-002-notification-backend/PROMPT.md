# WS-002: Notification Preferences Backend

## Mission

Replace localStorage-only notification toggles with backend persistence in the `user_settings` table. The Notifications tab in Settings must read/write email and push notification preferences to Supabase.

**Why:** Notification preferences currently use `useAdminSetting` (localStorage). They don't sync across devices.

## Complexity Assessment

- **Blast radius:** 1 (extends existing `user_settings` table, single component)
- **Pattern novelty:** 0 (follows WS-001 exactly)
- **Security:** 0 (RLS already in place)
- **Reversibility:** 0 (extends existing table)
- **Score:** 1 → **Review Level: L0 (None)**
- **Size:** S–M (1–3 hours)

## Dependencies

- **Task:** WS-001 (user_settings table must exist)
- **External:** None

## Context to Read First

1. `apps/web-vite/app/routes/_authenticated._admin.settings.tsx` — current Notifications section
2. `apps/web-vite/app/lib/server-fns/user-settings.ts` (created in WS-001)
3. `apps/web-vite/app/lib/server/user-settings-data.ts` (created in WS-001)

## File Scope

- Modify: `apps/web-vite/app/components/settings/NotificationSettings.tsx` (new, replaces inline)
- Modify: `apps/web-vite/app/lib/server-fns/user-settings.ts` (extend with notification fields)
- Modify: `apps/web-vite/app/lib/server/user-settings-data.ts` (extend with notification fields)
- Modify: `apps/web-vite/app/routes/_authenticated._admin.settings.tsx`

## Steps

### Step 1: Extend user_settings Table
**Status:** ⬜ Not Started

- [ ] Add columns to `user_settings` table:
  - `notification_email_appointments BOOLEAN DEFAULT true`
  - `notification_email_billing BOOLEAN DEFAULT true`
  - `notification_email_alerts BOOLEAN DEFAULT false`
  - `notification_push_appointments BOOLEAN DEFAULT true`
  - `notification_push_alerts BOOLEAN DEFAULT true`
- [ ] Create migration: `supabase/migrations/20260505000002_user_settings_notifications.sql`

### Step 2: Extend Server Functions
**Status:** ⬜ Not Started

- [ ] Update `user-settings-data.ts` to include notification fields
- [ ] Update `user-settings.ts` server functions to accept notification fields
- [ ] Update Valibot schema to include notification fields

### Step 3: Create NotificationSettings Component
**Status:** ⬜ Not Started

- [ ] Create `apps/web-vite/app/components/settings/NotificationSettings.tsx`
  - `useQuery` to load settings
  - `useMutation` for each toggle
  - Email section: Appointments, Billing, System Alerts toggles
  - Push section: Appointments, System Alerts toggles
  - Each toggle saves immediately on change (no separate save button)
  - Toast confirmation
  - Loading state from query

### Step 4: Wire into Settings Page
**Status:** ⬜ Not Started

- [ ] Replace inline `NotificationSettings` in settings route with new component

### Step 5: Verification
**Status:** ⬜ Not Started

- [ ] Run migration
- [ ] Lint, typecheck, test, build

## Do NOT

- Do NOT create a separate table for notifications
- Do NOT modify email/push toggle UI layout (keep existing structure)
- Do NOT skip immediate-save behavior (each toggle should save)

## Git Commit Convention

```
feat(settings): persist notification preferences to backend

WS-002
```

---

## Amendments

