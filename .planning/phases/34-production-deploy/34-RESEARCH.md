# Phase 34: Production Deploy - Research

**Researched:** 2026-03-29  
**Status:** Ready for planning

---

## Research Findings

### 1. Vinxi/Nitro SSR Deployment Patterns

**Vinxi Architecture:**
- Vinxi is the build tool that powers TanStack Start
- Uses Nitro as the server engine (same as Nuxt 3)
- Output modes: `static`, `server`, `hybrid`
- For SSR on K8s: Use `server` preset with `node-server` target

**Key Configuration (vite.config.ts):**
```typescript
// Vinxi automatically configures Nitro for SSR
// Default output is .output/ directory with:
//   - .output/public/ (static assets)
//   - .output/server/ (Nitro server bundle)
//   - .output/server/index.mjs (entry point)
```

**Production Server:**
- Entry point: `.output/server/index.mjs`
- Default port: 3000 (configurable via PORT env var)
- Nitro handles request routing, asset serving, and SSR

### 2. Nitro Server Configuration

**Preset Selection:**
- For Docker/Kubernetes: Use `node-server` preset
- This outputs a Node.js-compatible server bundle
- Alternative: `node` preset for serverless functions (not applicable here)

**Runtime Configuration:**
- Nitro reads `nitro.config.ts` or inline config in `vite.config.ts`
- Runtime config can be passed via `runtimeConfig` object
- Environment variables accessed via `useRuntimeConfig()` in server code

**Important for DPDP Compliance:**
- Nitro supports runtime config injection via environment variables
- Use `NITRO_*` prefix for Nitro-specific config
- Custom env vars accessible via `process.env` in server routes

### 3. DPDP-Compliant Environment Management

**Runtime vs Build-time:**
| Approach | Build-time | Runtime | DPDP Compliant |
|----------|-----------|---------|----------------|
| NEXT_PUBLIC_* | ✓ | ✗ | ✗ |
| Vite define | ✓ | ✗ | ✗ |
| process.env (server) | ✗ | ✓ | ✓ |
| K8s ConfigMap/Secret | ✗ | ✓ | ✓ |

**TanStack Start Pattern:**
```typescript
// Server-side env access (secure)
// In API routes or server functions
export const APIRoute = createAPIFileRoute('/api/config')({
  GET: async () => {
    const config = {
      supabaseUrl: process.env.SUPABASE_URL,
      apiUrl: process.env.API_URL,
      // These are injected at runtime by K8s
    }
    return Response.json(config)
  },
})
```

**Client-side env access:**
- For public vars that must reach the browser
- Use API endpoint to serve config to client
- Client fetches `/api/config` on startup
- Store in React context or TanStack Query cache

### 4. Docker Multi-Stage Build Optimization

**Recommended Structure for TanStack Start:**

```dockerfile
# Stage 1: Base
FROM node:20-alpine AS base
RUN corepack enable && corecorepack prepare pnpm@10.12.1 --activate
WORKDIR /app

# Stage 2: Dependencies
FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc* ./
COPY patches/ patches/
# Copy workspace package.json files
COPY apps/web-vite/package.json apps/web-vite/
COPY packages/*/package.json packages/*/
RUN pnpm install --frozen-lockfile

# Stage 3: Build
FROM deps AS builder
COPY . .
RUN pnpm --filter @khanect/web-vite run build

# Stage 4: Production
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
# Copy Nitro output
COPY --from=builder /app/apps/web-vite/.output ./.output
EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]
```

**Key Differences from Next.js:**
| Aspect | Next.js | TanStack Start |
|--------|---------|----------------|
| Output dir | `.next/standalone` | `.output/` |
| Entry point | `server.js` | `server/index.mjs` |
| Static assets | `.next/static` | `.output/public/` |
| Server bundle | Custom server | Nitro bundle |

### 5. Health Check Patterns

**Nitro Health Endpoint:**
```typescript
// app/routes/api/health.ts
import { json } from '@tanstack/react-start'
import { createAPIFileRoute } from '@tanstack/react-start/api'

export const APIRoute = createAPIFileRoute('/api/health')({
  GET: async () => {
    // Check critical dependencies
    const checks = {
      server: 'ok',
      timestamp: new Date().toISOString(),
    }
    
    return Response.json(checks, { status: 200 })
  },
})
```

**K8s Probes:**
```yaml
livenessProbe:
  httpGet:
    path: /api/health
    port: 3000
  initialDelaySeconds: 10
  periodSeconds: 30

readinessProbe:
  httpGet:
    path: /api/health
    port: 3000
  initialDelaySeconds: 5
  periodSeconds: 10
```

### 6. K8s Manifest Structure for SSR

