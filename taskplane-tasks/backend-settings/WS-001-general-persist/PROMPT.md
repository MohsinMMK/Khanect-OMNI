# WS-001: General Settings Persistence

## Mission

Replace localStorage-only General settings (language, timezone) with backend persistence. Create a `user_settings` table in Supabase, wire server functions, and update the General settings tab to use `useQuery`/`useMutation` instead of `useAdminSetting`.

**Why:** General settings currently use `useAdminSetting` which stores in localStorage only. Settings don't persist across devices or sessions.

## Complexity Assessment

- **Blast radius:** 2 (new DB table, new server functions, modifies settings page)
- **Pattern novelty:** 1 (follows existing `settings.ts` server function pattern)
- **Security:** 1 (RLS policies, tenant isolation)
- **Reversibility:** 1 (DB migration)
- **Score:** 5 → **Review Level: L2 (Plan + Code review)**
- **Size:** M (2–4 hours)

## Dependencies

- **Task:** None
- **External:** Supabase migration runner

## Context to Read First

1. `apps/web-vite/app/routes/_authenticated._admin.settings.tsx` — current General section
2. `apps/web-vite/app/lib/server-fns/settings.ts` — existing server function pattern
3. `apps/web-vite/app/lib/server/settings-data.ts` — data helper pattern
4. `packages/data-layer/src/contracts/tenant.ts` — Valibot schema pattern
5. `supabase/migrations/20260201042552_002_profiles.sql` — migration style

## File Scope

- New: `supabase/migrations/20260505000001_user_settings.sql`
- New: `apps/web-vite/app/lib/server-fns/user-settings.ts`
- New: `apps/web-vite/app/lib/server/user-settings-data.ts`
- New: `apps/web-vite/app/components/settings/GeneralSettings.tsx`
- Modify: `apps/web-vite/app/routes/_authenticated._admin.settings.tsx`

## Steps

### Step 1: Database Migration
**Status:** ⬜ Not Started

- [ ] Create `supabase/migrations/20260505000001_user_settings.sql`
  - `user_settings` table with: `id`, `user_id`, `tenant_id`, `language`, `timezone`, `updated_at`
  - RLS policies: SELECT, UPDATE, INSERT for own user
  - Default values: `language = 'en'`, `timezone = 'Asia/Kolkata'`
  - Index on `tenant_id`

### Step 2: Server Functions
**Status:** ⬜ Not Started

- [ ] Create `apps/web-vite/app/lib/server/user-settings-data.ts`
  - `fetchUserSettings({ userId, tenantId })` → returns settings row or defaults
  - `updateUserSettings({ userId, tenantId, data })` → upserts settings
- [ ] Create `apps/web-vite/app/lib/server-fns/user-settings.ts`
  - `getUserSettingsServerFn` (GET) with `jwtInterceptorMiddleware` + `tenantFunctionMiddleware`
  - `updateUserSettingsServerFn` (POST) with same middleware + authorization
  - Valibot schema for input validation

### Step 3: GeneralSettings Component
**Status:** ⬜ Not Started

- [ ] Create `apps/web-vite/app/components/settings/GeneralSettings.tsx`
  - `useQuery` with `getUserSettingsServerFn`
  - `useMutation` with `updateUserSettingsServerFn`
  - Form with `useAppForm` + Valibot schema
  - Language select: English, Hindi, Telugu
  - Timezone select: IST, GST, UTC
  - Save button with loading state
  - Toast confirmation on save
  - Remove `useAdminSetting` calls

### Step 4: Wire into Settings Page
**Status:** ⬜ Not Started

- [ ] Modify `_authenticated._admin.settings.tsx`
  - Replace inline `GeneralSettings` with new component
  - Remove localStorage-based General section

### Step 5: Verification
**Status:** ⬜ Not Started

- [ ] Run migration: `supabase db push` or `supabase migration up`
- [ ] Verify RLS with test query
- [ ] Run `cd apps/web-vite && pnpm exec vp lint`
- [ ] Run `cd apps/web-vite && pnpm exec tsc --noEmit`
- [ ] Run `cd apps/web-vite && pnpm exec vp test --run`
- [ ] Run `cd apps/web-vite && pnpm exec vp build`

## Do NOT

- Do NOT use `useAdminSetting` or localStorage for General settings
- Do NOT skip RLS policies on the new table
- Do NOT add columns for notifications/reminders/integrations (those go in WS-002/003/004)
- Do NOT modify the appearance tab (client-only is correct)

## Must Update

- `supabase/migrations/20260505000001_user_settings.sql`
- `apps/web-vite/app/lib/server-fns/user-settings.ts`
- `apps/web-vite/app/lib/server/user-settings-data.ts`
- `apps/web-vite/app/components/settings/GeneralSettings.tsx`

## Git Commit Convention

```
feat(settings): persist general settings to backend

WS-001
```

---

## Amendments

