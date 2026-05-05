# Phase 02 Plan: Settings Hardening

**Phase:** 02 — Settings Hardening  
**Milestone:** v0.7 — Feature Velocity Sprint  
**Created:** 2026-05-05  
**Status:** Ready for execution

---

## Requirements (from ROADMAP.md)

| ID | Requirement | Priority | Review Level |
|----|-------------|----------|--------------|
| WS-001 | General Settings persistence — language and timezone saved to backend profile | High | L1 |
| WS-002 | Notification Preferences backend — read/write email/push preferences to Supabase | High | L1 |
| WS-003 | Reminder Settings backend — appointment/medication/task reminder hours persisted | Medium | L1 |
| WS-004 | Integration Settings validation — webhook URL validation, API key masking, test ping | Medium | L2 |
| WS-005 | Profile Settings backend — full name, email, avatar upload via server functions | High | L2 |

---

## Task Breakdown

### Task 1: WS-001 — General Settings Persistence
**Files:**
- New: `apps/web-vite/app/components/settings/GeneralSettings.tsx`
- New: `apps/web-vite/app/lib/server-fns/user-settings.ts` (extends settings.ts)
- New: `apps/web-vite/app/lib/server/user-settings-data.ts`
- Modify: `apps/web-vite/app/routes/_authenticated._admin.settings.tsx`
- Modify: `supabase/migrations/` (new migration for `user_settings` table)

**What:** Replace localStorage-only General settings with backend persistence.

**Steps:**
1. Create database migration for `user_settings` table (see CONTEXT.md for schema)
2. Create `user-settings-data.ts` with `fetchUserSettings` and `updateUserSettings`
3. Create `user-settings.ts` server functions (`getUserSettingsServerFn`, `updateUserSettingsServerFn`)
4. Create `GeneralSettings.tsx` component
   - `useQuery` to load settings from backend
   - `useMutation` to save settings
   - Form with `useAppForm` + Valibot schema
   - Language select (en, hi, te) — persisted to backend
   - Timezone select (Asia/Kolkata, Asia/Dubai, UTC) — persisted to backend
   - Toast confirmation on save
5. Wire into Settings page (replace placeholder General section)
6. Add tests

**Depends on:** Database migration (must run first)

---

### Task 2: WS-002 — Notification Preferences Backend
**Files:**
- New: `apps/web-vite/app/components/settings/NotificationSettings.tsx`
- Modify: `apps/web-vite/app/lib/server-fns/user-settings.ts`
- Modify: `apps/web-vite/app/lib/server/user-settings-data.ts`
- Modify: `apps/web-vite/app/routes/_authenticated._admin.settings.tsx`

**What:** Replace localStorage-only notification toggles with backend persistence.

**Steps:**
1. Extend `user_settings` schema with notification columns (if not in WS-001 migration)
2. Extend server functions with notification update
3. Create `NotificationSettings.tsx`
   - Email toggles: Appointments, Billing, System Alerts
   - Push toggles: Appointments, System Alerts
   - Each toggle uses `Switch` + `useMutation`
   - Toast confirmation on change
   - Loading state from query
4. Wire into Settings page (replace placeholder Notifications section)
5. Add tests

**Depends on:** WS-001 (shared server functions)

---

### Task 3: WS-003 — Reminder Settings Backend
**Files:**
- New: `apps/web-vite/app/components/settings/ReminderSettings.tsx`
- Modify: `apps/web-vite/app/lib/server-fns/user-settings.ts`
- Modify: `apps/web-vite/app/lib/server/user-settings-data.ts`
- Modify: `apps/web-vite/app/routes/_authenticated._admin.settings.tsx`

**What:** Replace localStorage-only reminder dropdowns with backend persistence.

**Steps:**
1. Extend `user_settings` schema with reminder columns (if not in WS-001 migration)
2. Extend server functions with reminder update
3. Create `ReminderSettings.tsx`
   - Appointment reminders: 1/2/6/12/24/48 hours
   - Medication reminders: 1/2/6/12/24 hours
   - Task due reminders: 1/2/4/8 hours
   - Each uses `Select` component + `useMutation`
   - Toast confirmation on change
