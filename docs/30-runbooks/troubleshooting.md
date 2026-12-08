# Troubleshooting

> Consolidated debugging guides, diagnostic commands, and common issue resolutions.


---

## Source: README.md

# Troubleshooting Index

Consolidated troubleshooting guide and quick reference for common issues in Khanect Omni Health development and operations.

---

## Use This When

- Encountering errors in development
- Production issues need diagnosis
- Setting up the local environment
- Debugging specific service failures
- Looking for diagnostic commands

---

## Quick Diagnostic Commands

### System Health Check

```bash
# Check all running processes
ps aux | grep -E "(node|go|encore|docker)"

# Check disk space
df -h

# Check memory
free -h  # Linux
vm_stat  # macOS
```

### Port Availability

```bash
# Check if ports are in use
lsof -ti:3000    # Web dev server
lsof -ti:9400    # Encore backend
lsof -ti:5432    # PostgreSQL
lsof -ti:6379    # Redis

# Kill process on port
kill -9 $(lsof -ti:3000)
```

### Network Connectivity

```bash
# Test Supabase connectivity
curl https://your-project.supabase.co/rest/v1/ \
  -H "apikey: your-anon-key"

# Test backend health
curl http://localhost:4000/auth/health

# DNS resolution
nslookup db.khanect.com
```

---

## Common Issues by Category

### 1. Environment & Setup Issues

| Issue | Symptom | Quick Fix |
|-------|---------|-----------|
| Node version mismatch | `Engine node is incompatible` | `nvm use` or upgrade Node.js |
| pnpm not found | `command not found: pnpm` | `npm install -g pnpm` |
| Missing env vars | `VITE_SUPABASE_URL is required` | Copy `.env.example` to `.env.local` |
| Port already in use | `EADDRINUSE: address already in use` | Kill process or change port |
| Encore not installed | `command not found: encore` | `brew install encoredev/tap/encore` |

**Full Guide**: [`docs/00-start/onboarding.md`](../00-start/onboarding.md)

---

### 2. Authentication Issues

| Issue | Symptom | Quick Fix |
|-------|---------|-----------|
| Session not found | `Unauthorized: No active session` | Check JWT interceptor middleware order |
| Token expired | `Token has expired` | Refresh token or re-login |
| CORS errors | `Cross-Origin Request Blocked` | Check Kong CORS config |
| Wrong tenant | Data from wrong hospital appears | Verify `tenant_id` in JWT claims |
| Super admin access | Cannot access `/platform` | Check `is_super_admin` flag |

**Full Guide**: [`docs/10-system/auth-and-security.md`](../10-system/auth-and-security.md)

---

### 3. Database Issues

| Issue | Symptom | Quick Fix |
|-------|---------|-----------|
| Connection refused | `ECONNREFUSED 127.0.0.1:5432` | Start PostgreSQL/Docker |
| RLS blocking data | No rows returned unexpectedly | Check `app.current_tenant` setting |
| Migration failed | `ERROR: relation already exists` | Reset database or fix migration |
| Tenant isolation | Seeing other tenant's data | Verify explicit `tenant_id` predicates and RLS policies |
| RLS bypass audit | Backend role bypasses policies | Review [`security-findings.md`](../security/security-findings.md); run `scripts/audit-rls-force.sql` |
| Query timeout | `statement timeout` | Optimize query or increase timeout |

**Full Guide**: [`docs/10-system/database.md`](../10-system/database.md)

---

### 4. Backend Issues

| Issue | Symptom | Quick Fix |
|-------|---------|-----------|
| Encore won't start | `encore run` fails | Check `go.mod`, run `go mod tidy` |
| Service unhealthy | Health check fails | Check database connection |
| Build failure | `go build` errors | Update Go to 1.26, check imports |
| API 404 | `Not Found` errors | Verify endpoint path matches |
| Panic/recover | Service crashes | Check logs, fix nil pointers |

**Debug Commands**:
```bash
# Start with verbose logging
cd services/backend && encore run --debug

# Run specific service tests (Encore runtime required; plain `go test` fails)
./scripts/test-backend.sh ./patients/... -v

# Check for race conditions
./scripts/test-backend.sh -race ./...
```

