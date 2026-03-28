# Plan 34-03: Kubernetes Environment Overlays - Summary

## Completed Tasks

### Task 1: Create Staging Overlay ✅
**File:** `infra/k8s/web-vite/overlays/staging/kustomization.yaml`

**Configuration:**
- **Namespace:** `apps-staging`
- **Hostname:** `omni-staging.khanect.com`
- **Replicas:** 1 (cost optimization for staging)
- **TLS Secret:** `web-vite-staging-tls`
- **Image:** `registry.digitalocean.com/khanect-omni/web-vite:sha-required`

**Commit:** `d2c8e1b12` - feat(infra): add staging Kustomize overlay for web-vite

### Task 2: Create Production Overlay ✅
**File:** `infra/k8s/web-vite/overlays/production/kustomization.yaml`

**Configuration:**
- **Namespace:** `apps-production`
- **Hostname:** `omni.khanect.com` (direct cutover per D-08)
- **Replicas:** 2 (baseline high availability)
- **TLS Secret:** `web-vite-production-tls`
- **RollingUpdate Strategy:** maxSurge: 1, maxUnavailable: 0 (zero-downtime deployment)
- **Image:** `registry.digitalocean.com/khanect-omni/web-vite:sha-required`

**Commit:** `cc10ad523` - feat(infra): add production Kustomize overlay for web-vite

### Task 3: Verify Overlay Rendering ✅

Both overlays render successfully with `kubectl kustomize`:

**Staging Verification:**
- ✅ Namespace set to `apps-staging` on all resources
- ✅ Ingress host: `omni-staging.khanect.com`
- ✅ TLS host: `omni-staging.khanect.com`
- ✅ TLS secret: `web-vite-staging-tls`
- ✅ Replicas: 1
- ✅ Image tag: `sha-required`

**Production Verification:**
- ✅ Namespace set to `apps-production` on all resources
- ✅ Ingress host: `omni.khanect.com`
- ✅ TLS host: `omni.khanect.com`
- ✅ TLS secret: `web-vite-production-tls`
- ✅ Replicas: 2
- ✅ RollingUpdate strategy with maxUnavailable: 0
- ✅ Image tag: `sha-required`

## Created Files

```
infra/k8s/web-vite/overlays/
├── staging/
│   └── kustomization.yaml      # Staging environment overlay
└── production/
    └── kustomization.yaml      # Production environment overlay
```

## Key Design Decisions

1. **Namespace Isolation:** Separate namespaces (`apps-staging`, `apps-production`) for environment isolation
2. **Hostname Strategy:** Direct cutover to `omni.khanect.com` in production (no blue/green)
3. **Cost Optimization:** Single replica in staging to reduce resource usage
4. **High Availability:** Two replicas in production with zero-downtime RollingUpdate strategy
5. **Image Tag Placeholder:** `sha-required` will be replaced by CI/CD pipeline during deployment

## Notes

- The `commonLabels` deprecation warning is from the base kustomization and does not affect functionality
- TLS secrets are environment-specific and must be created separately (cert-manager will create them automatically)
- Image tags (`sha-required`) are placeholders to be updated by the CI/CD pipeline

## Next Steps

- Plan 34-05: CI/CD workflows to automate image tag updates in overlays
- Plan 34-06: Validation and cutover procedures
