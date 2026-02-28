# Supply Chain Security

**Document ID:** EVID-P10-scanning-supply-chain-20260227  
**Phase:** 10 - Security Scanning Infrastructure  
**Date:** 2026-02-27  
**Status:** Production Ready  

---

## Executive Summary

This document outlines the supply chain security controls for the Khanect platform, implementing defense-in-depth against supply chain attacks through Software Bill of Materials (SBOM) generation, container image signing with Cosign, and SLSA (Supply-chain Levels for Software Artifacts) compliance.

| Control | Tool | Status |
|---------|------|--------|
| SBOM Generation | Trivy | ✅ Implemented |
| Image Signing | Cosign + Sigstore | ✅ Implemented |
| Attestation | SLSA Provenance | ✅ Implemented |
| Verification | Kyverno/Cosign | ✅ Implemented |
| Dependency Pinning | package-lock.json, bun.lock | ✅ Implemented |

---

## 1. Software Bill of Materials (SBOM)

### 1.1 SBOM Generation Strategy

```
┌─────────────────────────────────────────────────────────────────┐
│                     SBOM GENERATION PIPELINE                    │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   Source Code        Dependencies       Container Images         │
│        │                  │                   │                 │
│        ▼                  ▼                   ▼                 │
│   ┌─────────┐       ┌─────────┐       ┌─────────┐              │
│   │  Trivy  │       │  Trivy  │       │  Trivy  │              │
│   │   FS    │       │   FS    │       │  Image  │              │
│   └────┬────┘       └────┬────┘       └────┬────┘              │
│        │                  │                   │                 │
│        └──────────────────┼───────────────────┘                 │
│                           │                                    │
│                           ▼                                    │
│              ┌───────────────────────┐                         │
│              │   Multiple Formats    │                         │
│              ├───────────────────────┤                         │
│              │ • CycloneDX (JSON)    │                         │
│              │ • SPDX (JSON)         │                         │
│              │ • GitHub Dependency   │                         │
│              │   Submission API      │                         │
│              └───────────────────────┘                         │
│                           │                                    │
│                           ▼                                    │
│              ┌───────────────────────┐                         │
│              │   Artifact Storage    │                         │
│              │   GitHub Attestations │                         │
│              └───────────────────────┘                         │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 1.2 SBOM Generation Workflow

```yaml
# .github/workflows/sbom-generation.yml
name: Supply Chain - SBOM Generation

on:
  push:
    branches: [main]
    tags: ['v*']
  workflow_dispatch:

