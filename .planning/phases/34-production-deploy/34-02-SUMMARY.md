# Plan 34-02 Summary: Kubernetes Base Manifests

**Status:** ✅ Complete  
**Completed:** 2026-03-29  
**Plan:** 34-PLAN-02-k8s-base.md

---

## Deliverables

| File | Description | Status |
|------|-------------|--------|
| `infra/k8s/web-vite/base/deployment.yaml` | Deployment manifest for web-vite SSR service | ✅ Created |
| `infra/k8s/web-vite/base/service.yaml` | ClusterIP service for pod communication | ✅ Created |
| `infra/k8s/web-vite/base/ingress.yaml` | Ingress with TLS and nginx configuration | ✅ Created |
| `infra/k8s/web-vite/base/kustomization.yaml` | Kustomize base configuration | ✅ Created |

---

## Deployment Manifest Highlights

- **Name:** web-vite
- **Replicas:** 2 (baseline high availability)
- **Image:** `registry.digitalocean.com/khanect-omni/web-vite:sha-required`
- **Container Port:** 3000 (named `http`)
- **Environment:**
  - `NODE_ENV=production`
  - `PORT=3000`
  - `HOSTNAME=0.0.0.0`
- **Secrets:** Loaded from `web-vite-env` secret
- **Resources:**
  - Requests: CPU 200m, Memory 512Mi
  - Limits: CPU 1, Memory 1Gi
- **Probes:**
  - Readiness: `/api/health` on port 3000 (5s initial, 10s period)
  - Liveness: `/api/health` on port 3000 (15s initial, 30s period)
- **Security:** allowPrivilegeEscalation: false

---

## Service Manifest Highlights

- **Type:** ClusterIP
- **Port:** 80 (exposed) → 3000 (container)
- **Selector:** `app: web-vite`
- **Protocol:** TCP

---

## Ingress Manifest Highlights

- **Ingress Class:** nginx
- **Host:** `web-vite.invalid` (placeholder for overlays)
- **Path:** `/` (Prefix)
- **Backend:** web-vite service on port 80
- **TLS:** `web-vite-tls` secret
- **Annotations:**
  - `cert-manager.io/cluster-issuer: letsencrypt-prod`
  - `nginx.ingress.kubernetes.io/proxy-body-size: 50m`
  - `nginx.ingress.kubernetes.io/proxy-read-timeout: "300"`
  - `nginx.ingress.kubernetes.io/proxy-send-timeout: "300"`

---

## Kustomization Configuration

- **API Version:** kustomize.config.k8s.io/v1beta1
- **Resources:** deployment.yaml, service.yaml, ingress.yaml
- **Common Labels:**
  - `app.kubernetes.io/name: web-vite`
  - `app.kubernetes.io/component: frontend`
  - `app.kubernetes.io/part-of: khanect-omni`

---

## Verification Results

### Kustomize Build
```
✅ kubectl kustomize infra/k8s/web-vite/base - Renders successfully
```

### Dry-Run Apply
```
✅ service/web-vite created (dry run)
✅ deployment.apps/web-vite created (dry run)
✅ ingress.networking.k8s.io/web-vite created (dry run)
```

---

## Key Differences from Web (Next.js)

| Aspect | web (Next.js) | web-vite (TanStack Start) |
|--------|---------------|---------------------------|
| Health endpoint | `/api/live` | `/api/health` |
| Replicas | 1 | 2 |
| Probes | Both use `/api/live` | Both use `/api/health` |

---

## Next Steps

1. **Plan 34-03:** Create Kustomize overlays (staging/production) with environment-specific configurations
2. **Plan 34-05:** Create CI/CD workflows to build and deploy images
3. **Plan 34-06:** Validation and cutover

---

## Notes

- All manifests follow the established patterns from `infra/k8s/web/base/`
- Health check endpoints were implemented in Plan 34-04 (`/api/health` and `/api/ready`)
- Placeholder image tag `sha-required` will be replaced by CI/CD with actual commit SHA
- Placeholder host `web-vite.invalid` will be overridden by overlay configurations
