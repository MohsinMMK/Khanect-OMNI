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
- OpenFGA authorization is present in code and enabled in staging via shadow mode with the required `OPENFGA_*` environment variables.
- The web auth flow should not be documented as a separate `apps/web` Next.js app; that surface was removed.

## OpenFGA Shadow Mode Rollout

The web-vite app supports three enforcement modes via `OPENFGA_ENFORCEMENT_MODE`:

- `disabled` — skips all OpenFGA checks and always allows
- `shadow` (default) — calls OpenFGA, logs all decisions, always allows at runtime
- `enforce` — denies access when OpenFGA returns false

### Production Configuration

Production runs OpenFGA in **shadow mode**. The runtime reads these env vars from the `web-vite-env` secret in the `apps-production` namespace:

```bash
OPENFGA_API_URL=http://openfga.auth.svc.cluster.local:8080
OPENFGA_STORE_ID=01KMAFXRDVDKGQAP3VQT11STQD
OPENFGA_AUTHORIZATION_MODEL_ID=01KMAFYH20WW80C93MFG644649
OPENFGA_API_TOKEN=<token>
OPENFGA_ENFORCEMENT_MODE=shadow
OPENFGA_REQUEST_TIMEOUT_MS=2500
```

> **Note:** Staging environment has been fully decommissioned as of v0.6-op.

### Observability

In shadow mode every authorization check is logged with structured JSON:

- `allowed` decisions go to stdout at `info` level
- `denied` decisions (including `wouldDeny` shadow denials) go to stdout at `warn` level
- Each log entry includes `userId`, `tenantId`, `action`, `relation`, `object`, `decision`, `mode`, `source`, and `durationMs`

A lightweight in-memory counter tracks `totalChecks`, `allowed`, `denied`, `shadowDenied`, and `fallback` counts for runtime introspection.

### Deployment

The `web-vite-env` secret is managed by:

1. `.github/workflows/sync-web-vite-env.yaml` — manual sync workflow
2. `.github/workflows/deploy-web-vite-staging.yaml` — patched automatically on every staging deploy

The tracked manifest at `infra/k8s/web-vite/base/secrets.yaml` documents the expected keys.

## OpenFGA Production Enforce Mode Rollout

Production is configured to run OpenFGA in **enforce mode**. The production overlay explicitly overrides the base secret:

```yaml
# infra/k8s/web-vite/overlays/production/kustomization.yaml
- target:
    kind: Secret
    name: web-vite-env
  patch: |-
    - op: replace
      path: /stringData/OPENFGA_ENFORCEMENT_MODE
      value: enforce
```

### Pre-Rollout Checklist

1. **Shadow mode burn-in complete** — staging has run shadow mode for at least 7 days with zero unexpected denials.
2. **Tuple sync verified** — `scripts/openfga/sync-tuples.mjs` reports 0 drift for all tenants.
3. **Model published** — `config/openfga/lifecycle.json` contains valid `storeId` and `authorizationModelId`.
4. **Observability ready** — Grafana dashboards or log alerts are configured for `shadowDenied` and `fallback` events.
5. **Rollback plan** — on-call engineer knows how to switch `OPENFGA_ENFORCEMENT_MODE` back to `shadow` via `kubectl edit secret -n apps-production`.

### Deployment

1. Run `.github/workflows/sync-web-vite-env.yaml` for `production` to ensure the secret contains the latest `OPENFGA_*` values.
2. Trigger `.github/workflows/deploy-web-vite-production.yaml` with the desired image tag.
3. Verify the first pod starts successfully and health checks pass.
4. Monitor logs for `openfga_denied` — a small number of legitimate denials is expected; any spike indicates a tuple gap.

### Emergency Rollback

If enforce mode causes widespread access issues:

```bash
kubectl -n apps-production patch secret web-vite-env --type=json \
  -p='[{"op":"replace","path":"/data/OPENFGA_ENFORCEMENT_MODE","value":"c2hhZG93"}]'
kubectl -n apps-production rollout restart deployment/web-vite
```

The base64 value `c2hhZG93` decodes to `shadow`.

## Troubleshooting

- If the web app cannot resolve Supabase config, check `web-env` first and then the compatibility aliases in `apps/web-vite/app/lib/config/runtime-shared.ts`.
- If backend auth returns unauthorized, verify `SUPABASE_URL` and `SUPABASE_JWT_SECRET`.
- If mobile sign-in fails, check `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`, and device secure storage support.
- If OpenFGA enforce mode blocks legitimate access, check tuple sync drift and confirm the user's role is correctly mapped.

## Related Documents

- [Replay Protection](./replay-protection.md)
- [Tenant Isolation](./tenant-isolation.md)
- [Secret Management](./SECRET-MANAGEMENT.md)