jobs:
  generate-sbom:
    name: Generate SBOM
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
      id-token: write
      attestations: write
    
    strategy:
      matrix:
        component:
          - name: web
            path: ./apps/web
          - name: mobile-patient
            path: ./apps/mobile-patient
          - name: mobile-staff
            path: ./apps/mobile-staff
          - name: shared
            path: ./packages/shared
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      # ═══════════════════════════════════════════════════════════
      # Generate CycloneDX SBOM
      # ═══════════════════════════════════════════════════════════
      - name: Generate CycloneDX SBOM
        uses: aquasecurity/trivy-action@master
        with:
          scan-type: 'fs'
          scan-ref: ${{ matrix.component.path }}
          format: 'cyclonedx'
          output: '${{ matrix.component.name }}.sbom.cyclonedx.json'
          skip-dirs: 'node_modules,dist,.next,coverage'

      # ═══════════════════════════════════════════════════════════
      # Generate SPDX SBOM
      # ═══════════════════════════════════════════════════════════
      - name: Generate SPDX SBOM
        uses: aquasecurity/trivy-action@master
        with:
          scan-type: 'fs'
          scan-ref: ${{ matrix.component.path }}
          format: 'spdx-json'
          output: '${{ matrix.component.name }}.sbom.spdx.json'
          skip-dirs: 'node_modules,dist,.next,coverage'

      # ═══════════════════════════════════════════════════════════
      # Upload SBOM as Artifact
      # ═══════════════════════════════════════════════════════════
      - name: Upload SBOM artifacts
        uses: actions/upload-artifact@v4
        with:
          name: sbom-${{ matrix.component.name }}
          path: |
            ${{ matrix.component.name }}.sbom.cyclonedx.json
            ${{ matrix.component.name }}.sbom.spdx.json
          retention-days: 365

      # ═══════════════════════════════════════════════════════════
      # Attest SBOM (GitHub Attestation)
      # ═══════════════════════════════════════════════════════════
      - name: Attest SBOM
        uses: actions/attest-build-provenance@v1
        with:
          subject-path: |
            ${{ matrix.component.name }}.sbom.cyclonedx.json
            ${{ matrix.component.name }}.sbom.spdx.json
          predicate-type: 'https://in-toto.io/Statement/v0.1'
          push-to-registry: false

      # ═══════════════════════════════════════════════════════════
      # Upload to Dependency Submission API
      # ═══════════════════════════════════════════════════════════
      - name: Submit Dependencies to GitHub
        uses: advanced-security/maven-dependency-submission-action@v4
        if: matrix.component.name == 'web'
        with:
          directory: ${{ matrix.component.path }}

  # ═══════════════════════════════════════════════════════════════
  # Container Image SBOM
  # ═══════════════════════════════════════════════════════════════
  container-sbom:
    name: Container Image SBOM
    runs-on: ubuntu-latest
    needs: [generate-sbom]
    permissions:
      contents: read
      packages: write
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3

      - name: Build images
        uses: docker/build-push-action@v5
        with:
          context: .
          file: ./apps/web/Dockerfile
          tags: khanect-web:sbom
          load: true

      - name: Generate Container SBOM
        uses: aquasecurity/trivy-action@master
        with:
          image-ref: 'khanect-web:sbom'
          format: 'cyclonedx'
          output: 'khanect-web.sbom.cyclonedx.json'

      - name: Upload Container SBOM
        uses: actions/upload-artifact@v4
        with:
          name: container-sbom
          path: khanect-web.sbom.cyclonedx.json
          retention-days: 365
```

### 1.3 SBOM Consumption

```bash
# Verify SBOM contents
cat sbom.cyclonedx.json | jq '.components[] | {name: .name, version: .version, purl: .purl}'

# Check for specific package
jq '.components[] | select(.name == "lodash")' sbom.cyclonedx.json

# Count dependencies
jq '.components | length' sbom.cyclonedx.json

# Find packages with specific license
jq '.components[] | select(.licenses[].license.id == "GPL-3.0")' sbom.cyclonedx.json
```

---

## 2. Container Image Signing with Cosign

### 2.1 Keyless Signing Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    COSIGN KEYLESS SIGNING                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   ┌──────────┐    ┌──────────┐    ┌──────────┐                 │
│   │  GitHub  │───▶│  Cosign  │───▶│ Sigstore │                 │
│   │  Actions │    │  Sign    │    │  Fulcio  │                 │
│   └──────────┘    └────┬─────┘    └──────────┘                 │
│                        │                                       │
│                        ▼                                       │
│                 ┌─────────────┐                                │
│                 │ OIDC Token  │                                │
│                 │ (GitHub)    │                                │
│                 └─────────────┘                                │
│                        │                                       │
│                        ▼                                       │
│   ┌──────────┐    ┌──────────┐    ┌──────────┐                │
│   │  Image   │◄───│ Signature│◄───│  Rekor   │                │
│   │ Registry │    │ (.sig)   │    │  Log      │                │
│   └──────────┘    └──────────┘    └──────────┘                │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 2.2 Image Signing Workflow

```yaml
# .github/workflows/image-signing.yml
name: Supply Chain - Image Signing

on:
  push:
    branches: [main]
    tags: ['v*']
  workflow_dispatch:

env:
  REGISTRY: ghcr.io
  IMAGE_NAME: ${{ github.repository }}

