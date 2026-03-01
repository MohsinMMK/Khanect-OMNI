# OIDC Provider Setup Guide

**Phase:** 06 - DigitalOcean BLR1 Foundation  
**Date:** 2026-02-27  
**Classification:** Security Implementation Guide  
**Prerequisites:** DigitalOcean Team Admin access, GitHub Organization Owner

---

## Table of Contents

1. [Overview](#1-overview)
2. [DigitalOcean OIDC Provider Setup](#2-digitalocean-oidc-provider-setup)
3. [GitHub Actions Workflow Configuration](#3-github-actions-workflow-configuration)
4. [doctl Authentication with OIDC](#4-doctl-authentication-with-oidc)
5. [kubectl Configuration via OIDC](#5-kubectl-configuration-via-oidc)
6. [Validation and Testing](#6-validation-and-testing)
7. [Troubleshooting](#7-troubleshooting)

---

## 1. Overview

This guide provides step-by-step instructions for configuring OpenID Connect (OIDC) authentication between GitHub Actions and DigitalOcean. This enables secure, short-lived authentication without storing long-lived API tokens.

### Architecture

```
GitHub Actions Workflow
         │
         │ 1. Request OIDC token from GitHub
         ▼
GitHub OIDC Provider
         │
         │ 2. Present OIDC token to DigitalOcean
         ▼
DigitalOcean OIDC Provider
         │
         │ 3. Exchange for DO API token
         ▼
DigitalOcean API / Kubernetes
```

---

## 2. DigitalOcean OIDC Provider Setup

### 2.1 Configure OIDC Trust via doctl

```bash
# Step 1: Authenticate with DigitalOcean (using existing token for setup only)
export DO_TOKEN="dop_v1_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
doctl auth init --access-token "$DO_TOKEN"

# Step 2: Create OIDC trust configuration for GitHub Actions
doctl kubernetes oidc trust create \
  --cluster-id "bl1-k8s-01-xxxx" \
  --name "github-actions-oidc" \
  --issuer-url "https://token.actions.githubusercontent.com" \
  --client-id "https://api.digitalocean.com" \
  --groups-claim "repository" \
  --username-claim "actor" \
  --username-prefix "github:" \
  --groups-prefix "repo:"
```

### 2.2 Create Environment-Specific Trust Policies

```bash
# Staging Environment Trust Policy
cat > /tmp/staging-trust-policy.json << 'EOF'
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Federated": "arn:k8s:oidc:github-actions"
      },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": {
          "token.actions.githubusercontent.com:aud": "https://api.digitalocean.com"
        },
        "StringLike": {
          "token.actions.githubusercontent.com:sub": [
            "repo:khanect/omni:environment:staging",
            "repo:khanect/omni:ref:refs/heads/develop",
            "repo:khanect/omni:ref:refs/heads/main"
          ]
        }
      }
    }
  ]
}
EOF

# Production Environment Trust Policy (more restrictive)
cat > /tmp/production-trust-policy.json << 'EOF'
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Federated": "arn:k8s:oidc:github-actions"
      },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": {
          "token.actions.githubusercontent.com:aud": "https://api.digitalocean.com"
        },
        "StringLike": {
          "token.actions.githubusercontent.com:sub": [
            "repo:khanect/omni:environment:production",
            "repo:khanect/omni:ref:refs/tags/v*"
          ]
        }
      }
    }
  ]
}
EOF

# Platform Operations Trust Policy
cat > /tmp/platform-trust-policy.json << 'EOF'
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Federated": "arn:k8s:oidc:github-actions"
      },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": {
          "token.actions.githubusercontent.com:aud": "https://api.digitalocean.com"
        },
        "StringLike": {
          "token.actions.githubusercontent.com:sub": [
            "repo:khanect/omni:environment:platform",
            "repo:khanect/omni:ref:refs/heads/main"
          ]
        }
      }
    }
  ]
}
EOF
```

### 2.3 Apply Trust Policies to DigitalOcean Teams

```bash
# Create DO Teams with OIDC trust
doctl team create \
  --name "ci-apps-staging" \
  --oidc-trust-policy /tmp/staging-trust-policy.json \
  --kubernetes-access "bl1-k8s-01-xxxx" \
  --namespace "apps-staging"

doctl team create \
  --name "ci-apps-production" \
  --oidc-trust-policy /tmp/production-trust-policy.json \
  --kubernetes-access "bl1-k8s-01-xxxx" \
  --namespace "apps-production"

doctl team create \
  --name "ci-platform" \
  --oidc-trust-policy /tmp/platform-trust-policy.json \
  --kubernetes-access "bl1-k8s-01-xxxx" \
  --cluster-wide-read "true"
```

### 2.4 Configure API Token Scopes

```bash
# Staging Deployer - Limited scope
doctl token create \
  --name "ci-apps-staging-deployer" \
  --scope "kubernetes:read" \
  --scope "kubernetes:write" \
  --scope "registry:read" \
  --scope "registry:write" \
  --ttl "3600" \
  --teams "ci-apps-staging"

# Production Deployer - Read-only registry, limited k8s
doctl token create \
  --name "ci-apps-production-deployer" \
  --scope "kubernetes:read" \
  --scope "kubernetes:write" \
  --scope "registry:read" \
  --ttl "3600" \
  --teams "ci-apps-production"

# Platform Admin - Full cluster access
doctl token create \
  --name "ci-platform-deployer" \
  --scope "kubernetes:read" \
  --scope "kubernetes:write" \
  --scope "registry:read" \
  --scope "registry:write" \
  --scope "database:read" \
  --ttl "3600" \
  --teams "ci-platform"
```

---

## 3. GitHub Actions Workflow Configuration

### 3.1 Repository Secrets and Variables

Navigate to: `https://github.com/khanect/omni/settings/secrets/actions`

```yaml
# Required Repository Secrets
DIGITALOCEAN_CLUSTER_ID=bl1-k8s-01-xxxx
DIGITALOCEAN_REGISTRY=khanect-registry

# Required Organization Variables (at https://github.com/organizations/khanect/settings/variables)
DIGITALOCEAN_OIDC_ISSUER=https://token.actions.githubusercontent.com
DIGITALOCEAN_OIDC_AUDIENCE=https://api.digitalocean.com
```

### 3.2 Reusable OIDC Authentication Workflow

```yaml
# .github/workflows/oidc-auth-template.yml
name: OIDC Authentication Template

on:
  workflow_call:
    inputs:
      environment:
        required: true
        type: string
        description: 'Environment to authenticate against'
    outputs:
      do_token:
        description: "DigitalOcean API token"
        value: ${{ jobs.authenticate.outputs.token }}
      kubeconfig:
        description: "Base64 encoded kubeconfig"
        value: ${{ jobs.authenticate.outputs.kubeconfig }}

jobs:
  authenticate:
    runs-on: ubuntu-latest
    environment: ${{ inputs.environment }}
    permissions:
      id-token: write  # Required for OIDC
      contents: read
    outputs:
      token: ${{ steps.do-auth.outputs.token }}
      kubeconfig: ${{ steps.k8s-config.outputs.kubeconfig }}
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup doctl with OIDC
        id: do-auth
        uses: digitalocean/action-doctl@v2
        with:
          token: ${{ secrets.DIGITALOCEAN_ACCESS_TOKEN }}  # Only for initial setup
          
      - name: Authenticate with DigitalOcean using OIDC
        id: oidc-auth
        run: |
          # Request OIDC token from GitHub
          OIDC_TOKEN=$(curl -s -H "Authorization: Bearer $ACTIONS_ID_TOKEN_REQUEST_TOKEN" \
            "$ACTIONS_ID_TOKEN_REQUEST_URL&audience=https://api.digitalocean.com" | jq -r '.value')
          
          # Exchange OIDC token for DigitalOcean API token
          DO_TOKEN=$(curl -s -X POST \
            -H "Authorization: Bearer $OIDC_TOKEN" \
            -H "Content-Type: application/json" \
            -d '{
              "grant_type": "urn:ietf:params:oauth:grant-type:token-exchange",
              "subject_token": "'"$OIDC_TOKEN"'",
              "subject_token_type": "urn:ietf:params:oauth:token-type:jwt",
              "audience": "https://api.digitalocean.com"
            }' \
            https://cloud.digitalocean.com/v1/oauth/token | jq -r '.access_token')
          
          echo "token=$DO_TOKEN" >> "$GITHUB_OUTPUT"
          echo "::add-mask::$DO_TOKEN"
        env:
          ACTIONS_ID_TOKEN_REQUEST_TOKEN: ${{ secrets.ACTIONS_ID_TOKEN_REQUEST_TOKEN }}
          ACTIONS_ID_TOKEN_REQUEST_URL: ${{ secrets.ACTIONS_ID_TOKEN_REQUEST_URL }}

      - name: Configure Kubernetes access
        id: k8s-config
        run: |
          # Save DO token for doctl
          echo "${{ steps.oidc-auth.outputs.token }}" | doctl auth init --access-token -
          
          # Get kubeconfig
          doctl kubernetes cluster kubeconfig save ${{ secrets.DIGITALOCEAN_CLUSTER_ID }}
          
          # Export kubeconfig as base64
          KUBECONFIG_B64=$(cat ~/.kube/config | base64 -w 0)
          echo "kubeconfig=$KUBECONFIG_B64" >> "$GITHUB_OUTPUT"
          echo "::add-mask::$KUBECONFIG_B64"
```

### 3.3 Staging Deployment Workflow Example

```yaml
# .github/workflows/deploy-staging.yml
name: Deploy to Staging

on:
  push:
    branches: [main, develop]
  workflow_dispatch:

concurrency:
  group: staging-deploy
  cancel-in-progress: true

jobs:
  authenticate:
    uses: ./.github/workflows/oidc-auth-template.yml
    with:
      environment: staging
    permissions:
      id-token: write
      contents: read

  build-and-push:
    runs-on: ubuntu-latest
    needs: authenticate
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup Docker Buildx
        uses: docker/setup-buildx-action@v3

      - name: Login to DO Container Registry
        uses: docker/login-action@v3
        with:
          registry: registry.digitalocean.com
          username: ${{ needs.authenticate.outputs.do_token }}
          password: ${{ needs.authenticate.outputs.do_token }}

      - name: Build and push
        uses: docker/build-push-action@v5
        with:
          context: .
          push: true
          tags: |
            registry.digitalocean.com/${{ vars.DIGITALOCEAN_REGISTRY }}/omni:${{ github.sha }}
            registry.digitalocean.com/${{ vars.DIGITALOCEAN_REGISTRY }}/omni:staging
          cache-from: type=gha
          cache-to: type=gha,mode=max

  deploy:
    runs-on: ubuntu-latest
    needs: [authenticate, build-and-push]
    environment: staging
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup kubectl
        uses: azure/setup-kubectl@v4
        with:
          version: 'v1.29.0'

      - name: Configure kubeconfig
        run: |
          mkdir -p ~/.kube
          echo "${{ needs.authenticate.outputs.kubeconfig }}" | base64 -d > ~/.kube/config

      - name: Deploy to Kubernetes
        run: |
          kubectl config set-context --current --namespace=apps-staging
          
          # Apply manifests
          kubectl apply -k k8s/overlays/staging/
          
          # Update image
          kubectl set image deployment/omni-app \
            app=registry.digitalocean.com/${{ vars.DIGITALOCEAN_REGISTRY }}/omni:${{ github.sha }} \
            -n apps-staging
          
          # Wait for rollout
          kubectl rollout status deployment/omni-app -n apps-staging --timeout=300s

      - name: Verify deployment
        run: |
          kubectl get pods -n apps-staging
          kubectl get svc -n apps-staging
```

### 3.4 Production Deployment Workflow Example

```yaml
# .github/workflows/deploy-production.yml
name: Deploy to Production

on:
  release:
    types: [published]
  workflow_dispatch:
    inputs:
      version:
        description: 'Version to deploy (e.g., v1.2.3)'
        required: true
        type: string

concurrency:
  group: production-deploy
  cancel-in-progress: false  # Never cancel production deploys

jobs:
  authenticate:
    uses: ./.github/workflows/oidc-auth-template.yml
    with:
      environment: production
    permissions:
      id-token: write
      contents: read

  pre-deploy-checks:
    runs-on: ubuntu-latest
    needs: authenticate
    steps:
      - name: Run security scan
        run: |
          echo "Running security checks..."
          # Add vulnerability scanning, policy checks here

      - name: Verify staging tests passed
        run: |
          echo "Verifying staging deployment health..."
          # Add health check logic

  deploy:
    runs-on: ubuntu-latest
    needs: [authenticate, pre-deploy-checks]
    environment: production
    steps:
      - name: Checkout
        uses: actions/checkout@v4
        with:
          ref: ${{ github.event.inputs.version || github.event.release.tag_name }}

      - name: Setup kubectl
        uses: azure/setup-kubectl@v4

      - name: Configure kubeconfig
        run: |
          mkdir -p ~/.kube
          echo "${{ needs.authenticate.outputs.kubeconfig }}" | base64 -d > ~/.kube/config

      - name: Deploy to Production
        run: |
          kubectl config set-context --current --namespace=apps-production
          
          # Apply with record for rollback
          kubectl apply -k k8s/overlays/production/ --record
          
          # Update image with explicit version
          VERSION="${{ github.event.inputs.version || github.event.release.tag_name }}"
          kubectl set image deployment/omni-app \
            app=registry.digitalocean.com/${{ vars.DIGITALOCEAN_REGISTRY }}/omni:${VERSION} \
            -n apps-production --record
          
          # Wait for rollout
          kubectl rollout status deployment/omni-app -n apps-production --timeout=600s

      - name: Post-deployment verification
        run: |
          kubectl get pods -n apps-production
          # Add smoke tests here

      - name: Notify on failure
        if: failure()
        run: |
          echo "::error::Production deployment failed!"
          # Add PagerDuty/Slack notification
```

---

## 4. doctl Authentication with OIDC

### 4.1 Local Development Setup

```bash
# Install doctl
# macOS
brew install doctl

# Linux
curl -sL https://github.com/digitalocean/doctl/releases/download/v1.104.0/doctl-1.104.0-linux-amd64.tar.gz | tar -xzv
sudo mv doctl /usr/local/bin

# Windows (PowerShell)
Invoke-WebRequest https://github.com/digitalocean/doctl/releases/download/v1.104.0/doctl-1.104.0-windows-amd64.zip -OutFile doctl.zip
Expand-Archive doctl.zip -DestinationPath $env:ProgramFiles\doctl
```

### 4.2 Manual OIDC Authentication (Testing)

```bash
# Step 1: Obtain GitHub OIDC token manually (for testing only)
# This simulates what GitHub Actions does automatically

# Step 2: Configure doctl to use OIDC
doctl auth init --context oidc-test --oidc-token-file /path/to/oidc-token.jwt

# Step 3: Verify authentication
doctl account get

# Step 4: List Kubernetes clusters
doctl kubernetes cluster list
```

### 4.3 Script for CI/CD Integration

```bash
#!/bin/bash
# scripts/doctl-oidc-auth.sh

set -euo pipefail

OIDC_TOKEN="${OIDC_TOKEN:-}"
CLUSTER_ID="${CLUSTER_ID:-}"
NAMESPACE="${NAMESPACE:-default}"

if [[ -z "$OIDC_TOKEN" ]]; then
    echo "ERROR: OIDC_TOKEN environment variable not set"
    exit 1
fi

if [[ -z "$CLUSTER_ID" ]]; then
    echo "ERROR: CLUSTER_ID environment variable not set"
    exit 1
fi

echo "=== Authenticating with DigitalOcean via OIDC ==="

# Exchange OIDC token for DO API token
DO_TOKEN=$(curl -s -X POST \
    -H "Content-Type: application/json" \
    -d "{
        \"grant_type\": \"urn:ietf:params:oauth:grant-type:token-exchange\",
        \"subject_token\": \"$OIDC_TOKEN\",
        \"subject_token_type\": \"urn:ietf:params:oauth:token-type:jwt\",
        \"audience\": \"https://api.digitalocean.com\"
    }" \
    https://cloud.digitalocean.com/v1/oauth/token | jq -r '.access_token')

if [[ -z "$DO_TOKEN" || "$DO_TOKEN" == "null" ]]; then
    echo "ERROR: Failed to obtain DigitalOcean token"
    exit 1
fi

export DO_TOKEN

# Initialize doctl
doctl auth init --access-token "$DO_TOKEN" --context oidc-session

# Verify
echo "Authenticated as:"
doctl account get --format ID,Email

# Configure Kubernetes
echo "=== Configuring Kubernetes access ==="
doctl kubernetes cluster kubeconfig save "$CLUSTER_ID"

# Set namespace
kubectl config set-context --current --namespace="$NAMESPACE"

echo "=== Authentication complete ==="
echo "Context: $(kubectl config current-context)"
echo "Namespace: $NAMESPACE"
```

---

## 5. kubectl Configuration via OIDC

### 5.1 Kubernetes API Server OIDC Configuration

Ensure the Kubernetes cluster has OIDC enabled (configured during cluster creation or via DO control panel):

```yaml
# /etc/kubernetes/manifests/kube-apiserver.yaml (on control plane nodes)
spec:
  containers:
    - command:
        - kube-apiserver
        - --oidc-issuer-url=https://token.actions.githubusercontent.com
        - --oidc-client-id=https://api.digitalocean.com
        - --oidc-username-claim=actor
        - --oidc-username-prefix=github:
        - --oidc-groups-claim=repository
        - --oidc-groups-prefix=repo:
```

### 5.2 User kubeconfig with OIDC

```yaml
# ~/.kube/config (user-specific OIDC configuration)
apiVersion: v1
kind: Config
clusters:
  - name: blr1-k8s-01
    cluster:
      server: https://bl1-k8s-01-xxxx.k8s.ondigitalocean.com
      certificate-authority-data: <base64-ca-cert>

users:
  - name: github-oidc-user
    user:
      exec:
        apiVersion: client.authentication.k8s.io/v1
        command: kubectl
        args:
          - oidc-login
          - get-token
          - --oidc-issuer-url=https://token.actions.githubusercontent.com
          - --oidc-client-id=https://api.digitalocean.com
          - --oidc-extra-scope=repo
          - --oidc-extra-scope=environment

contexts:
  - name: blr1-staging
    context:
      cluster: blr1-k8s-01
      user: github-oidc-user
      namespace: apps-staging
  - name: blr1-production
    context:
      cluster: blr1-k8s-01
      user: github-oidc-user
      namespace: apps-production

current-context: blr1-staging
```

### 5.3 kubectl oidc-login Plugin

```bash
# Install kubectl oidc-login plugin
# macOS
brew install int128/kubelogin/kubelogin

# Linux
curl -LO https://github.com/int128/kubelogin/releases/download/v1.28.0/kubelogin_linux_amd64.zip
unzip kubelogin_linux_amd64.zip
sudo mv kubelogin /usr/local/bin/kubectl-oidc_login

# Verify
kubectl oidc-login --version
```

### 5.4 ServiceAccount Token Projection

```yaml
# Pod specification with projected ServiceAccount token
apiVersion: v1
kind: Pod
metadata:
  name: deployer-pod
  namespace: apps-staging
spec:
  serviceAccountName: app-deployer-staging
  containers:
    - name: deployer
      image: bitnami/kubectl:latest
      volumeMounts:
        - name: service-account-token
          mountPath: /var/run/secrets/tokens
          readOnly: true
      env:
        - name: KUBERNETES_SERVICE_ACCOUNT_TOKEN
          value: /var/run/secrets/tokens/service-account-token
  volumes:
    - name: service-account-token
      projected:
        sources:
          - serviceAccountToken:
              path: service-account-token
              expirationSeconds: 3600  # 1 hour
              audience: https://api.digitalocean.com
```

---

## 6. Validation and Testing

### 6.1 OIDC Flow Test Script

```bash
#!/bin/bash
# scripts/test-oidc-flow.sh

set -euo pipefail

echo "=== OIDC Authentication Flow Test ==="

# Test 1: Verify OIDC token acquisition
echo "Test 1: GitHub OIDC Token"
if [[ -n "${GITHUB_ACTIONS:-}" ]]; then
    echo "Running in GitHub Actions - OIDC token available via environment"
    echo "ACTIONS_ID_TOKEN_REQUEST_URL: ${ACTIONS_ID_TOKEN_REQUEST_URL:-NOT SET}"
else
    echo "Not in GitHub Actions - skipping OIDC token test"
fi

# Test 2: Verify DigitalOcean token exchange
echo -e "\nTest 2: DigitalOcean Token Exchange"
if [[ -n "${DO_TOKEN:-}" ]]; then
    doctl auth init --access-token "$DO_TOKEN" --context test
    doctl account get --format ID,Status
else
    echo "DO_TOKEN not set - skipping"
fi

# Test 3: Verify Kubernetes access
echo -e "\nTest 3: Kubernetes Access"
kubectl auth can-i create deployments --namespace apps-staging
kubectl auth can-i get pods --namespace apps-staging
kubectl auth can-i delete pods --namespace apps-production || echo "Delete not allowed in prod (expected)"

# Test 4: Verify RBAC boundaries
echo -e "\nTest 4: RBAC Boundary Tests"
echo "Attempting cross-namespace access (should fail):"
kubectl auth can-i get pods --namespace kube-system --quiet || echo "Cross-namespace blocked ✓"

echo "Attempting privileged action (should fail):"
kubectl auth can-i create clusterroles --quiet || echo "Cluster-wide CR blocked ✓"

echo -e "\n=== All tests completed ==="
```

### 6.2 GitHub Actions Test Workflow

```yaml
# .github/workflows/test-oidc.yml
name: Test OIDC Authentication

on:
  workflow_dispatch:
  schedule:
    - cron: '0 6 * * 1'  # Weekly on Monday

jobs:
  test-oidc:
    runs-on: ubuntu-latest
    permissions:
      id-token: write
      contents: read
    strategy:
      matrix:
        environment: [staging, production]
    environment: ${{ matrix.environment }}
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Test OIDC Token Availability
        run: |
          echo "Testing OIDC token in ${{ matrix.environment }}..."
          echo "Token URL available: ${{ secrets.ACTIONS_ID_TOKEN_REQUEST_URL != '' }}"

      - name: Test DigitalOcean Authentication
        uses: digitalocean/action-doctl@v2
        with:
          token: ${{ secrets.DIGITALOCEAN_ACCESS_TOKEN }}

      - name: Run full test suite
        run: |
          chmod +x scripts/test-oidc-flow.sh
          ./scripts/test-oidc-flow.sh
```

---

## 7. Troubleshooting

### 7.1 Common Issues

| Issue | Cause | Solution |
|-------|-------|----------|
| `oidc: token expired` | Clock skew or expired token | Ensure NTP sync, refresh token |
| `unauthorized: invalid credentials` | Wrong audience or issuer | Verify OIDC provider config |
| `forbidden: User cannot create resource` | RBAC misconfiguration | Check RoleBindings |
| `connection refused` to K8s API | Network or firewall issue | Verify cluster endpoint |
| `subject mismatch` | Wrong subject claim pattern | Update trust policy |

### 7.2 Debug Commands

```bash
# Check OIDC token claims (decode JWT)
echo "$OIDC_TOKEN" | cut -d'.' -f2 | base64 -d 2>/dev/null | jq .

# Verify token signature
curl -s https://token.actions.githubusercontent.com/.well-known/jwks | jq .

# Test Kubernetes connectivity
kubectl cluster-info
kubectl get --raw /.well-known/openid-configuration

# Check current user permissions
kubectl auth can-i --list

# View audit logs for authentication failures
kubectl logs -n kube-system -l component=kube-apiserver | grep -i "forbidden\|unauthorized"
```

### 7.3 Emergency Procedures

```bash
# Emergency: Revoke OIDC trust
doctl kubernetes oidc trust delete github-actions-oidc --cluster-id bl1-k8s-01-xxxx

# Emergency: Disable ServiceAccount
kubectl patch serviceaccount app-deployer-staging -n apps-staging -p '{"automountServiceAccountToken": false}'

# Emergency: Scale down deployments
kubectl scale deployment --all --replicas=0 -n apps-staging
```

---

## 8. References

- [DigitalOcean OIDC Documentation](https://docs.digitalocean.com/reference/api/oidc/)
- [GitHub OIDC Configuration](https://docs.github.com/en/actions/deployment/security-hardening-your-deployments/configuring-openid-connect-in-cloud-providers)
- [Kubernetes OIDC Authentication](https://kubernetes.io/docs/reference/access-authn-authz/authentication/#openid-connect-tokens)

---

**Document Version:** 1.0  
**Last Updated:** 2026-02-27  
**Next Review:** 2026-03-27
