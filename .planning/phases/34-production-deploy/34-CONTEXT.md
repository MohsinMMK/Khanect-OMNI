# Phase 34: Production Deploy - Context

**Gathered:** 2026-03-29
**Status:** Ready for planning

<domain>
## Phase Boundary

Deploy the migrated `apps/web-vite` (TanStack Start + Vite+) to production on India-resident infrastructure (DOKS BLR1), replacing the existing Next.js web application at omni.khanect.com.

This phase covers:
- Production-grade containerization for TanStack Start SSR
- Kubernetes manifests and deployment configuration
- Environment variable management (DPDP-compliant)
- Staging validation and production cutover
- CI/CD workflow integration

Does NOT cover:
- Feature flags or A/B testing (future phase)
- Blue/green deployment automation (future phase)
- CDN/edge caching optimization (future phase)

</domain>

<decisions>
## Implementation Decisions

### Build Strategy
- **D-01:** SSR on Kubernetes using Vinxi (TanStack Start/Nitro default)
- **D-02:** Containerized Node.js server running on DOKS (matches existing web pattern)
- **D-03:** Production image built via Docker with multi-stage build for optimization

### Environment Management (DPDP-Strict)
- **D-04:** ALL environment variables runtime-injected via Kubernetes ConfigMaps and Secrets
- **D-05:** No build-time env injection to ensure maximum compliance flexibility
- **D-06:** Secrets mounted as files (preferred) or env vars with strict RBAC
- **D-07:** Public vars (API_URL, SITE_URL) also runtime-injected for consistency

### Domain Strategy
- **D-08:** Direct cutover — web-vite replaces existing web at omni.khanect.com
- **D-09:** No subdomain transition period (vite.omni.khanect.com not used)
- **D-10:** Path-based routing handled by K8s ingress reconfiguration

### Validation Gate
- **D-11:** Internal staging validation required before production cutover
- **D-12:** Staging deployment on apps-staging namespace with identical config
- **D-13:** UAT smoke tests must pass before production promotion

### Infrastructure
- **D-14:** Reuse existing DOKS cluster (apps-production namespace)
- **D-15:** New K8s manifests under infra/k8s/web-vite/ (separate from existing web)
- **D-16:** DOCR (DigitalOcean Container Registry) for image storage
- **D-17:** Same ingress controller, new path rules or host migration

### Rollback
- **D-18:** Image tag rollback via K8s deployment revision (kubectl rollout undo)
- **D-19:** Database/schema changes must be backward-compatible (no rollback deps)
- **D-20:** Keep previous image tag in DOCR for 30 days minimum

### Claude's Discretion
- Specific Docker base image selection (Node 20 LTS vs 22)
- Health check endpoint implementation details
- Resource limits/requests tuning based on actual load
- Liveness/readiness probe configuration

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Existing Infrastructure
- `infra/k8s/web/base/` — Current web K8s manifests (reference pattern)
- `infra/k8s/web/overlays/staging/` — Staging overlay structure
- `infra/k8s/web/overlays/production/` — Production overlay structure
- `infra/docker/web.Dockerfile` — Current web Docker build (reference)

### CI/CD Workflows
- `.github/workflows/deploy-staging.yaml` — Staging deployment workflow
- `.github/workflows/deploy-production.yaml` — Production deployment workflow
- `.github/workflows/web-vite-ci.yml` — web-vite CI (test, typecheck, lint, build)

### Application Configuration
- `apps/web-vite/package.json` — Scripts and dependencies
- `apps/web-vite/vite.config.ts` — Vite + TanStack Start configuration
- `apps/web-vite/app/` — Routes and application code

### Requirements & Constraints
- `.planning/REQUIREMENTS.md` §DEPLOY-01 — Production deployment requirement
- `.planning/PROJECT.md` §Constraints — DPDP Act 2023 compliance
- `.planning/ROADMAP.md` — Phase 34 scope definition

### Security
- `docs/security/secrets-management.md` — Secrets handling guidelines
- `docs/security/tenant-isolation.md` — Tenant isolation requirements

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- **infra/k8s/web/**: Current web K8s manifests can be used as template
- **.github/workflows/**: Existing deployment workflows provide pattern for web-vite
- **scripts/**: Deployment helper scripts (apply-*.sh, verify-*.cjs)

### Established Patterns
- **Namespace isolation**: apps-staging / apps-production
- **Kustomize overlays**: Base + environment-specific overlays
- **DOCR registry**: registry.digitalocean.com/khanect-omni
- **Self-hosted runner**: Production deploys use self-hosted runner with doctl/kubectl

### Integration Points
- **Ingress**: Existing ingress controller at infra/k8s/base/ingress.yaml
- **Supabase**: JWT secrets in supabase namespace, accessed via K8s DNS
- **Backend**: API calls to backend service in same namespace
- **Auth**: Supabase auth via @supabase/ssr (client-side with server fallback)

### Critical Notes
- web-vite uses `vp` (vite-plus) runner — different from current web build
- TanStack Start uses Nitro for production SSR — requires Node.js container
- Environment variables accessed via standard `process.env` (no NEXT_PUBLIC prefix)

</code_context>

<specifics>
## Specific Requirements

### DPDP Compliance
- All data must remain in India (BLR1 region already established)
- Secrets must never be in source control or build artifacts
- Runtime injection ensures same image can run in any environment

### Performance Baseline
- Build output target: <100MB Docker image
- Cold start: <5 seconds container ready
- Memory limit: 512Mi initial (adjust based on profiling)

### Health Checks
- Liveness: /api/health or root path returning 200
- Readiness: Verify Supabase and backend connectivity

</specifics>

<deferred>
## Deferred Ideas

- Feature flags for gradual rollout (Phase 35+)
- A/B testing framework (Phase 35+)
- Blue/green deployment automation (future)
- CDN/edge caching with Cloudflare (future)
- Vercel Edge deployment comparison (future spike)

### Reviewed Todos (not folded)
None — discussion stayed within phase scope.

</deferred>

---

*Phase: 34-production-deploy*
*Context gathered: 2026-03-29*
