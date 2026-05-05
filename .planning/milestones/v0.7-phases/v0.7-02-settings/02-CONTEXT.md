# Phase 02 Context: Settings Hardening

**Phase:** 02 — Settings Hardening  
**Milestone:** v0.7 — Feature Velocity Sprint  
**Created:** 2026-05-05  
**Status:** Ready for execution

---

## Scope

Replace all "Coming Soon" placeholders and localStorage-only settings with backend-persistent, validated forms. Every settings tab must read from and write to Supabase with proper tenant isolation.

---

## Current State

The settings page (`_authenticated._admin.settings.tsx`) has 7 tabs:

| Tab | Current State | Backend Status |
|-----|--------------|----------------|
| Account | Functional — reads/writes `full_name` to `profiles` table | ✅ Backend exists |
| General | Placeholder — language/timezone use `useAdminSetting` (localStorage) | ❌ No backend |
| Appearance | Functional — theme/accent/font use `useTheme` (localStorage) | ✅ Client-only, acceptable |
| Notifications | Placeholder — toggles use `useAdminSetting` (localStorage) | ❌ No backend |
| Reminders | Placeholder — dropdowns use `useAdminSetting` (localStorage) | ❌ No backend |
| Integrations | Placeholder — webhook URL/API key use `useAdminSetting` (localStorage) | ❌ No backend |
| Upgrade | Placeholder — static Pro plan comparison | ❌ Static, acceptable for v0.7 |

**Database Schema:**

```sql
-- profiles table (exists)
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id),
    tenant_id UUID REFERENCES public.tenants(id) NOT NULL,
    full_name TEXT,
    role TEXT DEFAULT 'staff',
    is_super_admin BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT now()
);
```

No `user_settings` or `preferences` table exists. All non-profile settings are localStorage-only.

---

## Source of Truth

| Doc | Purpose |
|-----|---------|
| `apps/web-vite/app/routes/_authenticated._admin.settings.tsx` | Current settings page implementation |
| `apps/web-vite/app/lib/server-fns/settings.ts` | Existing profile server functions |
| `apps/web-vite/app/lib/server/settings-data.ts` | Profile data helpers |
| `packages/data-layer/src/contracts/tenant.ts` | `UpdateProfileInputSchema` |
| `docs/20-design/10-shadcn-compliance.md` | Form composition rules |

---

## Key Decisions

1. **New `user_settings` table** — cleaner than adding columns to `profiles`. One row per user, JSONB for extensibility.
2. **Appearance stays client-only** — theme/accent/font are personal UI preferences, not operational data. No backend needed.
3. **Upgrade tab stays static** — billing/plan management is a v0.8+ feature.
4. **All server functions use existing middleware pattern** — `jwtInterceptorMiddleware` → `tenantFunctionMiddleware` → `createAuthorizationMiddleware`.
5. **Form validation uses Valibot** — same pattern as `UpdateProfileInputSchema`.

---

## Risk Register

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Database migration needed for user_settings | High | Create migration in `supabase/migrations/`. Add RLS policy. |
| Form hook pattern inconsistency | Medium | Reuse existing `useAppForm` + `FieldGroup` + `Field` pattern. |
| Settings page file is large (~800 lines) | Medium | Extract each tab into `components/settings/` sub-components. |
| Server function auth middleware drift | Low | Copy pattern exactly from `settings.ts`. |

---

## Database Migration (Required)

```sql
-- supabase/migrations/20260505000001_user_settings.sql
CREATE TABLE public.user_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    tenant_id UUID REFERENCES public.tenants(id) NOT NULL,
    language TEXT DEFAULT 'en',
    timezone TEXT DEFAULT 'Asia/Kolkata',
    notification_email_appointments BOOLEAN DEFAULT true,
    notification_email_billing BOOLEAN DEFAULT true,
    notification_email_alerts BOOLEAN DEFAULT false,
    notification_push_appointments BOOLEAN DEFAULT true,
    notification_push_alerts BOOLEAN DEFAULT true,
    reminder_appointment_hours INTEGER DEFAULT 24,
    reminder_medication_hours INTEGER DEFAULT 12,
    reminder_task_hours INTEGER DEFAULT 2,
    integration_webhook_url TEXT,
    integration_webhook_enabled BOOLEAN DEFAULT false,
    integration_api_key TEXT,
    avatar_url TEXT,
    updated_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(user_id, tenant_id)
);

CREATE INDEX idx_user_settings_tenant ON public.user_settings(tenant_id);

ALTER TABLE public.user_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own settings" ON public.user_settings
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own settings" ON public.user_settings
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own settings" ON public.user_settings
    FOR INSERT WITH CHECK (auth.uid() = user_id);
```

---

## Server Function Pattern

All new server functions follow this exact pattern:

```ts
import { createServerFn } from "@tanstack/react-start";
import * as v from "valibot";
import {
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  createAuthorizationMiddleware,
  type TenantFunctionContext,
} from "./middleware";

export const getUserSettingsServerFn = createServerFn({ method: "GET" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .handler(async ({ context }) => {
    const ctx = context as TenantFunctionContext;
    return fetchUserSettings({ userId: ctx.userId, tenantId: ctx.tenantId });
  });

export const updateUserSettingsServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "settings.write",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(UpdateSettingsSchema, input))
  .handler(async ({ context, data }) => {
    const ctx = context as TenantFunctionContext;
    return updateUserSettings({ userId: ctx.userId, tenantId: ctx.tenantId, data });
  });
```
