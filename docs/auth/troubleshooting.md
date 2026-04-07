# Auth Troubleshooting Runbook

## Overview

This runbook is for the live auth stack:

- Web: `apps/web-vite`
- Mobile: `apps/mobile-patient` and `apps/mobile-staff`
- Backend: `services/backend/auth`

If a symptom mentions `apps/web`, `proxy.ts`, or the old tRPC request boundary, the documentation is stale.

## Quick Diagnostic Checklist

- Is the browser session present in Supabase?
- Does the user have a `profiles` row with `tenant_id`, `role`, and `is_super_admin`?
- Does the tenant row exist in `tenants`?
- Are `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` set for web-vite?
- Are `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` set for mobile?
- Is the backend receiving a bearer token, and is it expired?
- Is the route being blocked by `beforeLoad` or by `tenantFunctionMiddleware`?
- Is OpenFGA configured, or is the code falling back to allow-all behavior?

## 1. `/` or `/login` behaves incorrectly

**Expected behavior**

- `/` is a public landing page with a Login button.
- `/login` always renders the email/password form — it does not auto-redirect.
- After successful sign-in, the user is routed to `/platform` (super admins) or `/dashboard` (regular users).

**If the login form does not appear**

- Check [`apps/web-vite/app/routes/_auth.login.lazy.tsx`](../../apps/web-vite/app/routes/_auth.login.lazy.tsx) for any redirect logic that may have been re-introduced.
- Check the `_auth.tsx` layout renders the `<Outlet />` correctly.

**If sign-in succeeds but routes to the wrong place**

- Confirm `profiles.is_super_admin` is correct for the account.
- Check `getAuthenticatedHomePath()` in [`apps/web-vite/app/lib/auth/login-flow.ts`](../../apps/web-vite/app/lib/auth/login-flow.ts).
- Confirm the user has a matching `tenants` row.

## 2. Web server functions return `Unauthorized: No active session or valid token`

This usually comes from [`apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts`](../../apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts).

**Check**

- Does the request include the `Authorization` header with a valid JWT?
- Is `jwtInterceptorMiddleware` included as the **first** middleware in the server function?
- Are the web Supabase env vars present?
- Can `supabase.auth.getUser()` resolve the current user?
- Does the user have a `profiles` row with both `tenant_id` and `role`?
- For **SSR issues**: Are you using `useSuspenseQuery` without `enabled: typeof window !== 'undefined'`? This causes SSR auth failures because JWT interceptor only runs on client.

**Typical fix**

- Ensure all server functions use: `.middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])`
- For data fetching in components, use `useQuery` with `enabled: typeof window !== 'undefined'` instead of `useSuspenseQuery` to skip SSR:
  ```typescript
  const { data } = useQuery({
    ...queryOptions,
    enabled: typeof window !== 'undefined', // Skip SSR, fetch only on client
  });
  ```
- Re-check the Supabase browser login state.
- Fix the `profiles` row.
- Fix the `tenants` row if the profile references a missing tenant.

## 3. Token expired

The backend emits expired-token responses through [`services/backend/auth/errors.go`](../../services/backend/auth/errors.go). Expired responses can include `X-Token-Expired: true`.

**Check**

- Has the access token expired?
- Does a refresh token still exist?
- Does `/auth/refresh` succeed?

**Fix**

- Web: let the browser re-authenticate through Supabase session handling.
- Mobile: call `refreshSession()` and retry once.
- Backend/client integration: refresh the token and retry the original request once.

## 4. Invalid signature, issuer, or claims

These are backend JWT validation failures from [`services/backend/auth/verifier.go`](../../services/backend/auth/verifier.go) and [`services/backend/auth/errors.go`](../../services/backend/auth/errors.go).

**Check**

- Does the token issuer match the Supabase project?
- Does the audience match the expected value?
- Is the token from the wrong Supabase project?
- Is the token missing `jti` or other required claims?

**Fix**

- Re-authenticate the user.
- Verify the backend is pointed at the correct Supabase URL and JWT secret.

## 5. Replay detected

Replay protection exists in backend code and is keyed by `jti`.

**Check**

- Was the same token used twice?
- Did the token service or replay cache restart?
- Are you seeing repeated `replay_detected` events in logs or metrics?

**Fix**

- Force sign-out and re-authentication.
- Revoke the affected session if the backend path supports it.
- Treat repeated replay events as a security incident.

## 6. Super admin cannot reach `/platform`

The web platform route is gated in [`apps/web-vite/app/routes/_platform.tsx`](../../apps/web-vite/app/routes/_platform.tsx).

**Check**

- Does `profiles.is_super_admin` equal `true`?
- Did `getBrowserTenantSession()` resolve the correct profile?
- Is the profile row pointing at the right tenant and user?

