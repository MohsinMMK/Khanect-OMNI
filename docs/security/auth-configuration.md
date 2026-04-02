# Authentication Configuration Guide

This document reflects the live auth configuration for the current codebase:
web in `apps/web-vite`, mobile in Expo, and backend auth in `services/backend`.

## Overview

Supabase Auth is the identity provider. The browser app uses Supabase client sessions, the mobile apps persist sessions in secure storage, and the Go backend validates JWTs and exposes auth gateway endpoints.

## Web Application

Canonical web env vars are `VITE_*`:

```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_API_URL=https://api.khanect.health/v1
VITE_SITE_URL=https://khanect.health
```

The live config loader still accepts compatibility aliases for older deploys:

- `SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `API_URL`
- `NEXT_PUBLIC_API_URL`
- `SITE_URL`
- `NEXT_PUBLIC_SITE_URL`

What the code actually uses:

- `apps/web-vite/app/lib/supabase/client.ts` and `apps/web-vite/app/lib/supabase/server.ts` read `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
- Protected web routes are guarded in TanStack Router `beforeLoad` hooks, not in a legacy Next.js middleware layer.
- Login and signup are public route-level screens that call Supabase directly.

### Runtime deployment

The web runtime consumes Kubernetes secrets, not ad hoc VPS files:

- `web-env` is the namespace-local runtime secret for the web deployment.
- The deploy workflow patches `web-env` before rollout so the runtime values match the build-time values.
- `supabase-jwt` remains the source of truth for the live public Supabase anon key used by deploy automation.

Do not treat `NEXT_PUBLIC_*` as the canonical public contract for this app. Those names are only compatibility aliases.

## Mobile Applications

The Expo apps use public Expo env vars:

```bash
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
EXPO_PUBLIC_API_URL=https://api.khanect.health/v1
```

The mobile clients persist auth state with `expo-secure-store` and refresh sessions automatically.

## Backend Auth

The live auth middleware validates bearer JWTs with:

```bash
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_JWT_SECRET=your-jwt-secret
```

The backend auth surface exposes:

- `/auth/health`
- `/auth/verify`
- `/auth/refresh`
- `/auth/revoke`
- `/auth/me`

The Go auth code also carries a `SupabaseAnonKey` field in some service config paths, but JWT validation itself is driven by the Supabase URL and JWT secret.

## Supabase Claim Shape

The live auth flow relies on standard Supabase claims plus app metadata:

- `sub`
- `email`
- `aud`
- `iss`
- `exp`
- `iat`
- `jti` when present
- `app_metadata.role`
- `app_metadata.tenant_id`
- `app_metadata.is_super_admin`

Those metadata values are used to derive tenant context and platform access in the web and backend layers.

## Supabase Auth Settings

Recommended settings in Supabase Auth:

- Site URL: `https://khanect.health`
- Redirect URLs:
  - `https://khanect.health/auth/callback`
  - `khanect://auth/callback`
- Token expiry: 1 hour
- Email confirmations: enabled in production

## Security Notes

- Backend audit logging is implemented across the Go domain services.
- OpenFGA authorization is present in code but remains disabled unless configured with the required `OPENFGA_*` environment variables.
- The web auth flow should not be documented as a separate `apps/web` Next.js app; that surface was removed.

## Troubleshooting

- If the web app cannot resolve Supabase config, check `web-env` first and then the compatibility aliases in `apps/web-vite/app/lib/config/runtime-shared.ts`.
- If backend auth returns unauthorized, verify `SUPABASE_URL` and `SUPABASE_JWT_SECRET`.
- If mobile sign-in fails, check `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`, and device secure storage support.

## Related Documents

- [Replay Protection](./replay-protection.md)
- [Tenant Isolation](./tenant-isolation.md)
- [Secret Management](./SECRET-MANAGEMENT.md)