---

### 5. Frontend (Web-Vite) Issues

| Issue | Symptom | Quick Fix |
|-------|---------|-----------|
| White screen | Blank page after load | Check `__root.tsx` renders `<Scripts />` |
| Hydration error | React hydration mismatch | Avoid `pendingComponent` on layout routes |
| Build fails | Vite build errors | Clear cache: `rm -rf .tanstack-start` |
| HMR not working | Changes don't refresh | Restart dev server |
| Server function 401 | Auth errors on API calls | Add `jwtInterceptorMiddleware` first |

**Debug Commands**:
```bash
# Clear all caches
rm -rf node_modules/.cache .tanstack-start

# Restart the dev server
pnpm nx run @khanect/web-vite:dev

# Check TypeScript errors
pnpm --filter @khanect/web-vite run typecheck
```

---

### 6. Mobile Issues

| Issue | Symptom | Quick Fix |
|-------|---------|-----------|
| Metro bundler fails | `Unable to resolve module` | Clear cache: `npx expo start -c` |
| Simulator won't start | iOS/Android sim not working | Restart simulator, check Xcode/Studio |
| Auth state lost | Login doesn't persist | Check `expo-secure-store` |
| API calls fail | Network errors in mobile | Verify `EXPO_PUBLIC_API_URL` |
| EAS build fails | Build errors on EAS | Check `app.json`, credentials |

**Debug Commands**:
```bash
# Clear Expo cache
cd apps/mobile-patient && npx expo start -c

# Check logs
npx expo logs

# Prebuild for debugging
cd apps/mobile-patient && npx expo prebuild
```

---

### 7. Infrastructure Issues

| Issue | Symptom | Quick Fix |
|-------|---------|-----------|
| Ingress down | All domains unreachable | Check LoadBalancer status |
| DNS not resolving | `NXDOMAIN` errors | Verify DNS records at Hostinger |
| Kong CORS errors | Browser blocks requests | Update Kong ConfigMap |
| Pod crash loop | Container restarts | Check logs: `kubectl logs -f <pod>` |
| Certificate expired | HTTPS warnings | Renew TLS certs |

**Full Guides**:
- Kong CORS: see section 10 below and [`docs/30-runbooks/deployment.md`](./deployment.md)
- Voice operations: [`docs/30-runbooks/voice.md`](./voice.md)
- ABDM operations: [`docs/30-runbooks/abdm.md`](./abdm.md)

---

## Debug Tools Reference

### Backend Debugging

```bash
# View Encore logs with filter
cd services/backend && encore logs --filter="error"

# Test specific endpoint
curl -v http://localhost:4000/patients \
  -H "Authorization: Bearer $TOKEN"

# Database query debugging
psql -h localhost -U postgres -d khanect -c "SELECT * FROM patients LIMIT 5;"
```

### Frontend Debugging

```bash
# Production build with hidden source maps
cd apps/web-vite && SOURCEMAP=true pnpm exec vp build

# Check bundle size (vp build --mode analyze, opens visualizer)
pnpm --dir apps/web-vite run analyze

# Lint with fix (oxlint via Vite+)
cd apps/web-vite && pnpm exec vp lint --fix
```

### Kubernetes Debugging

```bash
# Check pod status
kubectl get pods -A

# View pod logs
kubectl logs -f deployment/web-vite -n app

# Exec into container
kubectl exec -it <pod-name> -- /bin/sh

# Check events
kubectl get events --sort-by='.lastTimestamp' | tail -20
```

---

## Specific Troubleshooting Guides

### Auth & Security
- [Auth, security & OpenFGA](../10-system/auth-and-security.md) — JWT, sessions, CORS, replay protection, tenant isolation, secrets

### Operations
- [Voice operations](./voice.md) — LiveKit gateway operations and observability
- [ABDM operations](./abdm.md) — ABDM integration testing and callbacks
- [Deployment & infra](./deployment.md) — CORS configuration, K8s ingress, secrets

### Architecture
- [AGENTS.md](../../AGENTS.md) — Single source of truth: conventions, commands, and architecture
- [System architecture](../10-system/architecture.md) — Architecture overview
- [Security docs](../security/) — Security issues and audit notes

