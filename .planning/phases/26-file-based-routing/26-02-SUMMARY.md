# Plan 26-02 Summary: Auth Routes + Root Index

## Overview
Migrated auth routes (login, signup, consent) and root index to TanStack Start file-based routing.

## Completed Tasks

### Task 1: Auth Layout and Routes
**Files Created/Modified:**
- `apps/web-vite/app/routes/_auth.tsx` - Updated with centered card layout, AuthSkeleton pending component
- `apps/web-vite/app/routes/_auth.login.tsx` - Route config (lazy-loaded)
- `apps/web-vite/app/routes/_auth.login.lazy.tsx` - Login form with Supabase auth
- `apps/web-vite/app/routes/_auth.signup.tsx` - Route config (new, lazy-loaded)
- `apps/web-vite/app/routes/_auth.signup.lazy.tsx` - Signup form with tenant selection (new)
- `apps/web-vite/app/routes/_auth.consent.$id.tsx` - Route config with Valibot UUID validation (new)
- `apps/web-vite/app/routes/_auth.consent.$id.lazy.tsx` - ABDM consent approval UI (new)

**Key Features:**
- Auth layout uses centered card shell per UI spec (`max-w-sm`, `rounded-3xl`, `bg-card`, `shadow-soft`)
- Login form with email/password, tenant detection, role-based redirect
- Signup form with full name, email, password, and organization selection
- Consent route validates `$id` param with Valibot UUID schema
- All lazy-loaded routes use `.lazy.tsx` pattern per code-splitting guidelines

### Task 2: Root Index Redirect
**Files Modified:**
- `apps/web-vite/app/routes/index.tsx` - Session-aware redirect logic

**Behavior:**
- Authenticated super admins → `/platform`
- Authenticated operational roles → `/dashboard`
- Unauthenticated users → `/login`
- Component returns `null` - never renders, always redirects

## Commits
1. `e986802` - Task 1: auth layout, login/signup/consent routes with Valibot validation
2. `7237518` - Task 2: root index with session-aware redirect
3. `01f8f5b` - Fix: regenerate route tree and fix type issues

## Verification
- [x] Auth layout renders centered card shell matching UI spec
- [x] Login, signup, consent routes exist and use TanStack file-based routing
- [x] Consent route validates dynamic `$id` param with Valibot
- [x] Root index always redirects — never renders
- [x] Route tree regenerated with new routes

## Pre-existing Issues (Not Introduced by This Plan)
- Platform routes have type errors (unrelated to auth migration)
- data-layer runtime.test.ts has pre-existing type issues

## Next Steps
Plan 26-03a: Admin leaf routes (patients, staff) with data-layer contracts
