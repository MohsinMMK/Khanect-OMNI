# SHA-Only Deploys

> Plan and design for SHA-only deployment workflow.


---

## Source: 2026-03-24-sha-only-deploys.md

# SHA-Only Deploys Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Remove mutable production deploy tags from the automated deploy path and move web staging/production onto environment-specific SHA-based manifests.

**Architecture:** Backend production keeps the existing overlay-based deploy path but stops publishing the unused mutable `backend:production` tag. Web deploys move to a `base + overlays` kustomize structure so each environment declares the correct namespace, host, and immutable SHA image instead of reapplying a shared staging manifest.

**Tech Stack:** GitHub Actions, Kubernetes, Kustomize, DigitalOcean Container Registry, Node.js verification scripts

---

### Task 1: Create environment-specific web manifests

**Files:**
- Create: `infra/k8s/web/base/kustomization.yaml`
- Create: `infra/k8s/web/base/deployment.yaml`
- Create: `infra/k8s/web/base/service.yaml`
- Create: `infra/k8s/web/base/ingress.yaml`
- Create: `infra/k8s/web/overlays/staging/kustomization.yaml`
- Create: `infra/k8s/web/overlays/production/kustomization.yaml`
- Keep for compatibility or remove after workflow migration: `infra/k8s/web-deployment.yaml`

**Step 1: Write the shared web base manifests**

- Put shared deployment, service, and ingress structure in `infra/k8s/web/base/`.
- Use a neutral default image reference that overlays/workflows will override.
- Keep container resources, probes, labels, and pull secret behavior aligned with the existing web manifest.

**Step 2: Write the staging overlay**

- Set namespace to `apps-staging`.
- Set ingress host and TLS host to `omni-staging.khanect.com`.
- Set web image name/tag through the overlay image override.

**Step 3: Write the production overlay**

- Set namespace to `apps-production`.
- Set ingress host and TLS host to `omni.khanect.com`.
- Set web image name/tag through the overlay image override.

**Step 4: Verify overlay rendering**

Run:
```bash
kubectl kustomize infra/k8s/web/overlays/staging
kubectl kustomize infra/k8s/web/overlays/production
```

Expected:
- Both render successfully.
- Staging renders resources in `apps-staging` with `omni-staging.khanect.com`.
- Production renders resources in `apps-production` with `omni.khanect.com`.

**Step 5: Commit**

```bash
git add infra/k8s/web
git commit -m "refactor(k8s): split web manifests by environment"
```

### Task 2: Remove mutable production backend tag usage

**Files:**
- Modify: `.github/workflows/deploy-production.yaml`

**Step 1: Remove the unused mutable backend production push**

- In the fresh backend production path, push only `backend:${sha}`.
- Keep promotion runs pull-only.
- Keep `kustomize edit set image` as the source of truth for the deployed backend image.

**Step 2: Verify workflow syntax**

Run:
```bash
python - <<'PY'
import yaml
from pathlib import Path
with Path('.github/workflows/deploy-production.yaml').open('r', encoding='utf-8') as f:
    yaml.safe_load(f)
print('yaml-ok')
PY
git diff --check -- .github/workflows/deploy-production.yaml
```

Expected:
- `yaml-ok`
- No diff-check errors

**Step 3: Commit**

```bash
git add .github/workflows/deploy-production.yaml
git commit -m "fix(deploy): remove mutable backend production tag"
```

### Task 3: Move web deploy workflows to SHA-based overlays

**Files:**
- Modify: `.github/workflows/deploy-staging.yaml`
- Modify: `.github/workflows/deploy-production.yaml`
- Optionally remove: `infra/k8s/web-deployment.yaml` once no workflow references remain

**Step 1: Update staging web workflow**

- Push only the immutable SHA web tag for staging deploy correctness.
- Stop depending on `web:latest` in the manifest path.
- Replace `kubectl set image ...` and `kubectl apply -f infra/k8s/web-deployment.yaml` with:
  - `kustomize edit set image` in `infra/k8s/web/overlays/staging`
  - `kubectl apply -k infra/k8s/web/overlays/staging`

**Step 2: Update production web workflow**

- Remove `web:production` push usage.
- Promotions should pull only the immutable SHA image.
- Replace `kubectl set image ...` and `kubectl apply -f infra/k8s/web-deployment.yaml` with:
  - `kustomize edit set image` in `infra/k8s/web/overlays/production`
  - `kubectl apply -k infra/k8s/web/overlays/production`

**Step 3: Remove old shared manifest if unused**

- If no workflow or other file references `infra/k8s/web-deployment.yaml`, remove it.
- If it still has a justified use, document it and keep it out of the automated deploy path.