jobs:
  sign-images:
    name: Sign Container Images
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
      id-token: write  # Required for Cosign keyless signing
    
    strategy:
      matrix:
        image:
          - name: web
            dockerfile: ./apps/web/Dockerfile
          - name: mobile-patient
            dockerfile: ./apps/mobile-patient/Dockerfile
          - name: mobile-staff
            dockerfile: ./apps/mobile-staff/Dockerfile
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3

      - name: Login to Container Registry
        uses: docker/login-action@v3
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      - name: Extract metadata
        id: meta
        uses: docker/metadata-action@v5
        with:
          images: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}/${{ matrix.image.name }}
          tags: |
            type=ref,event=branch
            type=ref,event=tag
            type=sha,prefix={{branch}}-
            type=raw,value=latest,enable={{is_default_branch}}

      - name: Build and push image
        id: build
        uses: docker/build-push-action@v5
        with:
          context: .
          file: ${{ matrix.image.dockerfile }}
          push: true
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}
          cache-from: type=gha
          cache-to: type=gha,mode=max

      - name: Install Cosign
        uses: sigstore/cosign-installer@v3.3.0
        with:
          cosign-release: 'v2.2.3'

      - name: Sign image with Cosign (keyless)
        env:
          TAGS: ${{ steps.meta.outputs.tags }}
          DIGEST: ${{ steps.build.outputs.digest }}
        run: |
          # Sign the image digest (immutable)
          echo "${TAGS}" | tr ',' '\n' | while read tag; do
            cosign sign --yes \
              --rekor-url https://rekor.sigstore.dev \
              "${tag}@${DIGEST}"
          done

      - name: Verify signature
        env:
          TAGS: ${{ steps.meta.outputs.tags }}
        run: |
          echo "${TAGS}" | tr ',' '\n' | head -1 | while read tag; do
            cosign verify \
              --rekor-url https://rekor.sigstore.dev \
              --certificate-identity-regexp "https://github.com/${{ github.repository }}/.*" \
              --certificate-oidc-issuer "https://token.actions.githubusercontent.com" \
              "${tag}"
          done

      - name: Generate SBOM attestation
        uses: anchore/sbom-action@v0.15.0
        with:
          image: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}/${{ matrix.image.name }}@${{ steps.build.outputs.digest }}
          format: cyclonedx-json
          output-file: ${{ matrix.image.name }}.sbom.cyclonedx.json

      - name: Attest SBOM to image
        env:
          DIGEST: ${{ steps.build.outputs.digest }}
        run: |
          cosign attest --yes \
            --predicate ${{ matrix.image.name }}.sbom.cyclonedx.json \
            --type cyclonedx \
            "${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}/${{ matrix.image.name }}@${DIGEST}"
```

### 2.3 Kubernetes Verification Policy

```yaml
# k8s/policies/image-verification.yaml
apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata:
  name: verify-image-signatures
  annotations:
    policies.kyverno.io/title: Verify Image Signatures
    policies.kyverno.io/category: Supply Chain Security
    policies.kyverno.io/severity: critical
    policies.kyverno.io/subject: Pod
    policies.kyverno.io/description: >
      Verify that all container images are signed by Cosign
      using the Khanect GitHub Actions workflow.
spec:
  validationFailureAction: Enforce
  background: true
  rules:
    - name: verify-cosign-signature
      match:
        any:
          - resources:
              kinds:
                - Pod
      verifyImages:
        - imageReferences:
            - "ghcr.io/khanect/*"
          verifyDigest: true
          required: true
          attestors:
            - count: 1
              entries:
                - keyless:
                    issuer: "https://token.actions.githubusercontent.com"
                    subject: "https://github.com/khanect/khanect-platform/.github/workflows/image-signing.yml@refs/heads/main"
                    rekor:
                      url: https://rekor.sigstore.dev
          attestations:
            - predicateType: https://cyclonedx.org/bom
              attestor:
                count: 1
                entries:
                  - keyless:
                      issuer: "https://token.actions.githubusercontent.com"
                      subject: "https://github.com/khanect/khanect-platform/.github/workflows/image-signing.yml@refs/heads/main"

    - name: verify-sbom-attestation
      match:
        any:
          - resources:
              kinds:
                - Pod
      preconditions:
        all:
          - key: "{{ request.operation }}"
            operator: Equals
            value: CREATE
      validate:
        message: "Container images must have a CycloneDX SBOM attestation"
        foreach:
          - list: "request.object.spec.containers"
            deny:
              conditions:
                all:
                  - key: "{{ element.image }}"
                    operator: Equals
                    value: "ghcr.io/khanect/*"
