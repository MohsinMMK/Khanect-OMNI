---
wave: 2
depends_on: ['34-PLAN-02-k8s-base']
estimated_effort: 2h
files_modified:
  - infra/k8s/web-vite/overlays/staging/kustomization.yaml
  - infra/k8s/web-vite/overlays/production/kustomization.yaml
autonomous: true
---

# Plan 34-03: Kubernetes Environment Overlays

## Objective

Create staging and production Kustomize overlays for web-vite, configuring environment-specific values including hostnames, namespaces, and image tags.

## Tasks

<task>
<id>1</id>
<description>Create staging overlay kustomization</description>
<read_first>
- infra/k8s/web/overlays/staging/kustomization.yaml (reference pattern)
- infra/k8s/web-vite/base/kustomization.yaml (base resources)
- .planning/phases/34-production-deploy/34-CONTEXT.md (decisions D-11 to D-13: staging validation)
</read_first>
<action>
Create `infra/k8s/web-vite/overlays/staging/kustomization.yaml` with the following content:

```yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization

resources:
  - ../../base

namespace: apps-staging

images:
  - name: registry.digitalocean.com/khanect-omni/web-vite
    newTag: sha-required

replicas:
  - name: web-vite
    count: 1

patches:
  - target:
      kind: Ingress
      name: web-vite
    patch: |-
      - op: replace
        path: /spec/rules/0/host
        value: omni-staging.khanect.com
      - op: replace
        path: /spec/tls/0/hosts/0
        value: omni-staging.khanect.com
      - op: replace
        path: /spec/tls/0/secretName
        value: web-vite-staging-tls
```

Key configurations:
- Uses base resources from `../../base`
- Deploys to `apps-staging` namespace
- Sets staging hostname: `omni-staging.khanect.com`
- Uses single replica for staging (cost optimization)
- Image tag will be updated by CI/CD pipeline
</action>
<acceptance_criteria>
- `infra/k8s/web-vite/overlays/staging/kustomization.yaml` exists
- File references base resources at `../../base`
- File sets namespace to `apps-staging`
- Images section references `registry.digitalocean.com/khanect-omni/web-vite`
- Replicas sets web-vite count to 1
- Patch replaces Ingress host with `omni-staging.khanect.com`
- Patch replaces TLS host with `omni-staging.khanect.com`
- Patch replaces TLS secretName with `web-vite-staging-tls`
</acceptance_criteria>
</task>

<task>
<id>2</id>
<description>Create production overlay kustomization</description>
<read_first>
- infra/k8s/web/overlays/production/kustomization.yaml (reference pattern)
- infra/k8s/web-vite/base/kustomization.yaml (base resources)
- .planning/phases/34-production-deploy/34-CONTEXT.md (decisions D-08: direct cutover, D-14: production namespace)
</read_first>
<action>
Create `infra/k8s/web-vite/overlays/production/kustomization.yaml` with the following content:

```yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization

resources:
  - ../../base

namespace: apps-production

images:
  - name: registry.digitalocean.com/khanect-omni/web-vite
    newTag: sha-required

replicas:
  - name: web-vite
    count: 2

patches:
  - target:
      kind: Ingress
      name: web-vite
    patch: |-
      - op: replace
        path: /spec/rules/0/host
        value: omni.khanect.com
      - op: replace
        path: /spec/tls/0/hosts/0
        value: omni.khanect.com
      - op: replace
        path: /spec/tls/0/secretName
        value: web-vite-production-tls

  # Add pod disruption budget for production
  - target:
      kind: Deployment
      name: web-vite
    patch: |-
      - op: add
        path: /spec/strategy
        value:
          type: RollingUpdate
          rollingUpdate:
            maxSurge: 1
            maxUnavailable: 0
```

Key configurations:
- Uses base resources from `../../base`
- Deploys to `apps-production` namespace
- Sets production hostname: `omni.khanect.com` (direct cutover per D-08)
- Uses 2 replicas for baseline high availability
- Adds rolling update strategy with maxUnavailable: 0 (zero-downtime deployment)
- Image tag will be updated by CI/CD pipeline
</action>
<acceptance_criteria>
- `infra/k8s/web-vite/overlays/production/kustomization.yaml` exists
- File references base resources at `../../base`
- File sets namespace to `apps-production`
- Images section references `registry.digitalocean.com/khanect-omni/web-vite`
- Replicas sets web-vite count to 2
- Patch replaces Ingress host with `omni.khanect.com`
- Patch replaces TLS host with `omni.khanect.com`
- Patch replaces TLS secretName with `web-vite-production-tls`
- RollingUpdate strategy patch exists with maxSurge: 1, maxUnavailable: 0
</acceptance_criteria>
</task>

