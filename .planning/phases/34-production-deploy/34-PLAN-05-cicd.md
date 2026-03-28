---
wave: 3
depends_on: ['34-PLAN-01-docker', '34-PLAN-02-k8s-base', '34-PLAN-03-k8s-overlays']
estimated_effort: 3h
files_modified:
  - .github/workflows/deploy-web-vite-staging.yaml
  - .github/workflows/deploy-web-vite-production.yaml
autonomous: true
---

# Plan 34-05: CI/CD Workflow Integration

## Objective

Create GitHub Actions workflows for deploying web-vite to staging and production environments, following the patterns from existing deployment workflows while adapting for TanStack Start SSR requirements.

## Tasks

<task>
<id>1</id>
<description>Create staging deployment workflow</description>
<read_first>
- .github/workflows/deploy-staging.yaml (reference pattern for existing web deployment)
- .github/workflows/web-vite-ci.yml (existing web-vite CI workflow)
- infra/docker/web-vite.Dockerfile (container build process)
- infra/k8s/web-vite/overlays/staging/kustomization.yaml (staging configuration)
</read_first>
<action>
Create `.github/workflows/deploy-web-vite-staging.yaml` with the following content:

```yaml
name: Deploy Web-Vite Staging

on:
  push:
    branches: [main, master]
    paths:
      - 'apps/web-vite/**'
      - 'packages/**'
      - 'infra/docker/web-vite.Dockerfile'
      - 'infra/k8s/web-vite/**'
      - '.github/workflows/deploy-web-vite-staging.yaml'
  workflow_dispatch:

concurrency:
  group: deploy-web-vite-staging
  cancel-in-progress: false

env:
  FORCE_JAVASCRIPT_ACTIONS_TO_NODE24: true
  DOCTL_VERSION: v1.153.0
  DOCR_REGISTRY: registry.digitalocean.com/khanect-omni

jobs:
  ci-gate:
    name: CI gate
    uses: ./.github/workflows/web-vite-ci.yml
    secrets: inherit

  deploy-prereq:
    name: Check deploy prerequisites
    runs-on: self-hosted
    outputs:
      can_deploy: ${{ steps.check.outputs.can_deploy }}
    steps:
      - uses: actions/checkout@v5

      - id: check
        env:
          DO_TOKEN: ${{ secrets.DIGITALOCEAN_ACCESS_TOKEN }}
          DOKS_CLUSTER_ID: ${{ secrets.DOKS_CLUSTER_ID }}
        run: |
          if [ -n "$DO_TOKEN" ] && [ -n "$DOKS_CLUSTER_ID" ]; then
            echo "can_deploy=true" >> "$GITHUB_OUTPUT"
          else
            echo "can_deploy=false" >> "$GITHUB_OUTPUT"
            echo "::notice::Skipping deploy — missing secrets. Required: DIGITALOCEAN_ACCESS_TOKEN, DOKS_CLUSTER_ID"
          fi

  build-and-deploy:
    name: Build & deploy to staging
    runs-on: self-hosted
    if: ${{ needs.deploy-prereq.outputs.can_deploy == 'true' }}
    needs: [ci-gate, deploy-prereq]
    environment: staging

    steps:
      - uses: actions/checkout@v5

      # --- Install tools ---
      - name: Install doctl
        run: |
          curl -fsSLo doctl.tar.gz "https://github.com/digitalocean/doctl/releases/download/${DOCTL_VERSION}/doctl-${DOCTL_VERSION#v}-linux-amd64.tar.gz"
          tar -xzf doctl.tar.gz doctl
          sudo install -m 0755 doctl /usr/local/bin/doctl
          rm -f doctl doctl.tar.gz
          doctl version
          doctl auth init -t ${{ secrets.DIGITALOCEAN_ACCESS_TOKEN }}

      - name: Configure DOCR credentials
        run: |
          export DOCKER_CONFIG="$RUNNER_TEMP/docr-config"
          rm -rf "$DOCKER_CONFIG"
          mkdir -p "$DOCKER_CONFIG"
          docker logout registry.digitalocean.com >/dev/null 2>&1 || true
          doctl registry login --expiry-seconds 600
          echo "DOCKER_CONFIG=$DOCKER_CONFIG" >> "$GITHUB_ENV"

      - name: Install kubectl + kustomize
        run: |
          if ! command -v kubectl &> /dev/null; then
            curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
            chmod +x kubectl
            sudo mv kubectl /usr/local/bin/
          fi
          if ! command -v kustomize &> /dev/null; then
            curl -s "https://raw.githubusercontent.com/kubernetes-sigs/kustomize/master/hack/install_kustomize.sh" | bash
            sudo mv kustomize /usr/local/bin/
          fi
          kubectl version --client
          kustomize version

      - name: Configure kubectl
        run: doctl kubernetes cluster kubeconfig save ${{ secrets.DOKS_CLUSTER_ID }}

      # --- Build and push Docker image ---
      - name: Build web-vite Docker image
        run: |
          docker build \
            -f infra/docker/web-vite.Dockerfile \
            -t khanect-web-vite:${{ github.sha }} \
            .

      - name: Push web-vite image to DOCR
        run: |
          docker tag khanect-web-vite:${{ github.sha }} ${{ env.DOCR_REGISTRY }}/web-vite:${{ github.sha }}
          docker tag khanect-web-vite:${{ github.sha }} ${{ env.DOCR_REGISTRY }}/web-vite:staging
          docker push ${{ env.DOCR_REGISTRY }}/web-vite:${{ github.sha }}
          docker push ${{ env.DOCR_REGISTRY }}/web-vite:staging

      # --- Deploy to staging ---
      - name: Set image tag in staging overlay
        working-directory: infra/k8s/web-vite/overlays/staging
        run: |
          kustomize edit set image \
            registry.digitalocean.com/khanect-omni/web-vite=${{ env.DOCR_REGISTRY }}/web-vite:${{ github.sha }}

      - name: Verify staging overlay render
        run: kubectl kustomize infra/k8s/web-vite/overlays/staging > /tmp/web-vite-staging-manifests.yaml

      - name: Apply web-vite staging manifests
        run: kubectl apply -k infra/k8s/web-vite/overlays/staging

      - name: Wait for rollout
        run: |
          kubectl -n apps-staging rollout status deployment/web-vite --timeout=300s

      - name: Verify deployment
        run: |
          kubectl -n apps-staging get deployment web-vite
          kubectl -n apps-staging get pods -l app=web-vite
```

