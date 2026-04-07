# Supabase Kong CORS Configuration

## Overview

The self-hosted Supabase stack on DOKS uses Kong as an API gateway. Kong handles CORS for all three Supabase services (auth, REST, realtime). The CORS config lives in a Kubernetes ConfigMap.

## Where the config lives

```
Namespace: supabase
ConfigMap: kong-config
Key: kong.yml
```

View current config:
```bash
kubectl -n supabase get configmap kong-config -o jsonpath='{.data.kong\.yml}'
```

## Allowed origins

The following origins are configured:

| Origin | Purpose |
|--------|---------|
| `http://localhost:3000` | Local dev |
| `https://localhost:3000` | Local dev (HTTPS) |
| `http://127.0.0.1:3000` | Local dev (alternate) |
| `https://127.0.0.1:3000` | Local dev (HTTPS alternate) |
| `http://localhost:5173` | Vite dev server |
| `https://localhost:5173` | Vite dev server (HTTPS) |
| `http://127.0.0.1:5173` | Vite dev server (alternate) |
| `https://127.0.0.1:5173` | Vite dev server (HTTPS alternate) |
| `https://omni.khanect.com` | Production web |
| `https://omni-staging.khanect.com` | Staging web |

When adding a new frontend origin (e.g., a preview deployment), add it to **all three services** in the ConfigMap.

## Required headers per service

### auth-v1 (GoTrue)

```yaml
headers:
  - Accept
  - Authorization
  - Content-Type
  - apikey
  - x-client-info
  - x-supabase-api-version
```

### rest-v1 (PostgREST)

```yaml
headers:
  - Accept
  - Authorization
  - Content-Type
  - apikey
  - x-client-info
  - x-supabase-api-version
  - accept-profile
  - content-profile
  - Prefer
  - Range
```

`accept-profile` and `content-profile` are PostgREST-specific headers for schema selection. `Prefer` controls response format (e.g., `return=representation`). `Range` supports pagination.

### realtime-v1

```yaml
headers:
  - Accept
  - Authorization
  - Content-Type
  - apikey
  - x-client-info
  - x-supabase-api-version
```

## Adding a new header

If the Supabase JS client starts sending a new header (visible as `header 'X' is not allowed according to header 'Access-Control-Allow-Headers'` in the browser console):

1. Add the header to the relevant service(s) in the ConfigMap
2. Apply: `kubectl -n supabase apply -f <updated-configmap.yaml>`
3. Restart Kong: `kubectl -n supabase rollout restart deployment kong`
4. Verify: `kubectl -n supabase rollout status deployment kong`

## Testing CORS from inside the cluster

```bash
kubectl -n supabase run cors-test --image=curlimages/curl --rm -it --restart=Never -- \
  curl -sI -X OPTIONS \
  -H "Origin: http://127.0.0.1:3000" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: Content-Type,apikey,Authorization,x-supabase-api-version" \
  http://kong.supabase.svc.cluster.local:8000/auth/v1/token
```

Expected response includes:
```
Access-Control-Allow-Origin: http://127.0.0.1:3000
Access-Control-Allow-Credentials: true
Access-Control-Allow-Headers: Accept,Authorization,Content-Type,apikey,x-client-info,x-supabase-api-version
```

## Incident history

| Date | Issue | Resolution |
|------|-------|------------|
| 2026-04-07 | Cross-origin auth failures: Server functions returned "Unauthorized: No active session or valid token" because JWT wasn't reaching server. | Implemented `jwtInterceptorMiddleware` using TanStack Start's CustomFetch pattern to inject `Authorization: Bearer <jwt>` header into all server function requests. Updated all server functions to include middleware chain: `[jwtInterceptorMiddleware, tenantFunctionMiddleware]`. |
| 2026-04-05 | Node pool recycle deleted DO Load Balancer; ingress-nginx service reverted to NodePort. All ingresses unreachable. | Restored service to LoadBalancer type, new LB provisioned (`152.42.157.165`), DNS updated at Hostinger. |
| 2026-04-05 | CORS headers missing `x-supabase-api-version`, `accept-profile`, `content-profile`. Kong had default (empty) CORS plugin config. | Added explicit CORS plugin config with all Supabase client headers to all three services. |

## Related docs

- [Auth Troubleshooting](../auth/troubleshooting.md) — sections 10-11 cover CORS and connectivity debugging
- [Infra ingress manifest](../../infra/k8s/base/ingress.yaml) — Kubernetes ingress definitions
- [Secret Management](../security/SECRET-MANAGEMENT.md)