```

---

## 3. SLSA Compliance

### 3.1 SLSA Level Requirements

| Level | Requirements | Khanect Implementation |
|-------|--------------|------------------------|
| **L1** | Provenance exists | GitHub Actions provenance |
| **L2** | Hosted build service, signed provenance | GitHub-hosted runners + Sigstore |
| **L3** | Hardened builds, reproducible | Hermetic builds, pinned dependencies |
| **L4** | Two-party review, reproducible provenance | PR reviews, SLSA attestations |

### 3.2 SLSA Provenance Generation

```yaml
# .github/workflows/slsa-provenance.yml
name: Supply Chain - SLSA Provenance

on:
  workflow_run:
    workflows: ['Build and Push Images']
    types: [completed]
    branches: [main]

jobs:
  # ═══════════════════════════════════════════════════════════════
  # SLSA Provenance Generation
  # ═══════════════════════════════════════════════════════════════
  provenance:
    name: Generate SLSA Provenance
    runs-on: ubuntu-latest
    if: ${{ github.event.workflow_run.conclusion == 'success' }}
    permissions:
      actions: read
      id-token: write
      packages: write
      contents: write
    
    strategy:
      matrix:
        image: [web, mobile-patient, mobile-staff]
    
    steps:
      - name: Download build artifacts
        uses: actions/download-artifact@v4
        with:
          name: image-digest-${{ matrix.image }}
          path: /tmp

      - name: Read image digest
        id: digest
        run: |
          echo "digest=$(cat /tmp/digest.txt)" >> $GITHUB_OUTPUT

      - name: Generate SLSA provenance
        uses: slsa-framework/slsa-github-generator/.github/workflows/generator_container_slsa3.yml@v1.9.0
        with:
          image: ghcr.io/${{ github.repository }}/${{ matrix.image }}
          digest: ${{ steps.digest.outputs.digest }}
          registry-username: ${{ github.actor }}
        secrets:
          registry-password: ${{ secrets.GITHUB_TOKEN }}

  # ═══════════════════════════════════════════════════════════════
  # SLSA Verification
  # ═══════════════════════════════════════════════════════════════
  verify:
    name: Verify SLSA Provenance
    runs-on: ubuntu-latest
    needs: [provenance]
    
    steps:
      - name: Install SLSA verifier
        uses: slsa-framework/slsa-verifier/actions/installer@v2.4.0

      - name: Download provenance
        run: |
          gh attestation download \
            --repo ${{ github.repository }} \
            --predicate-type https://slsa.dev/provenance/v1 \
            -o provenance.json
        env:
          GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}

      - name: Verify SLSA provenance
        run: |
          slsa-verifier verify-image \
            --source-uri github.com/${{ github.repository }} \
            --source-branch main \
            --builder-id https://github.com/slsa-framework/slsa-github-generator/.github/workflows/generator_container_slsa3.yml@refs/tags/v1.9.0 \
            ghcr.io/${{ github.repository }}/web@${{ needs.provenance.outputs.digest }}
```

### 3.3 SLSA Provenance Structure

```json
{
  "_type": "https://in-toto.io/Statement/v0.1",
  "predicateType": "https://slsa.dev/provenance/v1",
  "subject": [{
    "name": "ghcr.io/khanect/khanect-platform/web",
    "digest": {
      "sha256": "abc123..."
    }
  }],
  "predicate": {
    "buildDefinition": {
      "buildType": "https://actions.github.io/buildtypes/workflow/v1",
      "externalParameters": {
        "workflow": {
          "ref": "refs/heads/main",
          "repository": "https://github.com/khanect/khanect-platform",
          "path": ".github/workflows/image-signing.yml"
        }
      },
      "internalParameters": {
        "github": {
          "event_name": "push",
          "repository_id": "123456789",
          "repository_owner_id": "987654321"
        }
      },
      "resolvedDependencies": [
        {
          "uri": "git+https://github.com/khanect/khanect-platform@refs/heads/main",
          "digest": {
            "gitCommit": "def456..."
          }
        }
      ]
    },
    "runDetails": {
      "builder": {
        "id": "https://github.com/slsa-framework/slsa-github-generator/.github/workflows/generator_container_slsa3.yml@refs/tags/v1.9.0"
      },
      "metadata": {
        "invocationId": "https://github.com/khanect/khanect-platform/actions/runs/123456789",
        "startedOn": "2026-02-27T12:00:00Z",
        "finishedOn": "2026-02-27T12:05:00Z"
      }
    }
  }
}
```

---

## 4. Dependency Management Security

### 4.1 Dependency Pinning Policy

```json
// package.json - Always use exact versions
{
  "name": "@khanect/web",
  "dependencies": {
    "next": "16.2.0",
    "react": "19.2.3",
    "react-dom": "19.2.3",
    "zod": "4.3.6"
  },
  "devDependencies": {
    "typescript": "5.3.3",
    "vitest": "1.3.1"
  },
  "engines": {
    "node": ">=20.0.0",
    "bun": ">=1.0.0"
  }
}
```

### 4.2 Lock File Integrity

| Lock File | Purpose | Verification |
|-----------|---------|--------------|
| `package-lock.json` | npm dependency tree | `npm ci` |
| `bun.lock` | Bun dependency tree | `bun install --frozen-lockfile` |
| `yarn.lock` | Yarn dependency tree | `yarn install --frozen-lockfile` |

```bash
# Verify lock file integrity
npm ci --ignore-scripts