<task>
<id>3</id>
<description>Verify staging overlay renders correctly</description>
<read_first>
- infra/k8s/web-vite/overlays/staging/kustomization.yaml
- infra/k8s/web-vite/base/ (all base manifests)
</read_first>
<action>
Run kustomize to verify the staging overlay renders correctly:

```bash
kubectl kustomize infra/k8s/web-vite/overlays/staging > /tmp/web-vite-staging-rendered.yaml
```

Verify the rendered output contains:
1. Namespace set to `apps-staging` on all resources
2. Ingress host set to `omni-staging.khanect.com`
3. Replicas set to 1
4. Image tag is `sha-required` (to be replaced by CI/CD)

Check for any validation errors:

```bash
kubectl kustomize infra/k8s/web-vite/overlays/staging | kubectl apply --dry-run=client -f -
```

The dry-run should complete without errors.
</action>
<acceptance_criteria>
- `kubectl kustomize infra/k8s/web-vite/overlays/staging` renders without errors
- Rendered output has namespace `apps-staging` on Deployment, Service, Ingress
- Ingress spec.rules[0].host is `omni-staging.khanect.com`
- Ingress spec.tls[0].hosts[0] is `omni-staging.khanect.com`
- Deployment spec.replicas is 1
- Image tag is `sha-required`
- Dry-run apply succeeds
</acceptance_criteria>
</task>

<task>
<id>4</id>
<description>Verify production overlay renders correctly</description>
<read_first>
- infra/k8s/web-vite/overlays/production/kustomization.yaml
- infra/k8s/web-vite/base/ (all base manifests)
</read_first>
<action>
Run kustomize to verify the production overlay renders correctly:

```bash
kubectl kustomize infra/k8s/web-vite/overlays/production > /tmp/web-vite-production-rendered.yaml
```

Verify the rendered output contains:
1. Namespace set to `apps-production` on all resources
2. Ingress host set to `omni.khanect.com`
3. Replicas set to 2
4. RollingUpdate strategy with maxUnavailable: 0
5. Image tag is `sha-required` (to be replaced by CI/CD)

Check for any validation errors:

```bash
kubectl kustomize infra/k8s/web-vite/overlays/production | kubectl apply --dry-run=client -f -
```

The dry-run should complete without errors.
</action>
<acceptance_criteria>
- `kubectl kustomize infra/k8s/web-vite/overlays/production` renders without errors
- Rendered output has namespace `apps-production` on Deployment, Service, Ingress
- Ingress spec.rules[0].host is `omni.khanect.com`
- Ingress spec.tls[0].hosts[0] is `omni.khanect.com`
- Deployment spec.replicas is 2
- Deployment spec.strategy.type is RollingUpdate
- Deployment spec.strategy.rollingUpdate.maxUnavailable is 0
- Image tag is `sha-required`
- Dry-run apply succeeds
</acceptance_criteria>
</task>

## Verification Criteria

1. **Overlay Structure**: Both staging and production overlays exist
2. **Namespace Isolation**: Correct namespaces (apps-staging, apps-production)
3. **Hostname Configuration**: Correct hosts for each environment
4. **Replica Count**: Appropriate replica counts (1 staging, 2 production)
5. **Rolling Update**: Production has zero-downtime deployment strategy
6. **Kustomize Renders**: Both overlays render without errors

## Must-Haves for Goal-Backward Verification

- [ ] Staging overlay exists with `omni-staging.khanect.com` hostname
- [ ] Production overlay exists with `omni.khanect.com` hostname (direct cutover)
- [ ] Namespaces correctly set (apps-staging, apps-production)
- [ ] Staging uses 1 replica, production uses 2 replicas
- [ ] Production has RollingUpdate with maxUnavailable: 0
- [ ] Both overlays pass kubectl dry-run validation
- [ ] TLS secrets named per environment (web-vite-staging-tls, web-vite-production-tls)
