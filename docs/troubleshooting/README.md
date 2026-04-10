# Troubleshooting Index

Consolidated troubleshooting guide and quick reference for common issues in Khanect OMNI development and operations.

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
curl http://localhost:9400/auth/health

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

**Full Guide**: [`docs/onboarding/README.md`](../onboarding/README.md)

---

### 2. Authentication Issues

| Issue | Symptom | Quick Fix |
|-------|---------|-----------|
| Session not found | `Unauthorized: No active session` | Check JWT interceptor middleware order |
| Token expired | `Token has expired` | Refresh token or re-login |
| CORS errors | `Cross-Origin Request Blocked` | Check Kong CORS config |
| Wrong tenant | Data from wrong hospital appears | Verify `tenant_id` in JWT claims |
| Super admin access | Cannot access `/platform` | Check `is_super_admin` flag |

**Full Guide**: [`docs/auth/troubleshooting.md`](../auth/troubleshooting.md)

---

### 3. Database Issues

| Issue | Symptom | Quick Fix |
|-------|---------|-----------|
| Connection refused | `ECONNREFUSED 127.0.0.1:5432` | Start PostgreSQL/Docker |
| RLS blocking data | No rows returned unexpectedly | Check `app.current_tenant` setting |
| Migration failed | `ERROR: relation already exists` | Reset database or fix migration |
| Tenant isolation | Seeing other tenant's data | Verify RLS policies enabled |
| Query timeout | `statement timeout` | Optimize query or increase timeout |

**Full Guide**: [`docs/database/schema.md`](../database/schema.md)

---

### 4. Backend Issues

| Issue | Symptom | Quick Fix |
|-------|---------|-----------|
| Encore won't start | `encore run` fails | Check `go.mod`, run `go mod tidy` |
| Service unhealthy | Health check fails | Check database connection |
| Build failure | `go build` errors | Update Go to 1.25, check imports |
| API 404 | `Not Found` errors | Verify endpoint path matches |
| Panic/recover | Service crashes | Check logs, fix nil pointers |

**Debug Commands**:
```bash
# Start with verbose logging
cd services/backend && encore run --debug

# Run specific service tests
cd services/backend && go test ./patients/... -v

# Check for race conditions
go test -race ./...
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

# Restart with debug
pnpm nx run web-vite:dev --debug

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
- Kong CORS: [`docs/operations/supabase-kong-cors.md`](../operations/supabase-kong-cors.md)
- Voice operations: [`docs/operations/voice/`](../operations/voice/)
- ABDM operations: [`docs/operations/abdm/`](../operations/abdm/)

---

## Debug Tools Reference

### Backend Debugging

```bash
# View Encore logs with filter
cd services/backend && encore logs --filter="error"

# Test specific endpoint
curl -v http://localhost:9400/patients \
  -H "Authorization: Bearer $TOKEN"

# Database query debugging
psql -h localhost -U postgres -d khanect -c "SELECT * FROM patients LIMIT 5;"
```

### Frontend Debugging

```bash
# Run with source maps
pnpm nx run web-vite:dev --sourcemap

# Check bundle size
pnpm nx run web-vite:build --analyze

# Lint with fix
pnpm nx run web-vite:lint --fix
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

### Authentication
- [Auth Troubleshooting Runbook](../auth/troubleshooting.md) — JWT, sessions, CORS, replay protection

### Operations
- [Supabase Kong CORS](../operations/supabase-kong-cors.md) — CORS configuration and debugging
- [LiveKit Production Runbook](../operations/voice/livekit-production-runbook.md) — Voice gateway operations
- [LiveKit Observability](../operations/voice/livekit-observability-checklist.md) — Monitoring voice calls
- [ABDM Callback Smoke Tests](../operations/abdm/phase-21-callback-smoke.md) — ABDM integration testing

### Security
- [Secret Management](../security/SECRET-MANAGEMENT.md) — Handling secrets and credentials
- [Tenant Isolation](../security/tenant-isolation.md) — Multi-tenant security
- [Replay Protection](../security/replay-protection.md) — JWT replay detection

### Architecture
- [AGENTS.md](../../AGENTS.md) — Project conventions and commands
- [CLAUDE.md](../../CLAUDE.md) — Architecture overview
- [.planning/codebase/CONCERNS.md](../../.planning/codebase/CONCERNS.md) — Known issues

---

## Getting Help

### Internal Resources

| Resource | Where to Find |
|----------|---------------|
| Documentation index | [`docs/README.md`](../README.md) |
| Onboarding guide | [`docs/onboarding/README.md`](../onboarding/README.md) |
| API reference | [`docs/api/endpoints.md`](../api/endpoints.md) |
| Database docs | [`docs/database/schema.md`](../database/schema.md) |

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

# 2. Backend tests
cd services/backend && go test ./...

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
**Verified Against**: AGENTS.md, docs/auth/troubleshooting.md, docs/operations/