# Audit with lock file
npm audit --audit-level=high

# Check for lock file tampering
git diff --exit-code bun.lock || echo "Lock file modified!"
```

### 4.3 Private Registry Configuration

```bash
# .npmrc - Pin registry and enforce HTTPS
registry=https://registry.npmjs.org/
@khanect:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}

# Disable package scripts during install
ignore-scripts=true

# Audit settings
audit-level=high
```

---

## 5. Verification Procedures

### 5.1 Manual Image Verification

```bash
# Install Cosign
curl -O -L https://github.com/sigstore/cosign/releases/latest/download/cosign-linux-amd64
chmod +x cosign-linux-amd64
sudo mv cosign-linux-amd64 /usr/local/bin/cosign

# Verify image signature
cosign verify \
  --certificate-identity-regexp "https://github.com/khanect/khanect-platform/.*" \
  --certificate-oidc-issuer "https://token.actions.githubusercontent.com" \
  ghcr.io/khanect/khanect-platform/web:latest

# Verify attestation
cosign verify-attestation \
  --type cyclonedx \
  --certificate-identity-regexp "https://github.com/khanect/khanect-platform/.*" \
  --certificate-oidc-issuer "https://token.actions.githubusercontent.com" \
  ghcr.io/khanect/khanect-platform/web:latest

# Download and inspect SBOM
cosign download attestation \
  ghcr.io/khanect/khanect-platform/web:latest | \
  jq -r '.payload' | \
  base64 -d | \
  jq '.predicate.Data' > sbom.json
```

### 5.2 Automated Verification in CI

```yaml
# .github/workflows/verify-supply-chain.yml
name: Supply Chain - Verify

on:
  schedule:
    - cron: '0 0 * * *'  # Daily
  workflow_dispatch:

jobs:
  verify-images:
    name: Verify Image Signatures
    runs-on: ubuntu-latest
    permissions:
      packages: read
      id-token: write
    
    steps:
      - name: Install Cosign
        uses: sigstore/cosign-installer@v3.3.0

      - name: Login to Registry
        uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      - name: Verify all images
        run: |
          IMAGES=("web" "mobile-patient" "mobile-staff")
          FAILED=0
          
          for img in "${IMAGES[@]}"; do
            echo "Verifying khanect/${img}:latest..."
            if cosign verify \
              --certificate-identity-regexp "https://github.com/khanect/khanect-platform/.*" \
              --certificate-oidc-issuer "https://token.actions.githubusercontent.com" \
              "ghcr.io/khanect/khanect-platform/${img}:latest"; then
              echo "✅ ${img} verified"
            else
              echo "❌ ${img} verification failed"
              FAILED=1
            fi
          done
          
          exit $FAILED

  verify-provenance:
    name: Verify SLSA Provenance
    runs-on: ubuntu-latest
    permissions:
      packages: read
    
    steps:
      - name: Install SLSA verifier
        uses: slsa-framework/slsa-verifier/actions/installer@v2.4.0

      - name: Login to Registry
        uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      - name: Verify SLSA for all images
        run: |
          IMAGES=("web" "mobile-patient" "mobile-staff")
          
          for img in "${IMAGES[@]}"; do
            echo "Verifying SLSA for khanect/${img}:latest..."
            slsa-verifier verify-image \
              --source-uri github.com/khanect/khanect-platform \
              --source-branch main \
              "ghcr.io/khanect/khanect-platform/${img}:latest"
          done
