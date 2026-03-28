---
wave: 2
depends_on: ['34-PLAN-01-docker']
estimated_effort: 2h
files_modified:
  - infra/k8s/web-vite/base/deployment.yaml
  - infra/k8s/web-vite/base/service.yaml
  - infra/k8s/web-vite/base/ingress.yaml
  - infra/k8s/web-vite/base/kustomization.yaml
autonomous: true
---

# Plan 34-02: Kubernetes Base Manifests

## Objective

Create the base Kubernetes manifests for web-vite deployment, following the established patterns from the existing web service while adapting for TanStack Start SSR requirements.

## Tasks

<task>
<id>1</id>
<description>Create base deployment manifest</description>
<read_first>
- infra/k8s/web/base/deployment.yaml (reference pattern)
- infra/k8s/web/base/service.yaml (service pattern)
- .planning/phases/34-production-deploy/34-RESEARCH.md (health check patterns, resource recommendations)
- .planning/phases/34-production-deploy/34-CONTEXT.md (decisions D-14 to D-20)
</read_first>
<action>
Create `infra/k8s/web-vite/base/deployment.yaml` with the following content:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web-vite
  labels:
    app: web-vite
spec:
  replicas: 2
  selector:
    matchLabels:
      app: web-vite
  template:
    metadata:
      labels:
        app: web-vite
        app.kubernetes.io/part-of: khanect-omni
        network.khanect.omni/internet-access: "true"
    spec:
      imagePullSecrets:
        - name: khanect-omni
      containers:
        - name: web-vite
          image: registry.digitalocean.com/khanect-omni/web-vite:sha-required
          ports:
            - containerPort: 3000
              name: http
          env:
            - name: NODE_ENV
              value: "production"
            - name: PORT
              value: "3000"
            - name: HOSTNAME
              value: "0.0.0.0"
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
            initialDelaySeconds: 5
            periodSeconds: 10
            timeoutSeconds: 5
            failureThreshold: 3
          livenessProbe:
            httpGet:
              path: /api/health
              port: 3000
            initialDelaySeconds: 15
            periodSeconds: 30
            timeoutSeconds: 5
            failureThreshold: 3
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: false
            runAsNonRoot: false
```

Key differences from web deployment:
- Uses `web-vite` name throughout
- Health check path is `/api/health` (not `/api/live`)
- Replicas set to 2 for baseline high availability
</action>
<acceptance_criteria>
- `infra/k8s/web-vite/base/deployment.yaml` exists
- File contains Deployment named `web-vite` with apiVersion `apps/v1`
- File has `replicas: 2`
- Container port is 3000 with name `http`
- Env vars include NODE_ENV=production, PORT=3000, HOSTNAME=0.0.0.0
- EnvFrom references secret `web-vite-env`
- Resources requests: cpu=200m, memory=512Mi
- Resources limits: cpu=1, memory=1Gi
- Readiness probe uses path `/api/health` on port 3000
- Liveness probe uses path `/api/health` on port 3000
- Image uses placeholder tag `sha-required`
</acceptance_criteria>
</task>

<task>
<id>2</id>
<description>Create base service manifest</description>
<read_first>
- infra/k8s/web/base/service.yaml (reference pattern)
- infra/k8s/web-vite/base/deployment.yaml (to match labels)
</read_first>
<action>
Create `infra/k8s/web-vite/base/service.yaml` with the following content:

```yaml
apiVersion: v1
kind: Service
metadata:
  name: web-vite
  labels:
    app: web-vite
spec:
  type: ClusterIP
  selector:
    app: web-vite
  ports:
    - port: 80
      targetPort: 3000
      protocol: TCP
      name: http