4. Wire into Settings page (replace placeholder Reminders section)
5. Add tests

**Depends on:** WS-001

---

### Task 4: WS-004 — Integration Settings Validation
**Files:**
- New: `apps/web-vite/app/components/settings/IntegrationSettings.tsx`
- Modify: `apps/web-vite/app/lib/server-fns/user-settings.ts`
- Modify: `apps/web-vite/app/lib/server/user-settings-data.ts`
- Modify: `apps/web-vite/app/routes/_authenticated._admin.settings.tsx`

**What:** Replace localStorage-only integration fields with validated backend persistence + test ping.

**Steps:**
1. Extend `user_settings` schema with integration columns (if not in WS-001 migration)
2. Extend server functions with integration update
3. Create `IntegrationSettings.tsx`
   - Webhook toggle + URL input with validation (must be HTTPS)
   - API key input with masking (password type)
   - "Test Webhook" button that pings the URL
     - Show success/error toast
     - Use `fetch` with timeout
   - Form validation: URL must be valid HTTPS
4. Wire into Settings page (replace placeholder Integrations section)
5. Add tests

**Review Level:** L2 (validation logic, security considerations)

---

### Task 5: WS-005 — Profile Settings Backend (Avatar + Email)
**Files:**
- New: `apps/web-vite/app/components/settings/AccountSettings.tsx`
- Modify: `apps/web-vite/app/lib/server-fns/settings.ts`
- Modify: `apps/web-vite/app/lib/server/settings-data.ts`
- Modify: `apps/web-vite/app/routes/_authenticated._admin.settings.tsx`

**What:** Extend profile settings with avatar upload and email display.

**Steps:**
1. Add `avatar_url` to `profiles` table (if not already)
2. Extend `fetchUserProfile` to return `email` and `avatar_url`
3. Extend `updateUserProfile` to accept avatar
4. Create `AccountSettings.tsx`
   - Avatar display (with fallback initials)
   - Avatar upload (file input → Supabase Storage)
   - Full name field (existing)
   - Email field (read-only display)
   - Save button with loading state
5. Wire into Settings page (replace inline AccountSettings)
6. Add tests

**Review Level:** L2 (file upload, storage, RLS)

---

## Dependency Graph

```
WS-001 (DB migration + General) ──┬──► WS-002 (Notifications)
                                  ├──► WS-003 (Reminders)
                                  ├──► WS-004 (Integrations)
                                  └──► WS-005 (Profile — uses profiles table, independent)
```

**Wave 1 (serial, 1 lane):** WS-001 (DB migration must complete first)  
**Wave 2 (parallel, 3 lanes):** WS-002, WS-003, WS-004 (share server functions)  
**Wave 3 (parallel, 1 lane):** WS-005 (independent, but L2 review)

---

## Verification Checklist

- [ ] WS-001: Language and timezone persist across sessions
- [ ] WS-002: Notification toggles persist and reflect in UI
- [ ] WS-003: Reminder hours persist and reflect in UI
- [ ] WS-004: Webhook URL validates, test ping works, API key masks
- [ ] WS-005: Avatar uploads and displays, email shows, name updates
- [ ] All settings tabs use `useAppForm` + Valibot validation
- [ ] All settings use `FieldGroup` + `Field` composition
- [ ] Toast confirmations on all saves
- [ ] Loading states during queries/mutations
- [ ] Lint passes
- [ ] TypeScript compiles
- [ ] Tests pass
- [ ] Build succeeds

---

## Notes

- All 5 tasks share `user_settings` table — WS-001 creates it, others extend
- If migration is already applied in WS-001, subsequent tasks just add columns
- Settings page component is inline and ~800 lines — consider extracting each tab to `components/settings/` subdirectory
- Avatar upload uses Supabase Storage bucket — verify bucket exists and RLS is configured
- Email is read-only because it comes from `auth.users` table, not `profiles`
