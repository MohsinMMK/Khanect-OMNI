# Plan 34-05: CI/CD Workflow Integration - Summary

## Overview

Created GitHub Actions workflows for deploying web-vite to staging and production environments on DigitalOcean Kubernetes (DOKS).

## Deliverables

### 1. Staging Deployment Workflow
**File:** `.github/workflows/deploy-web-vite-staging.yaml`

- **Trigger:** Automatic on push to `main`/`master` with changes to:
  - `apps/web-vite/**`
  - `packages/**`
  - `infra/docker/web-vite.Dockerfile`
  - `infra/k8s/web-vite/**`
  - Workflow file itself
  
- **Features:**
  - CI gate: Requires `./.github/workflows/web-vite-ci.yml` to pass
  - Prerequisite check: Verifies `DIGITALOCEAN_ACCESS_TOKEN` and `DOKS_CLUSTER_ID` secrets
  - Self-hosted runner for DOKS access
  - Docker image build and push to DOCR
  - Kustomize overlay update with SHA tag
  - Rolling deployment with 300s timeout
  - Deployment verification

### 2. Production Deployment Workflow
**File:** `.github/workflows/deploy-web-vite-production.yaml`

- **Trigger:** Manual only (`workflow_dispatch`) with required `image_tag` input

- **Features:**
  - Prerequisite check: Verifies secrets and image exists in DOCR
  - Environment protection: Uses `production` environment for approval gates
  - Pre-deploy revision recording for rollback
  - Kustomize overlay update with specified image tag
  - Rollback command output after deployment

### 3. Environment Sync Workflow
**File:** `.github/workflows/sync-web-vite-env.yaml`

- **Trigger:** Manual with choice of `staging` or `production` environment

- **Features:**
  - Syncs GitHub secrets to Kubernetes secrets
  - Creates/updates `web-vite-env` secret in `apps-{environment}` namespace
  - Includes keys: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `API_URL`, `SITE_URL`
  - Restarts deployment to pick up new environment variables
  - Waits for rollout completion

## Workflow Dependencies

```
deploy-web-vite-staging.yaml
  ├── uses: web-vite-ci.yml (test, typecheck, lint, build)
  └── deploys to: apps-staging namespace

deploy-web-vite-production.yaml
  ├── requires: image_tag from staging
  └── deploys to: apps-production namespace

sync-web-vite-env.yaml
  └── updates: web-vite-env secret + restart deployment
```

## Deployment Process

### Staging
1. Push changes to `main` branch
2. CI workflow runs (test, typecheck, lint, build)
3. Staging deployment triggers automatically
4. Docker image built and pushed as `{sha}` and `staging` tags
5. Kustomize overlay updated with SHA tag
6. Rolling deployment to `apps-staging` namespace
7. Wait for rollout (max 5 minutes)

### Production
1. Manually trigger "Deploy Web-Vite Production" workflow
2. Enter the SHA from staging deploy as `image_tag`
3. Workflow verifies image exists in DOCR
4. Requires environment approval (if configured)
5. Kustomize overlay updated with specified tag
6. Rolling deployment to `apps-production` namespace
7. Rollback command displayed for emergency use

### Environment Sync
1. Manually trigger "Sync Web-Vite Environment" workflow
2. Select `staging` or `production`
3. Workflow updates K8s secret from GitHub secrets
4. Deployment restarted to pick up new env vars

## Required Secrets

| Secret | Used In | Purpose |
|--------|---------|---------|
| `DIGITALOCEAN_ACCESS_TOKEN` | All workflows | DOCR/DOKS authentication |
| `DOKS_CLUSTER_ID` | All workflows | Kubernetes cluster access |
| `SUPABASE_URL` | sync-web-vite-env | Runtime Supabase URL |
| `SUPABASE_ANON_KEY` | sync-web-vite-env | Runtime Supabase key |
| `API_URL` | sync-web-vite-env | Backend API endpoint |
| `SITE_URL` | sync-web-vite-env | Site URL for SSR |

## Rollback Procedure

If production deployment fails:

```bash
# Via GitHub Actions output (automatically displayed)
kubectl -n apps-production rollout undo deployment/web-vite

# Or manual rollback to specific revision
kubectl -n apps-production rollout undo deployment/web-vite --to-revision=N
```

## Security Considerations

- No secrets baked into Docker images (DPDP-compliant)
- Environment protection gates on production
- Manual trigger only for production
- Image existence verification before production deploy
- Concurrency groups prevent simultaneous deployments

## Verification Checklist

- [x] Staging workflow file created
- [x] Production workflow file created
- [x] Environment sync workflow file created
- [x] All workflows use self-hosted runner
- [x] Correct secret references
- [x] Correct input references
- [x] Kustomize paths correct
- [x] Namespace references correct
- [x] Rollback procedure documented

## Next Steps

1. Configure GitHub environment protection rules for `production` environment
2. Add required secrets to GitHub repository settings
3. Test staging deployment with a small change
4. Verify production manual deployment process
5. Complete Plan 34-06: Validation & Cutover