**Fix**

- Correct the profile row.
- Re-sign in so the browser session picks up the latest profile state.

## 7. OpenFGA or authorization behaves differently than expected

OpenFGA is configured through web-vite auth helpers, but the effective mode matters.

**Check**

- Is the code running in `disabled`, `shadow`, or `enforce` mode?
- Are the OpenFGA env vars present?
- Is the authorization check called from route middleware or a server function middleware?

**Fix**

- If OpenFGA is unconfigured, expect fallback allow behavior.
- If you need blocking behavior, confirm the service is actually running with the right config.

## 8. Mobile auth or token storage looks broken

Mobile auth uses Supabase plus `expo-secure-store`.

**Check**

- Can `getSession()` return a session?
- Does `onAuthStateChange` fire after sign-in?
- Are the secure-store keys present?
- Did `refreshSession()` return a new token pair?

**Fix**

- Clear stale secure-store entries.
- Sign out and sign back in.
- Verify the mobile Supabase env vars.

## 9. Backend auth endpoint failures

The backend auth service exposes `/auth/verify`, `/auth/refresh`, `/auth/revoke`, `/auth/me`, and `/auth/health`.

**Check**

- Is the bearer token present?
- Is the request hitting the intended Encore service?
- Is `UserContext` being injected by the middleware?

**Fix**

- Verify the bearer token format.
- Verify the backend is using the right Supabase URL and JWT secret.
- Re-authenticate if the token or refresh token is stale.

## 10. CORS errors on login or API calls from local dev

**Symptoms**

- Browser console shows `Cross-Origin Request Blocked` for `https://db.khanect.com/auth/v1/token` or `https://db.khanect.com/rest/v1/...`.
- Error messages reference specific headers not allowed (e.g., `x-supabase-api-version`, `accept-profile`).
- Login form shows "NetworkError when attempting to fetch resource."

**Check**

1. Can you reach `https://db.khanect.com/auth/v1/health` from your browser? If not, the issue is connectivity, not CORS — see section 11.
2. Is your local dev origin (`http://localhost:3000` or `http://127.0.0.1:3000`) listed in the Kong CORS config?
3. Are all required headers allowed in the Kong CORS plugin? The Supabase JS client sends: `apikey`, `authorization`, `content-type`, `x-client-info`, `x-supabase-api-version`, `accept-profile`, `content-profile`, `prefer`, `range`.

**Fix**

- The Kong CORS config lives in ConfigMap `kong-config` in the `supabase` namespace on DOKS. See [`docs/operations/supabase-kong-cors.md`](../operations/supabase-kong-cors.md) for the full config and how to update it.
- After updating, restart Kong: `kubectl -n supabase rollout restart deployment kong`.

## 11. Supabase completely unreachable (connection timeout)

**Symptoms**

- `curl https://db.khanect.com/auth/v1/health` times out.
- All ingresses (`db.khanect.com`, `api.khanect.com`, `omni-staging.khanect.com`) are down.
- Browser shows `Status code: (null)` in CORS errors (indicates network failure, not header mismatch).

**Check**

1. Is the ingress-nginx-controller service type `LoadBalancer`?
   ```bash
   kubectl -n ingress-nginx get svc ingress-nginx-controller
   ```
   If the type is `NodePort` instead of `LoadBalancer`, the DigitalOcean Load Balancer was deleted (can happen during node pool recycles or cluster upgrades).

2. Does a DO Load Balancer exist?
   ```bash
   doctl compute load-balancer list
   ```

3. Does DNS point to the current LB IP?
   ```bash
   nslookup db.khanect.com
   kubectl -n ingress-nginx get svc ingress-nginx-controller -o jsonpath='{.status.loadBalancer.ingress[0].ip}'
   ```

**Fix**

1. If the service is `NodePort`, remove any stale LB ID annotation and restore `LoadBalancer`:
   ```bash
   kubectl -n ingress-nginx annotate svc ingress-nginx-controller kubernetes.digitalocean.com/load-balancer-id-
   kubectl -n ingress-nginx patch svc ingress-nginx-controller -p '{"spec":{"type":"LoadBalancer"}}'
   ```
2. Wait for the new LB IP (1-3 minutes):
   ```bash
   kubectl -n ingress-nginx get svc ingress-nginx-controller -w
   ```
3. Update DNS A records at Hostinger for all domains to the new LB IP.
4. Wait for DNS propagation or use `/etc/hosts` (or Windows `hosts` file) as a temporary override.

## What This Runbook Does Not Cover

- The removed `apps/web` Next.js request boundary.
- tRPC-specific web auth debugging.
- Old proxy-based route protection.