**Step 4: Verify workflows and manifests**

Run:
```bash
python - <<'PY'
import yaml
from pathlib import Path
for rel in ['.github/workflows/deploy-staging.yaml', '.github/workflows/deploy-production.yaml']:
    with Path(rel).open('r', encoding='utf-8') as f:
        yaml.safe_load(f)
print('yaml-ok')
PY
kubectl kustomize infra/k8s/web/overlays/staging > /tmp/web-staging.yaml
kubectl kustomize infra/k8s/web/overlays/production > /tmp/web-production.yaml
git diff --check -- .github/workflows/deploy-staging.yaml .github/workflows/deploy-production.yaml
```

Expected:
- `yaml-ok`
- Both web overlays render successfully
- No diff-check errors

**Step 5: Commit**

```bash
git add .github/workflows/deploy-staging.yaml .github/workflows/deploy-production.yaml infra/k8s/web
git commit -m "fix(deploy): use sha-based web overlays"
```

### Task 4: Final verification

**Files:**
- Verify only

**Step 1: Run local verification**

Run:
```bash
node scripts/verify-k8s-overlays.cjs
python - <<'PY'
import yaml
from pathlib import Path
for rel in ['.github/workflows/deploy-staging.yaml', '.github/workflows/deploy-production.yaml']:
    with Path(rel).open('r', encoding='utf-8') as f:
        yaml.safe_load(f)
print('yaml-ok')
PY
kubectl kustomize infra/k8s/web/overlays/staging > /tmp/web-staging.yaml
kubectl kustomize infra/k8s/web/overlays/production > /tmp/web-production.yaml
git diff --check
```

Expected:
- Backend overlay guard passes
- `yaml-ok`
- Both web overlays render
- No diff-check failures

**Step 2: Push branch and test live**

Run:
```bash
git push -u origin fix/sha-only-deploys
```

Then trigger:
```bash
gh workflow run "Deploy Staging"
gh workflow run "Deploy Production" -f confirm=deploy-production -f image_tag=<known-good-sha> -f deploy_backend=true -f deploy_web=true
```

**Step 3: Inspect live state**

- Confirm staging web ingress host is `omni-staging.khanect.com`
- Confirm production web ingress host is `omni.khanect.com`
- Confirm production backend and web deployments use SHA image tags


---

## Source: 2026-03-24-sha-only-deploys-design.md

# SHA-Only Deploys Design

**Date:** 2026-03-24

**Goal:** Remove mutable production deploy tags from the automated backend and web deployment paths, and make staging/production web deploys use environment-specific manifests with immutable image SHAs.

## Context

Production backend recovery proved the real deploy path already wants immutable SHA tags. The failure was caused by an unnecessary mutable retag of `backend:production` on the self-hosted runner. The web path has a larger structural problem: both staging and production apply the same shared manifest, and that manifest is hardcoded to `apps-staging`, `web:latest`, and `omni.khanect.com`.

## Requirements

- Backend production fresh builds must push only the immutable SHA image used by the deploy.
- Backend production promotions must deploy an existing immutable SHA image without any mutable retag push.
- Web staging and production must each have their own declared manifests.
- Web deploys must use immutable SHA images in both staging and production.
- Staging web hostname must be `omni-staging.khanect.com`.
- Production web hostname must remain `omni.khanect.com`.

## Chosen Design

### Backend

- Keep the existing backend kustomize overlay workflow.
- Remove the production-only `backend:production` push from the production workflow.
- Keep staging behavior intact for now, including `backend:staging`, to avoid widening scope beyond the production failure and web manifest cleanup.

### Web

- Replace the shared `infra/k8s/web-deployment.yaml` model with:
  - `infra/k8s/web/base/`
  - `infra/k8s/web/overlays/staging/`
  - `infra/k8s/web/overlays/production/`
- Put shared deployment, service, and ingress structure in the base.
- Put namespace and host differences in the overlays.
- Use `kustomize edit set image` in the workflows so the declared manifest state is the immutable SHA image for the target environment.
- Stop using `kubectl set image` plus `kubectl apply -f`, because that pattern reintroduces mutable-tag drift.

## Tradeoffs

- This keeps backend staging mutable fallback tags for now. That is intentional scope control.
- Web manifests move from one file to a small base/overlay tree, which adds a little structure but removes environment ambiguity and mutable image drift.

## Verification Plan

- YAML-parse both deploy workflows.
- Render and validate backend overlays with `node scripts/verify-k8s-overlays.cjs`.
- Render the new web staging and production overlays with `kubectl kustomize`.
- Diff-check the changed files.
- Trigger staging/production runs only after the repo changes are verified locally.