**Base Manifests Required:**
```
infra/k8s/web-vite/
├── base/
│   ├── kustomization.yaml
│   ├── deployment.yaml      # SSR server pods
│   ├── service.yaml         # ClusterIP service
│   └── ingress.yaml         # Ingress rules
└── overlays/
    ├── staging/
    │   └── kustomization.yaml
    └── production/
        └── kustomization.yaml
```

**Key Differences from Static Hosting:**
- Need `Deployment` not just static file serving
- Container runs Node.js server process
- Resource limits for CPU/memory important for SSR workloads
- Horizontal Pod Autoscaler recommended for production

### 7. Migration from Next.js to TanStack Start

**Common Pitfalls:**

1. **Environment Variable Access:**
   - Next.js: `process.env.NEXT_PUBLIC_*` (build-time)
   - TanStack Start: Need explicit runtime config pattern
   - Solution: API endpoint serving config to client

2. **API Routes:**
   - Next.js: `pages/api/*` or `app/api/*`
   - TanStack Start: `app/routes/api/*` with `createAPIFileRoute`
   - Different file structure, similar concept

3. **Image Optimization:**
   - Next.js: Built-in `<Image>` component with optimization
   - TanStack Start: No built-in optimization, use Vite plugins or CDN

4. **Static Generation:**
   - Next.js: `getStaticProps` / `generateStaticParams`
   - TanStack Start: `loader` functions with SSR, or pre-render config

5. **Build Output:**
   - Next.js standalone outputs to `.next/standalone`
   - TanStack Start outputs to `.output/`
   - Different Dockerfile COPY paths

---

## Validation Architecture

### Dimension 1: Correctness
- Container builds successfully
- Server starts and responds to health checks
- All routes accessible via ingress

### Dimension 2: Security
- No secrets in build artifacts
- Runtime env injection working
- Proper RBAC on K8s secrets

### Dimension 3: Performance
- Cold start < 5 seconds
- Memory usage within limits (512Mi request, 1Gi limit)
- Response times comparable to existing web

### Dimension 4: Reliability
- Liveness/readiness probes functioning
- Graceful shutdown handling
- Rollback capability tested

### Dimension 5: Observability
- Health endpoint returning 200
- Logs accessible via kubectl
- Error tracking functional

### Dimension 6: Compatibility
- All existing routes working
- Auth flow functional
- API integration working

### Dimension 7: DPDP Compliance
- All data flows within India (BLR1)
- Secrets management compliant
- Audit logging functional

### Dimension 8: Operational
- Deployment process documented
- Rollback procedure tested
- Monitoring alerts configured

---

## Risk Areas & Mitigation

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Runtime env vars not loading | Medium | High | Test with staging deployment first |
| SSR memory leaks | Low | High | Set memory limits, monitor usage |
| Cold start too slow | Low | Medium | Optimize build, tune resource requests |
| Ingress routing issues | Medium | High | Test path-based routing in staging |
| Health check failures | Medium | High | Implement proper health endpoint |
| Image size too large | Low | Medium | Multi-stage build, .dockerignore |

---

## Concrete Configuration Examples

### Dockerfile (web-vite)
```dockerfile
FROM node:20-alpine AS base
RUN corepack enable && corepack prepare pnpm@10.12.1 --activate
WORKDIR /app

FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc* ./
COPY patches/ patches/
COPY apps/web-vite/package.json apps/web-vite/
COPY packages/*/package.json packages/*/
RUN pnpm install --frozen-lockfile

FROM deps AS builder
COPY . .
RUN pnpm --filter @khanect/web-vite run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
COPY --from=builder /app/apps/web-vite/.output ./.output
EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]
```

### Health Endpoint (app/routes/api/health.ts)
```typescript
import { createAPIFileRoute } from '@tanstack/react-start/api'

export const APIRoute = createAPIFileRoute('/api/health')({
  GET: async () => {
    return Response.json({
      status: 'ok',
      service: 'web-vite',
      timestamp: new Date().toISOString(),
    })
  },
})
```

### K8s Deployment (excerpt)
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web-vite
spec:
  replicas: 2
  template:
    spec:
      containers:
        - name: web-vite
          image: registry.digitalocean.com/khanect-omni/web-vite:sha-required
          ports:
            - containerPort: 3000
          envFrom:
            - secretRef:
                name: web-vite-env
          resources:
            requests:
              cpu: 200m
              memory: 512Mi
            limits:
              cpu: "1"
              memory: 1Gi
          readinessProbe:
            httpGet:
              path: /api/health
              port: 3000
```

---

## References

- [TanStack Start Documentation](https://tanstack.com/start/latest)
- [Nitro Documentation](https://nitro.unjs.io/)
- [Vinxi GitHub](https://github.com/nksaraf/vinxi)
- Existing patterns: `infra/k8s/web/`, `infra/docker/web.Dockerfile`
