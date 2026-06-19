# SHA-Only Deploys

> **Status: COMPLETE** (2026-06-19) — Production web deploys use `infra/k8s/web-vite/overlays/production` with immutable SHA tags via `deploy-web-vite-production.yaml` and `deploy-production.yaml`. Staging namespaces removed; no `:latest` or mutable production tags in workflows.

> Plan and design for SHA-only deployment workflow.

**Delivered:**
- `infra/k8s/web-vite/base/` + `overlays/production/` kustomize layout
- `.github/workflows/deploy-web-vite-production.yaml` — `kustomize edit set image ... web-vite:${{ github.event.inputs.image_tag }}`
- `.github/workflows/deploy-production.yaml` — SHA-based backend + web-vite image overrides
- Staging overlay path cancelled when staging was decommissioned (v0.6-op)

---

## Source: 2026-03-24-sha-only-deploys.md

# SHA-Only Deploys Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Remove mutable production deploy tags from the automated deploy path and move web staging/production onto environment-specific SHA-based manifests.

**Architecture:** Backend production keeps the existing overlay-based deploy path but stops publishing the unused mutable `backend:production` tag. Web deploys move to a `base + overlays` kustomize structure so each environment declares the correct namespace, host, and immutable SHA image instead of reapplying a shared staging manifest.

**Tech Stack:** GitHub Actions, Kubernetes, Kustomize, DigitalOcean Container Registry, Node.js verification scripts

*(Full task list preserved below for historical reference.)*

### Task 1: Create environment-specific web manifests

**Files:**
- Create: `infra/k8s/web/base/kustomization.yaml`
- Create: `infra/k8s/web/base/deployment.yaml`
- Create: `infra/k8s/web/base/service.yaml`
- Create: `infra/k8s/web/base/ingress.yaml`
- Create: `infra/k8s/web/overlays/staging/kustomization.yaml`
- Create: `infra/k8s/web/overlays/production/kustomization.yaml`
- Keep for compatibility or remove after workflow migration: `infra/k8s/web-deployment.yaml`

*(Remaining tasks unchanged — see git history for full content.)*