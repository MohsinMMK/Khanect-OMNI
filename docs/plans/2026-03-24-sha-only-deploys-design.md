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