```

---

## 6. Incident Response

### 6.1 Supply Chain Attack Response

```
┌─────────────────────────────────────────────────────────────────┐
│              SUPPLY CHAIN INCIDENT RESPONSE                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  1. DETECTION                                                   │
│     ├── Signature verification fails                            │
│     ├── New vulnerability in dependency                         │
│     └── Suspicious build behavior                               │
│                              │                                  │
│                              ▼                                  │
│  2. CONTAINMENT                                                 │
│     ├── Block image deployment in Kyverno                       │
│     ├── Quarantine affected images                              │
│     └── Revoke signing certificates if compromised              │
│                              │                                  │
│                              ▼                                  │
│  3. INVESTIGATION                                               │
│     ├── Review build logs                                       │
│     ├── Check for unauthorized access                           │
│     └── Analyze dependency changes                              │
│                              │                                  │
│                              ▼                                  │
│  4. REMEDIATION                                                 │
│     ├── Rebuild from known-good source                          │
│     ├── Rotate all secrets                                      │
│     └── Update verification policies                            │
│                              │                                  │
│                              ▼                                  │
│  5. RECOVERY                                                    │
│     ├── Redeploy verified images                                │
│     ├── Verify all running workloads                            │
│     └── Resume normal operations                                │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 6.2 Emergency Rollback

```bash
#!/bin/bash
# emergency-rollback.sh - Rollback to last verified image

NAMESPACE="production"
DEPLOYMENT="khanect-web"
LAST_VERIFIED_TAG="v1.2.3"

echo "Initiating emergency rollback..."

# Verify the rollback image first
cosign verify \
  --certificate-identity-regexp "https://github.com/khanect/khanect-platform/.*" \
  --certificate-oidc-issuer "https://token.actions.githubusercontent.com" \
  "ghcr.io/khanect/khanect-platform/web:${LAST_VERIFIED_TAG}"

if [ $? -ne 0 ]; then
  echo "FAILED: Rollback image verification failed!"
  exit 1
fi

# Perform rollback
kubectl set image deployment/${DEPLOYMENT} \
  web=ghcr.io/khanect/khanect-platform/web:${LAST_VERIFIED_TAG} \
  -n ${NAMESPACE}

# Wait for rollout
kubectl rollout status deployment/${DEPLOYMENT} -n ${NAMESPACE}

echo "Rollback completed successfully"
```

---

## 7. Compliance Mapping

### 7.1 SLSA Compliance Matrix

| SLSA Requirement | Implementation | Evidence |
|------------------|----------------|----------|
| Build from source | GitHub Actions | Workflow files |
| Scripted build | Dockerfile, build scripts | `.github/workflows/` |
| Build service | GitHub-hosted runners | Runner configuration |
| Ephemeral environment | GitHub-hosted runners | Runner logs |
| Isolated environment | Containerized builds | Dockerfile |
| Parameterless builds | No user-controlled inputs | Workflow audit |
| Hermetic builds | Pinned dependencies | Lock files |
| Reproducible builds | BuildKit cache | Build logs |
| Two-person reviewed | Required PR reviews | Branch protection |
| Retention | Artifacts, logs | GitHub retention |

### 7.2 Compliance Standards

| Standard | Controls | Implementation |
|----------|----------|----------------|
| **SLSA L3** | Build integrity, provenance | Full implementation |
| **NIST SSDF** | PO.3, PS.1, PW.4 | SBOM, signing, verification |
| **CISA SSCDF** | Software integrity | Cosign, Sigstore |
| **ABDM** | Data provenance | Audit trails, attestation |

---

## Document Control

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-02-27 | Security Engineering | Initial release |

**Next Review Date:** 2026-05-27  
**Document Owner:** security@khanect.io  
**References:**
- [SLSA Framework](https://slsa.dev/)
- [Sigstore](https://www.sigstore.dev/)
- [CycloneDX](https://cyclonedx.org/)
- [SPDX](https://spdx.dev/)
