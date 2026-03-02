# Priority 6: CI/CD & Release Engineering

> **Date:** 2026-03-03

## 6.1 GitHub Actions Workflows

Three workflow files in `.github/workflows/`:

### ci.yaml
Runs on PRs and pushes to main/master. Matrix strategy for parallel jobs:
- **TypeScript:** lint, typecheck, test, build via `pnpm nx run-many`
- **Go:** build, vet, test in `services/backend/`
- **Python:** pytest in `services/ai/`

### deploy-staging.yaml
Auto-triggers on merge to main. Depends on CI gate passing.
1. Builds Docker images (backend + ai) from `infra/docker/`
2. Pushes to DOCR (`registry.digitalocean.com/omni/`)
3. Tags with commit SHA + `staging`
4. Applies `infra/k8s/overlays/staging/` via kustomize
5. Waits for rollout in `apps-staging` namespace

### deploy-production.yaml
Manual trigger (`workflow_dispatch`) with image tag input.
1. Verifies images exist in DOCR
2. Re-tags as `production`
3. Applies `infra/k8s/overlays/production/`
4. Waits for rollout in `apps-production` namespace

### Required GitHub Secrets
- `DIGITALOCEAN_ACCESS_TOKEN`
- `DOKS_CLUSTER_ID` (staging)
- `DOKS_CLUSTER_ID_PROD` (production)

### Required GitHub Environments
- `staging` — auto-deploy
- `production` — manual approval recommended

## 6.2 Dockerfiles

Already exist at `infra/docker/`. No changes needed.
- `backend.Dockerfile` — Go 1.23 multi-stage, serves on :4000
- `ai.Dockerfile` — Python 3.12 multi-stage, serves on :8000
- `docker-compose.local.yaml` — local dev with Redis

## 6.3 Mobile EAS Release Engineering

`eas.json` added to both `apps/mobile-patient/` and `apps/mobile-staff/`:

| Profile | Distribution | Android | iOS |
|---------|-------------|---------|-----|
| development | internal | APK | simulator |
| preview | internal | APK | ad-hoc |
| production | store | app-bundle | store |

Submit config scaffolded with empty Apple credentials (to be filled when accounts are created).
Auto-increment enabled for production builds.