```

The service exposes the web-vite pods on port 80 within the cluster, routing to container port 3000.
</action>
<acceptance_criteria>
- `infra/k8s/web-vite/base/service.yaml` exists
- File contains Service named `web-vite` with apiVersion `v1`
- Service type is `ClusterIP`
- Selector matches deployment labels: `app: web-vite`
- Port configuration: port=80, targetPort=3000, protocol=TCP, name=http
</acceptance_criteria>
</task>

<task>
<id>3</id>
<description>Create base ingress manifest</description>
<read_first>
- infra/k8s/web/base/ingress.yaml (reference pattern)
- .planning/phases/34-production-deploy/34-CONTEXT.md (decision D-08: direct cutover, D-10: path-based routing)
</read_first>
<action>
Create `infra/k8s/web-vite/base/ingress.yaml` with the following content:

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: web-vite
  annotations:
    cert-manager.io/cluster-issuer: letsencrypt-prod
    nginx.ingress.kubernetes.io/proxy-body-size: "50m"
    nginx.ingress.kubernetes.io/proxy-read-timeout: "300"
    nginx.ingress.kubernetes.io/proxy-send-timeout: "300"
  labels:
    app.kubernetes.io/component: ingress
    app.kubernetes.io/part-of: khanect-omni
spec:
  ingressClassName: nginx
  rules:
    - host: web-vite.invalid
      http:
        paths:
          - backend:
              service:
                name: web-vite
                port:
                  number: 80
            path: /
            pathType: Prefix
  tls:
    - hosts:
        - web-vite.invalid
      secretName: web-vite-tls
```

The host is set to `web-vite.invalid` as a placeholder that will be overridden by overlays. The ingress routes all paths (`/`) to the web-vite service.
</action>
<acceptance_criteria>
- `infra/k8s/web-vite/base/ingress.yaml` exists
- File contains Ingress named `web-vite` with apiVersion `networking.k8s.io/v1`
- Ingress class is `nginx`
- Annotations include cert-manager.io/cluster-issuer: letsencrypt-prod
- Annotations include proxy-body-size: 50m, proxy-read-timeout: 300, proxy-send-timeout: 300
- Backend service name is `web-vite` on port 80
- Path is `/` with pathType `Prefix`
- Placeholder host is `web-vite.invalid`
- TLS secret name is `web-vite-tls`
</acceptance_criteria>
</task>

<task>
<id>4</id>
<description>Create base kustomization</description>
<read_first>
- infra/k8s/web/base/kustomization.yaml (reference pattern)
- infra/k8s/web-vite/base/deployment.yaml, service.yaml, ingress.yaml (created manifests)
</read_first>
<action>
Create `infra/k8s/web-vite/base/kustomization.yaml` with the following content:

```yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - deployment.yaml
  - service.yaml
  - ingress.yaml

commonLabels:
  app.kubernetes.io/name: web-vite
  app.kubernetes.io/component: frontend
  app.kubernetes.io/part-of: khanect-omni
```

This kustomization includes all base resources and applies common labels for resource identification.
</action>
<acceptance_criteria>
- `infra/k8s/web-vite/base/kustomization.yaml` exists
- File contains Kustomization with apiVersion `kustomize.config.k8s.io/v1beta1`
- Resources list includes deployment.yaml, service.yaml, ingress.yaml
- Common labels include app.kubernetes.io/name: web-vite
- Common labels include app.kubernetes.io/component: frontend
</acceptance_criteria>
</task>

<task>
<id>5</id>
<description>Verify base manifests with kustomize</description>
<read_first>
- infra/k8s/web-vite/base/kustomization.yaml
- All created manifest files
</read_first>
<action>
Run kustomize to verify the base manifests render correctly:

```bash
kubectl kustomize infra/k8s/web-vite/base > /tmp/web-vite-base-manifests.yaml
```

Verify the output contains:
1. Deployment with correct name and image
2. Service with correct selector
3. Ingress with correct backend service

Check for any validation errors:

```bash
kubectl kustomize infra/k8s/web-vite/base | kubectl apply --dry-run=client -f -
```

The dry-run should complete without errors.
</action>
<acceptance_criteria>
- `kubectl kustomize infra/k8s/web-vite/base` renders without errors
- Output contains Deployment named `web-vite`
- Output contains Service named `web-vite`
- Output contains Ingress named `web-vite`
- `kubectl apply --dry-run=client` succeeds with no errors
</acceptance_criteria>
</task>

## Verification Criteria

1. **Manifest Structure**: All 4 base manifests exist and are valid YAML
2. **Kustomize Integration**: Base kustomization renders without errors
3. **Dry-Run**: `kubectl apply --dry-run` succeeds
4. **Consistency**: Labels, selectors, and names follow established patterns
5. **SSR Ready**: Deployment configured for Node.js SSR with proper probes

## Must-Haves for Goal-Backward Verification

- [ ] Deployment manifest exists with proper SSR configuration
- [ ] Service manifest exists with ClusterIP and correct selector
- [ ] Ingress manifest exists with TLS and nginx class
- [ ] Kustomization file includes all resources
- [ ] kubectl kustomize renders complete manifests
- [ ] Health check endpoint path is `/api/health`