---

## Getting Help

### Internal Resources

| Resource | Where to Find |
|----------|---------------|
| Documentation index | [`docs/README.md`](../README.md) |
| Onboarding guide | [`docs/00-start/onboarding.md`](../00-start/onboarding.md) |
| API reference | [`docs/10-system/api.md`](../10-system/api.md) |
| Database docs | [`docs/10-system/database.md`](../10-system/database.md) |

### External Resources

| Technology | Documentation |
|------------|---------------|
| TanStack Start | https://tanstack.com/start/latest |
| TanStack Router | https://tanstack.com/router/latest |
| Encore.go | https://encore.dev/docs |
| Supabase | https://supabase.com/docs |
| Expo | https://docs.expo.dev |
| shadcn/ui | https://ui.shadcn.com |

### Escalation Path

1. **Check this troubleshooting index** — Common issues with quick fixes
2. **Read specific troubleshooting docs** — Detailed guides for each area
3. **Search existing issues** — GitHub issues, Slack history
4. **Ask in team chat** — Include error logs and steps to reproduce
5. **Create detailed issue** — With logs, reproduction steps, expected vs actual behavior

---

## Diagnostic Checklists

### Pre-Flight Check (Before Release)

```bash
# 1. Full verification
pnpm nx run-many -t lint,typecheck,test,build --all

# 2. Backend tests (Encore runtime required)
./scripts/test-backend.sh ./...

# 3. Release readiness
pnpm run preflight:release

# 4. Manual smoke tests
# - Login flow
# - Create patient
# - Book appointment
# - Generate invoice
```

### Post-Deployment Check

```bash
# 1. Health checks
curl https://omni.khanect.com/api/health
curl https://api.khanect.com/auth/health

# 2. Verify ingresses
kubectl get ingress -A

# 3. Check pod status
kubectl get pods -A | grep -v Running

# 4. Check recent errors
kubectl logs -l app=web-vite --tail=100 | grep -i error
```

---

## Error Message Quick Reference

### Common Backend Errors

| Error Message | Meaning | Fix |
|--------------|---------|-----|
| `tenant context required` | No tenant in request context | Add `tenantFunctionMiddleware` |
| `invalid appointment ID` | UUID parse failed | Check ID format |
| `scheduling conflict` | Double booking attempt | Choose different time slot |
| `relation does not exist` | Migration not run | Apply database migrations |

### Common Frontend Errors

| Error Message | Meaning | Fix |
|--------------|---------|-----|
| `Cannot GET /` | Root route missing shell | Check `__root.tsx` |
| `Missing root element` | Hydration target wrong | Use `document` not `getElementById` |
| `No QueryClient set` | React Query not initialized | Add QueryClientProvider |
| `useServerFn must be called during render` | Server fn called wrong | Move to component or use useEffect |

### Common Database Errors

| Error Message | Meaning | Fix |
|--------------|---------|-----|
| `violates row-level security` | RLS blocking query | Set `app.current_tenant` |
| `duplicate key value` | Unique constraint violation | Check for existing record |
| `column does not exist` | Schema mismatch | Run migrations |

---

**Last Updated**: 2026-04-09  
**Verified Against:** AGENTS.md, docs/10-system/, docs/security/security-findings.md


---

## Source: troubleshooting.md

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

- The Kong CORS config lives in ConfigMap `kong-config` in the `supabase` namespace on DOKS. See [`docs/30-runbooks/deployment.md`](./deployment.md) for the full config and how to update it.
- After updating, restart Kong: `kubectl -n supabase rollout restart deployment kong`.

## 11. Supabase completely unreachable (connection timeout)

**Symptoms**

- `curl https://db.khanect.com/auth/v1/health` times out.
- All ingresses (`db.khanect.com`, `api.khanect.com`, `omni.khanect.com`) are down.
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
- Legacy tRPC web auth debugging (web uses TanStack server functions).
- Old proxy-based route protection.
- Deleted paths `docs/auth/*` and `docs/operations/*` — use this runbook, `docs/10-system/auth-and-security.md`, and `docs/security/security-findings.md`.