Key features:
- Triggers on web-vite code changes
- Requires CI gate (test, typecheck, lint, build) to pass first
- Builds and pushes Docker image to DOCR
- Updates kustomize overlay with new image tag
- Applies manifests and waits for rollout
- Uses self-hosted runner for DOKS access
</action>
<acceptance_criteria>
- `.github/workflows/deploy-web-vite-staging.yaml` exists
- Workflow triggers on push to main/master with paths including apps/web-vite/**, packages/**, infra/docker/web-vite.Dockerfile, infra/k8s/web-vite/**
- Workflow has concurrency group `deploy-web-vite-staging`
- Job ci-gate references `./.github/workflows/web-vite-ci.yml`
- Job deploy-prereq checks for DIGITALOCEAN_ACCESS_TOKEN and DOKS_CLUSTER_ID
- Job build-and-deploy runs on self-hosted runner
- Workflow installs doctl, kubectl, kustomize
- Docker build uses `-f infra/docker/web-vite.Dockerfile`
- Image is tagged with SHA and `staging`, pushed to DOCR
- kustomize edit set image updates the staging overlay
- Workflow applies manifests with `kubectl apply -k infra/k8s/web-vite/overlays/staging`
- Workflow waits for rollout with `kubectl rollout status`
</acceptance_criteria>
</task>

<task>
<id>2</id>
<description>Create production deployment workflow</description>
<read_first>
- .github/workflows/deploy-production.yaml (reference pattern if exists)
- .github/workflows/deploy-staging.yaml (staging workflow patterns)
- .github/workflows/deploy-web-vite-staging.yaml (created staging workflow)
- infra/k8s/web-vite/overlays/production/kustomization.yaml (production configuration)
- .planning/phases/34-production-deploy/34-CONTEXT.md (decisions D-11 to D-13: staging gate, D-18: rollback)
</read_first>
<action>
Create `.github/workflows/deploy-web-vite-production.yaml` with the following content:

```yaml
name: Deploy Web-Vite Production

on:
  workflow_dispatch:
    inputs:
      image_tag:
        description: 'Image tag to deploy (SHA from staging deploy)'
        required: true
        type: string

concurrency:
  group: deploy-web-vite-production
  cancel-in-progress: false

env:
  FORCE_JAVASCRIPT_ACTIONS_TO_NODE24: true
  DOCTL_VERSION: v1.153.0
  DOCR_REGISTRY: registry.digitalocean.com/khanect-omni

jobs:
  deploy-prereq:
    name: Check deploy prerequisites
    runs-on: self-hosted
    outputs:
      can_deploy: ${{ steps.check.outputs.can_deploy }}
      image_exists: ${{ steps.verify.outputs.exists }}
    steps:
      - uses: actions/checkout@v5

      - id: check
        env:
          DO_TOKEN: ${{ secrets.DIGITALOCEAN_ACCESS_TOKEN }}
          DOKS_CLUSTER_ID: ${{ secrets.DOKS_CLUSTER_ID }}
        run: |
          if [ -n "$DO_TOKEN" ] && [ -n "$DOKS_CLUSTER_ID" ]; then
            echo "can_deploy=true" >> "$GITHUB_OUTPUT"
          else
            echo "can_deploy=false" >> "$GITHUB_OUTPUT"
            echo "::notice::Skipping deploy — missing secrets. Required: DIGITALOCEAN_ACCESS_TOKEN, DOKS_CLUSTER_ID"
          fi

      - name: Install doctl
        if: steps.check.outputs.can_deploy == 'true'
        run: |
          curl -fsSLo doctl.tar.gz "https://github.com/digitalocean/doctl/releases/download/${DOCTL_VERSION}/doctl-${DOCTL_VERSION#v}-linux-amd64.tar.gz"
          tar -xzf doctl.tar.gz doctl
          sudo install -m 0755 doctl /usr/local/bin/doctl
          rm -f doctl doctl.tar.gz
          doctl auth init -t ${{ secrets.DIGITALOCEAN_ACCESS_TOKEN }}

      - id: verify
        if: steps.check.outputs.can_deploy == 'true'
        run: |
          # Verify image exists in DOCR
          if doctl registry repository list-tags web-vite | grep -q "${{ github.event.inputs.image_tag }}"; then
            echo "exists=true" >> "$GITHUB_OUTPUT"
          else
            echo "exists=false" >> "$GITHUB_OUTPUT"
            echo "::error::Image tag ${{ github.event.inputs.image_tag }} not found in DOCR"
            exit 1
          fi

  deploy:
    name: Deploy to production
    runs-on: self-hosted
    if: ${{ needs.deploy-prereq.outputs.can_deploy == 'true' && needs.deploy-prereq.outputs.image_exists == 'true' }}
    needs: [deploy-prereq]
    environment: production

    steps:
      - uses: actions/checkout@v5

      # --- Install tools ---
      - name: Install doctl
        run: |
          curl -fsSLo doctl.tar.gz "https://github.com/digitalocean/doctl/releases/download/${DOCTL_VERSION}/doctl-${DOCTL_VERSION#v}-linux-amd64.tar.gz"
          tar -xzf doctl.tar.gz doctl
          sudo install -m 0755 doctl /usr/local/bin/doctl
          rm -f doctl doctl.tar.gz
          doctl auth init -t ${{ secrets.DIGITALOCEAN_ACCESS_TOKEN }}

      - name: Install kubectl + kustomize
        run: |
          if ! command -v kubectl &> /dev/null; then
            curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
            chmod +x kubectl
            sudo mv kubectl /usr/local/bin/
          fi
          if ! command -v kustomize &> /dev/null; then
            curl -s "https://raw.githubusercontent.com/kubernetes-sigs/kustomize/master/hack/install_kustomize.sh" | bash
            sudo mv kustomize /usr/local/bin/
          fi
          kubectl version --client
          kustomize version

      - name: Configure kubectl
        run: doctl kubernetes cluster kubeconfig save ${{ secrets.DOKS_CLUSTER_ID }}

      # --- Deploy to production ---
      - name: Set image tag in production overlay
        working-directory: infra/k8s/web-vite/overlays/production
        run: |
          kustomize edit set image \
            registry.digitalocean.com/khanect-omni/web-vite=${{ env.DOCR_REGISTRY }}/web-vite:${{ github.event.inputs.image_tag }}

      - name: Verify production overlay render
        run: kubectl kustomize infra/k8s/web-vite/overlays/production > /tmp/web-vite-production-manifests.yaml

      - name: Record pre-deploy revision
        run: |
          PREV_REVISION=$(kubectl -n apps-production get deployment/web-vite -o jsonpath='{.metadata.annotations.deployment\.kubernetes\.io/revision}' 2>/dev/null || echo "0")
          echo "PREV_REVISION=$PREV_REVISION" >> "$GITHUB_ENV"

      - name: Apply web-vite production manifests
        run: kubectl apply -k infra/k8s/web-vite/overlays/production

      - name: Wait for rollout
        run: |
          kubectl -n apps-production rollout status deployment/web-vite --timeout=300s

      - name: Verify deployment
        run: |
          kubectl -n apps-production get deployment web-vite
          kubectl -n apps-production get pods -l app=web-vite

      - name: Output rollback command
        if: always()
        run: |
          echo "::notice::Rollback command if needed:"
          echo "kubectl -n apps-production rollout undo deployment/web-vite"
          echo "Current revision: $(kubectl -n apps-production get deployment/web-vite -o jsonpath='{.metadata.annotations.deployment\.kubernetes\.io/revision}')"
```

Key features:
- Manual trigger only (workflow_dispatch)
- Requires image tag input (must be validated in staging first)
- Verifies image exists in DOCR before deploying
- Records pre-deploy revision for rollback
- Outputs rollback command
- Production environment protection
</action>
<acceptance_criteria>
- `.github/workflows/deploy-web-vite-production.yaml` exists
- Workflow triggers only on workflow_dispatch with image_tag input
- Workflow has concurrency group `deploy-web-vite-production`
- Job deploy-prereq verifies DIGITALOCEAN_ACCESS_TOKEN and DOKS_CLUSTER_ID
- Job deploy-prereq verifies image exists in DOCR using doctl
- Job deploy runs on self-hosted runner
- Workflow installs doctl, kubectl, kustomize
- kustomize edit set image uses `github.event.inputs.image_tag`
- Workflow applies manifests with `kubectl apply -k infra/k8s/web-vite/overlays/production`
- Workflow records pre-deploy revision for rollback
- Workflow outputs rollback command
- Workflow has environment: production for approval gates
</acceptance_criteria>
</task>

<task>
<id>3</id>
<description>Create workflow for web-vite runtime environment sync</description>
<read_first>
- .github/workflows/deploy-staging.yaml (web-env secret sync pattern)
- .planning/phases/34-production-deploy/34-CONTEXT.md (decisions D-04 to D-07: runtime env injection)
- .planning/phases/34-production-deploy/34-RESEARCH.md (DPDP-compliant environment management)
</read_first>
<action>
Create `.github/workflows/sync-web-vite-env.yaml` with the following content:

```yaml
name: Sync Web-Vite Environment

on:
  workflow_dispatch:
    inputs:
      environment:
        description: 'Environment to sync'
        required: true
        type: choice
        options:
          - staging
          - production

env:
  DOCTL_VERSION: v1.153.0

jobs:
  sync-env:
    name: Sync environment secrets
    runs-on: self-hosted
    environment: ${{ github.event.inputs.environment }}

    steps:
      - uses: actions/checkout@v5

      - name: Install doctl
        run: |
          curl -fsSLo doctl.tar.gz "https://github.com/digitalocean/doctl/releases/download/${DOCTL_VERSION}/doctl-${DOCTL_VERSION#v}-linux-amd64.tar.gz"
          tar -xzf doctl.tar.gz doctl
          sudo install -m 0755 doctl /usr/local/bin/doctl
          rm -f doctl doctl.tar.gz
          doctl auth init -t ${{ secrets.DIGITALOCEAN_ACCESS_TOKEN }}

      - name: Install kubectl
        run: |
          if ! command -v kubectl &> /dev/null; then
            curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
            chmod +x kubectl
            sudo mv kubectl /usr/local/bin/
          fi

      - name: Configure kubectl
        run: doctl kubernetes cluster kubeconfig save ${{ secrets.DOKS_CLUSTER_ID }}

      - name: Sync environment to K8s secret
        env:
          ENVIRONMENT: ${{ github.event.inputs.environment }}
          NAMESPACE: apps-${{ github.event.inputs.environment }}
        run: |
          # Base64 encode values
          SUPABASE_URL_B64=$(printf '%s' '${{ secrets.SUPABASE_URL }}' | base64 | tr -d '\n')
          SUPABASE_ANON_KEY_B64=$(printf '%s' '${{ secrets.SUPABASE_ANON_KEY }}' | base64 | tr -d '\n')
          API_URL_B64=$(printf '%s' '${{ secrets.API_URL }}' | base64 | tr -d '\n')
          SITE_URL_B64=$(printf '%s' '${{ secrets.SITE_URL }}' | base64 | tr -d '\n')
          
          # Create or patch secret
          kubectl -n "$NAMESPACE" create secret generic web-vite-env \
            --from-literal=SUPABASE_URL='${{ secrets.SUPABASE_URL }}' \
            --from-literal=SUPABASE_ANON_KEY='${{ secrets.SUPABASE_ANON_KEY }}' \
            --from-literal=API_URL='${{ secrets.API_URL }}' \
            --from-literal=SITE_URL='${{ secrets.SITE_URL }}' \
            --dry-run=client -o yaml | kubectl apply -f -
          
          echo "::notice::Synced environment to $NAMESPACE/web-vite-env"

      - name: Restart deployment to pick up new env
        env:
          NAMESPACE: apps-${{ github.event.inputs.environment }}
        run: |
          kubectl -n "$NAMESPACE" rollout restart deployment/web-vite
          kubectl -n "$NAMESPACE" rollout status deployment/web-vite --timeout=120s
```

This workflow syncs GitHub secrets to Kubernetes secrets for runtime env injection.
</action>
<acceptance_criteria>
- `.github/workflows/sync-web-vite-env.yaml` exists
- Workflow triggers on workflow_dispatch with environment choice (staging/production)
- Workflow has environment protection matching selected environment
- Workflow installs doctl and kubectl
- Workflow creates/updates secret named `web-vite-env` in apps-{environment} namespace
- Secret includes keys: SUPABASE_URL, SUPABASE_ANON_KEY, API_URL, SITE_URL
- Workflow restarts deployment after secret update
- Workflow waits for rollout to complete
</acceptance_criteria>
</task>

<task>
<id>4</id>
<description>Validate workflow syntax with actionlint</description>
<read_first>
- .github/workflows/deploy-web-vite-staging.yaml
- .github/workflows/deploy-web-vite-production.yaml
- .github/workflows/sync-web-vite-env.yaml
</read_first>
<action>
Validate all created workflow files for syntax errors:

If actionlint is available locally:
```bash
actionlint .github/workflows/deploy-web-vite-staging.yaml
actionlint .github/workflows/deploy-web-vite-production.yaml
actionlint .github/workflows/sync-web-vite-env.yaml
```

Or use GitHub's workflow validation (will be checked on push):

Verify YAML syntax is valid:
```bash
python3 -c "import yaml; yaml.safe_load(open('.github/workflows/deploy-web-vite-staging.yaml'))"
python3 -c "import yaml; yaml.safe_load(open('.github/workflows/deploy-web-vite-production.yaml'))"
python3 -c "import yaml; yaml.safe_load(open('.github/workflows/sync-web-vite-env.yaml'))"
```

Check for common issues:
- Correct indentation
- Valid secret references (${{ secrets.XXX }})
- Valid input references (${{ github.event.inputs.XXX }})
- Valid needs references
</action>
<acceptance_criteria>
- All three workflow files pass YAML validation
- No syntax errors in workflow files
- Secret references use correct ${{ secrets.NAME }} syntax
- Input references use correct ${{ github.event.inputs.NAME }} syntax
- Job dependencies reference correct job names
</acceptance_criteria>
</task>

## Verification Criteria

1. **Staging Workflow**: Automatic deploy on web-vite changes
2. **Production Workflow**: Manual deploy with image tag verification
3. **Environment Sync**: Separate workflow for secret management
4. **Syntax Valid**: All workflows pass validation
5. **Security**: Environment protection, secret verification

## Must-Haves for Goal-Backward Verification

- [ ] Staging workflow triggers on web-vite code changes
- [ ] Staging workflow builds and pushes Docker image to DOCR
- [ ] Staging workflow deploys to apps-staging namespace
- [ ] Production workflow is manual trigger (workflow_dispatch)
- [ ] Production workflow requires image tag input
- [ ] Production workflow verifies image exists before deploy
- [ ] Production workflow deploys to apps-production namespace
- [ ] Environment sync workflow can update K8s secrets
- [ ] All workflows use self-hosted runner for DOKS access
- [ ] Workflows include rollout status checks
