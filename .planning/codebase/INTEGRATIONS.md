# External Integrations

**Analysis Date:** 2026-02-07

## APIs & External Services

**Payment Processing:**
- None configured

**Email/SMS:**
- None configured

**External APIs:**
- None configured (all data is hardcoded mock data)

## Data Storage

**Databases:**
- Supabase PostgreSQL - Primary data store (Mina Database)
  - Connection: via `NEXT_PUBLIC_SUPABASE_URL` env var
  - Client: `@supabase/supabase-js` ^2.93.3
  - Browser client: `src/lib/supabase/client.ts` (uses `createBrowserClient` from `@supabase/ssr`)
  - Server client: `src/lib/supabase/server.ts` (uses `createServerClient` from `@supabase/ssr` with cookie handling)
  - Tables: `tenants`, `profiles` (with RLS policies)
  - Migrations: SQL files in project docs (`001_tenants.sql`, `002_profiles.sql`, `003_helper_functions.sql`)
  - Note: Only auth and tenant data is fetched from Supabase; all dashboard/clinical data is mock

**File Storage:**
- None configured (no Supabase Storage buckets in use)

**Caching:**
- None

## Authentication & Identity

**Auth Provider:**
- Supabase Auth - Email/password authentication
  - Implementation: `@supabase/ssr` with cookie-based session management
  - Token storage: httpOnly cookies (managed by Supabase SSR helpers)
  - Session management: Auto-refresh via `src/proxy.ts` middleware
  - Profile creation: Database trigger auto-creates profile row on signup

**OAuth Integrations:**
- None configured (only email/password)

**Auth Flow Files:**
- Login: `src/app/(auth)/login/page.tsx`
- Signup: `src/app/(auth)/signup/page.tsx`
- Callback: `src/app/auth/callback/route.ts`
- Middleware: `src/proxy.ts`
- Context: `src/context/TenantContext.tsx`

## Monitoring & Observability

**Error Tracking:**
- None (console.error only)

**Analytics:**
- None

**Logs:**
- stdout/stderr only (console.log, console.error)

## CI/CD & Deployment

**Hosting:**
- Not explicitly configured (Vercel-ready via Next.js)
- No deployment configuration files (no `vercel.json`, no Dockerfile)

**CI Pipeline:**
- None configured (no `.github/workflows/`, no CI config files)

## Environment Configuration

**Development:**
- Required env vars: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Secrets location: `.env.local` (gitignored)
- No `.env.example` template
- No mock services needed (all dashboard data is hardcoded in components)

**Staging:**
- Not configured

**Production:**
- Not configured (no deployment setup)

## Images & CDN

**Unsplash:**
- Configured in `next.config.ts` as remote image pattern
- Domains: `images.unsplash.com`, `plus.unsplash.com`
- Used for: Avatar images, patient photos in mock data

**Google Fonts:**
- Inter font loaded via `next/font/google` in `src/app/layout.tsx`
- Weights: 400, 500, 600, 700

## Webhooks & Callbacks

**Incoming:**
- Supabase Auth callback: `src/app/auth/callback/route.ts`
  - Exchanges auth code for session via `exchangeCodeForSession()`
  - Redirects to `/dashboard` on success

**Outgoing:**
- None

---

*Integration audit: 2026-02-07*
*Update when adding/removing external services*
