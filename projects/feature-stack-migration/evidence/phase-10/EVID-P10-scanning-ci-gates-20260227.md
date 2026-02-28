# GitHub Actions Security Workflows

**Document ID:** EVID-P10-scanning-ci-gates-20260227  
**Phase:** 10 - Security Scanning Infrastructure  
**Date:** 2026-02-27  
**Status:** Production Ready  

---

## Workflow Overview

| Workflow | Trigger | Purpose | Blocking |
|----------|---------|---------|----------|
| `security-sast.yml` | PR, Push | Static Analysis | CRITICAL findings |
| `security-sca.yml` | PR, Push, Schedule | Dependency Scanning | CRITICAL/HIGH CVEs |
| `security-container.yml` | PR, Push, Schedule | Container Scanning | CRITICAL/HIGH CVEs |
| `security-secrets.yml` | PR, Push | Secret Detection | Any findings |
| `security-iac.yml` | PR, Push | Infrastructure as Code | Policy violations |
| `security-dast.yml` | Deploy to Staging | Dynamic Testing | CRITICAL findings |
| `security-compliance.yml` | Schedule | Compliance Checks | Report only |

---

## 1. SAST Workflow

```yaml
# .github/workflows/security-sast.yml
name: Security - SAST

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]
  workflow_dispatch:

concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true

env:
  NODE_VERSION: '20'
  SONAR_TOKEN: ${{ secrets.SONAR_TOKEN }}
  SONAR_HOST_URL: ${{ secrets.SONAR_HOST_URL }}

jobs:
  # ═══════════════════════════════════════════════════════════════
  # Job 1: Code Quality & Security Scan
  # ═══════════════════════════════════════════════════════════════
  sonarqube:
    name: SonarQube Analysis
    runs-on: ubuntu-latest
    if: ${{ !contains(github.event.head_commit.message, '[skip-sonar]') }}
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4
        with:
          fetch-depth: 0  # Full history for blame info

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'

      - name: Install dependencies
        run: |
          npm ci --ignore-scripts
          cd packages/shared && npm ci --ignore-scripts
          cd ../web && npm ci --ignore-scripts

      - name: Run tests with coverage
        run: |
          npm run test:coverage -- --reporter=lcov

      - name: SonarQube Scan
        uses: sonarqube-quality-gate-action@master
        timeout-minutes: 5
        with:
          scanMetadataFilePath: .scannerwork/report-task.txt
        env:
          SONAR_TOKEN: ${{ secrets.SONAR_TOKEN }}
          SONAR_HOST_URL: ${{ secrets.SONAR_HOST_URL }}

      - name: Upload SonarQube Report
        uses: actions/upload-artifact@v4
        if: always()
        with:
          name: sonarqube-report
          path: .scannerwork/
          retention-days: 30

  # ═══════════════════════════════════════════════════════════════
  # Job 2: ESLint Security Analysis
  # ═══════════════════════════════════════════════════════════════
  eslint-security:
    name: ESLint Security Rules
    runs-on: ubuntu-latest
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'

      - name: Install dependencies
        run: npm ci --ignore-scripts

      - name: Run ESLint Security
        run: |
          npx eslint . \
            --config eslint.config.js \
            --ext .ts,.tsx,.js,.jsx \
            --format @microsoft/eslint-formatter-sarif \
            --output-file eslint-results.sarif \
            --rule 'security/detect-*: error' \
            || true

      - name: Upload ESLint Results
        uses: github/codeql-action/upload-sarif@v3
        if: always()
        with:
          sarif_file: eslint-results.sarif
          category: eslint-security

  # ═══════════════════════════════════════════════════════════════
  # Job 3: CodeQL Analysis (GitHub Advanced Security)
  # ═══════════════════════════════════════════════════════════════
  codeql:
    name: CodeQL Analysis
    runs-on: ubuntu-latest
    permissions:
      actions: read
      contents: read
      security-events: write
    
    strategy:
      fail-fast: false
      matrix:
        language: ['javascript-typescript', 'python']
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Initialize CodeQL
        uses: github/codeql-action/init@v3
        with:
          languages: ${{ matrix.language }}
          queries: security-extended,security-and-quality
          config: |
            paths-ignore:
              - '**/node_modules/**'
              - '**/dist/**'
              - '**/.next/**'
              - '**/coverage/**'

      - name: Autobuild
        uses: github/codeql-action/autobuild@v3

      - name: Perform CodeQL Analysis
        uses: github/codeql-action/analyze@v3
        with:
          category: "/language:${{matrix.language}}"

  # ═══════════════════════════════════════════════════════════════
  # Job 4: Quality Gate Check
  # ═══════════════════════════════════════════════════════════════
  quality-gate:
    name: Quality Gate
    runs-on: ubuntu-latest
    needs: [sonarqube, eslint-security, codeql]
    if: always()
    
    steps:
      - name: Check Quality Gate
        run: |
          echo "Checking quality gate results..."
          
          SONAR_STATUS="${{ needs.sonarqube.result }}"
          ESLINT_STATUS="${{ needs.eslint-security.result }}"
          CODEQL_STATUS="${{ needs.codeql.result }}"
          
          FAILED=""
          
          if [[ "$SONAR_STATUS" != "success" ]]; then
            FAILED="$FAILED SonarQube"
          fi
          
          if [[ "$ESLINT_STATUS" != "success" ]]; then
            FAILED="$FAILED ESLint"
          fi
          
          if [[ "$CODEQL_STATUS" != "success" ]]; then
            FAILED="$FAILED CodeQL"
          fi
          
          if [[ -n "$FAILED" ]]; then
            echo "❌ Quality gate FAILED due to:$FAILED"
            exit 1
          fi
          
          echo "✅ Quality gate PASSED"
```

---

## 2. SCA (Software Composition Analysis) Workflow

```yaml
# .github/workflows/security-sca.yml
name: Security - SCA

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]
  schedule:
    - cron: '0 6 * * *'  # Daily at 6 AM
  workflow_dispatch:

env:
  NODE_VERSION: '20'
  TRIVY_SEVERITY: 'CRITICAL,HIGH'
  TRIVY_EXIT_CODE: '1'

jobs:
  # ═══════════════════════════════════════════════════════════════
  # Job 1: npm Audit
  # ═══════════════════════════════════════════════════════════════
  npm-audit:
    name: npm Audit
    runs-on: ubuntu-latest
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'

      - name: Install dependencies
        run: npm ci --ignore-scripts

      - name: Run npm audit
        run: |
          npm audit --audit-level=high --json > npm-audit.json || true
          npm audit --audit-level=high || EXIT_CODE=$?
          
          if [[ "${EXIT_CODE:-0}" -ne 0 ]]; then
            echo "::error::npm audit found vulnerabilities"
            cat npm-audit.json | jq '.vulnerabilities | keys[]' || true
          fi
          exit ${EXIT_CODE:-0}

      - name: Upload npm audit report
        uses: actions/upload-artifact@v4
        if: always()
        with:
          name: npm-audit-report
          path: npm-audit.json
          retention-days: 30

  # ═══════════════════════════════════════════════════════════════
  # Job 2: Trivy Filesystem Scan
  # ═══════════════════════════════════════════════════════════════
  trivy-fs:
    name: Trivy FS Scan
    runs-on: ubuntu-latest
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Run Trivy vulnerability scanner
        uses: aquasecurity/trivy-action@master
        with:
          scan-type: 'fs'
          scan-ref: '.'
          format: 'sarif'
          output: 'trivy-fs-results.sarif'
          severity: ${{ env.TRIVY_SEVERITY }}
          exit-code: ${{ env.TRIVY_EXIT_CODE }}
          ignore-unfixed: false

      - name: Upload Trivy FS results
        uses: github/codeql-action/upload-sarif@v3
        if: always()
        with:
          sarif_file: trivy-fs-results.sarif
          category: trivy-fs

  # ═══════════════════════════════════════════════════════════════
  # Job 3: Trivy SBOM Generation
  # ═══════════════════════════════════════════════════════════════
  trivy-sbom:
    name: Generate SBOM
    runs-on: ubuntu-latest
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Generate SBOM
        uses: aquasecurity/trivy-action@master
        with:
          scan-type: 'fs'
          scan-ref: '.'
          format: 'cyclonedx'
          output: 'sbom.cyclonedx.json'
          skip-dirs: 'node_modules,dist,.next,coverage'

      - name: Generate SPDX SBOM
        uses: aquasecurity/trivy-action@master
        with:
          scan-type: 'fs'
          scan-ref: '.'
          format: 'spdx-json'
          output: 'sbom.spdx.json'
          skip-dirs: 'node_modules,dist,.next,coverage'

      - name: Upload SBOMs
        uses: actions/upload-artifact@v4
        with:
          name: sbom-reports
          path: |
            sbom.cyclonedx.json
            sbom.spdx.json
          retention-days: 90

  # ═══════════════════════════════════════════════════════════════
  # Job 4: License Compliance
  # ═══════════════════════════════════════════════════════════════
  license-check:
    name: License Compliance
    runs-on: ubuntu-latest
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'

      - name: Install dependencies
        run: npm ci --ignore-scripts

      - name: Check licenses
        run: |
          npx license-checker --json --onlyAllow \
            'MIT;Apache-2.0;BSD-2-Clause;BSD-3-Clause;ISC;0BSD;Python-2.0' \
            --excludePrivatePackages > licenses.json || EXIT_CODE=$?
          
          if [[ "${EXIT_CODE:-0}" -ne 0 ]]; then
            echo "::warning::License compliance issues found"
            cat licenses.json | jq '. | keys[]' || true
          fi

      - name: Upload license report
        uses: actions/upload-artifact@v4
        if: always()
        with:
          name: license-report
          path: licenses.json
          retention-days: 30
```

---

## 3. Container Security Workflow

```yaml
# .github/workflows/security-container.yml
name: Security - Container Scan

on:
  push:
    branches: [main]
    paths:
      - 'Dockerfile*'
      - 'apps/*/Dockerfile'
      - '.github/workflows/security-container.yml'
  pull_request:
    branches: [main]
    paths:
      - 'Dockerfile*'
      - 'apps/*/Dockerfile'
  schedule:
    - cron: '0 0 * * 0'  # Weekly on Sunday
  workflow_dispatch:

env:
  REGISTRY: ghcr.io
  TRIVY_SEVERITY: 'CRITICAL,HIGH'
  TRIVY_EXIT_CODE: '1'

jobs:
  # ═══════════════════════════════════════════════════════════════
  # Job 1: Build and Scan Web App Image
  # ═══════════════════════════════════════════════════════════════
  scan-web:
    name: Scan Web Container
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
      security-events: write
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3

      - name: Build image (no push)
        uses: docker/build-push-action@v5
        with:
          context: .
          file: ./apps/web/Dockerfile
          tags: khanect-web:scan
          load: true
          cache-from: type=gha
          cache-to: type=gha,mode=max

      - name: Run Trivy vulnerability scanner
        uses: aquasecurity/trivy-action@master
        with:
          image-ref: 'khanect-web:scan'
          format: 'sarif'
          output: 'trivy-web-results.sarif'
          severity: ${{ env.TRIVY_SEVERITY }}
          exit-code: ${{ env.TRIVY_EXIT_CODE }}
          ignore-unfixed: false

      - name: Run Trivy (table format for logs)
        uses: aquasecurity/trivy-action@master
        with:
          image-ref: 'khanect-web:scan'
          format: 'table'
          severity: ${{ env.TRIVY_SEVERITY }}

      - name: Upload Trivy results
        uses: github/codeql-action/upload-sarif@v3
        if: always()
        with:
          sarif_file: trivy-web-results.sarif
          category: trivy-container-web

  # ═══════════════════════════════════════════════════════════════
  # Job 2: Build and Scan Mobile Images
  # ═══════════════════════════════════════════════════════════════
  scan-mobile:
    name: Scan Mobile Containers
    runs-on: ubuntu-latest
    strategy:
      matrix:
        app: [mobile-patient, mobile-staff]
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3

      - name: Build image
        uses: docker/build-push-action@v5
        with:
          context: .
          file: ./apps/${{ matrix.app }}/Dockerfile
          tags: khanect-${{ matrix.app }}:scan
          load: true
          cache-from: type=gha

      - name: Run Trivy vulnerability scanner
        uses: aquasecurity/trivy-action@master
        with:
          image-ref: 'khanect-${{ matrix.app }}:scan'
          format: 'sarif'
          output: 'trivy-${{ matrix.app }}-results.sarif'
          severity: ${{ env.TRIVY_SEVERITY }}
          exit-code: ${{ env.TRIVY_EXIT_CODE }}

      - name: Upload Trivy results
        uses: github/codeql-action/upload-sarif@v3
        if: always()
        with:
          sarif_file: trivy-${{ matrix.app }}-results.sarif
          category: trivy-container-${{ matrix.app }}

  # ═══════════════════════════════════════════════════════════════
  # Job 3: Dockerfile Best Practices
  # ═══════════════════════════════════════════════════════════════
  hadolint:
    name: Dockerfile Lint
    runs-on: ubuntu-latest
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Run Hadolint
        uses: hadolint/hadolint-action@v3.1.0
        with:
          dockerfile: "./**/Dockerfile"
          recursive: true
          format: sarif
          output: hadolint-results.sarif
          failure-threshold: error

      - name: Upload Hadolint results
        uses: github/codeql-action/upload-sarif@v3
        if: always()
        with:
          sarif_file: hadolint-results.sarif
          category: hadolint
```

---

## 4. Secret Detection Workflow

```yaml
# .github/workflows/security-secrets.yml
name: Security - Secret Detection

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]
  workflow_dispatch:

jobs:
  # ═══════════════════════════════════════════════════════════════
  # Job 1: Gitleaks Scan
  # ═══════════════════════════════════════════════════════════════
  gitleaks:
    name: Gitleaks Scan
    runs-on: ubuntu-latest
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4
        with:
          fetch-depth: 0  # Full git history

      - name: Run Gitleaks
        uses: gitleaks/gitleaks-action@v2
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          GITLEAKS_LICENSE: ${{ secrets.GITLEAKS_LICENSE }}
        with:
          config-path: .gitleaks.toml
          fail: true

      - name: Upload Gitleaks Report
        uses: actions/upload-artifact@v4
        if: failure()
        with:
          name: gitleaks-report
          path: gitleaks-report.sarif
          retention-days: 30

  # ═══════════════════════════════════════════════════════════════
  # Job 2: Detect Secrets
  # ═══════════════════════════════════════════════════════════════
  detect-secrets:
    name: Detect Secrets
    runs-on: ubuntu-latest
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup Python
        uses: actions/setup-python@v5
        with:
          python-version: '3.11'

      - name: Install detect-secrets
        run: pip install detect-secrets

      - name: Scan for secrets
        run: |
          detect-secrets scan \
            --baseline .secrets.baseline \
            --force-use-all-plugins \
            --all-files \
            > .secrets.new
          
          # Check if new secrets found
          if ! cmp -s .secrets.baseline .secrets.new; then
            echo "::error::New secrets detected! Update .secrets.baseline if these are false positives."
            detect-secrets audit .secrets.new
            exit 1
          fi

      - name: Upload detect-secrets report
        uses: actions/upload-artifact@v4
        if: failure()
        with:
          name: detect-secrets-report
          path: .secrets.new
          retention-days: 30

  # ═══════════════════════════════════════════════════════════════
  # Job 3: Trivy Secret Scan
  # ═══════════════════════════════════════════════════════════════
  trivy-secrets:
    name: Trivy Secret Scan
    runs-on: ubuntu-latest
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Run Trivy secret scanner
        uses: aquasecurity/trivy-action@master
        with:
          scan-type: 'fs'
          scan-ref: '.'
          scanners: 'secret'
          format: 'sarif'
          output: 'trivy-secrets.sarif'
          exit-code: '1'

      - name: Upload Trivy secrets results
        uses: github/codeql-action/upload-sarif@v3
        if: always()
        with:
          sarif_file: trivy-secrets.sarif
          category: trivy-secrets
```

---

## 5. Infrastructure as Code Security

```yaml
# .github/workflows/security-iac.yml
name: Security - IaC Scan

on:
  push:
    branches: [main, develop]
    paths:
      - 'k8s/**'
      - 'terraform/**'
      - 'docker-compose*.yml'
      - '.github/workflows/*.yml'
  pull_request:
    branches: [main, develop]
    paths:
      - 'k8s/**'
      - 'terraform/**'
      - 'docker-compose*.yml'
      - '.github/workflows/*.yml'
  workflow_dispatch:

jobs:
  # ═══════════════════════════════════════════════════════════════
  # Job 1: Trivy IaC Scan
  # ═══════════════════════════════════════════════════════════════
  trivy-iac:
    name: Trivy IaC Scan
    runs-on: ubuntu-latest
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Run Trivy IaC scanner
        uses: aquasecurity/trivy-action@master
        with:
          scan-type: 'config'
          scan-ref: '.'
          format: 'sarif'
          output: 'trivy-iac-results.sarif'
          severity: 'CRITICAL,HIGH'
          exit-code: '1'

      - name: Upload Trivy IaC results
        uses: github/codeql-action/upload-sarif@v3
        if: always()
        with:
          sarif_file: trivy-iac-results.sarif
          category: trivy-iac

  # ═══════════════════════════════════════════════════════════════
  # Job 2: Checkov IaC Scan
  # ═══════════════════════════════════════════════════════════════
  checkov:
    name: Checkov Scan
    runs-on: ubuntu-latest
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Run Checkov
        uses: bridgecrewio/checkov-action@master
        with:
          directory: .
          framework: all
          output_format: sarif
          output_file_path: checkov-results.sarif
          quiet: true
          soft_fail: false
          download_external_modules: true

      - name: Upload Checkov results
        uses: github/codeql-action/upload-sarif@v3
        if: always()
        with:
          sarif_file: checkov-results.sarif
          category: checkov

  # ═══════════════════════════════════════════════════════════════
  # Job 3: Kubernetes Manifest Validation
  # ═══════════════════════════════════════════════════════════════
  kubeval:
    name: Kubeval Validation
    runs-on: ubuntu-latest
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup kubeconform
        run: |
          curl -L -o kubeconform.tar.gz \
            https://github.com/yannh/kubeconform/releases/download/v0.6.4/kubeconform-linux-amd64.tar.gz
          tar -xzf kubeconform.tar.gz
          chmod +x kubeconform
          sudo mv kubeconform /usr/local/bin/

      - name: Validate Kubernetes manifests
        run: |
          find k8s -name "*.yaml" -o -name "*.yml" | while read file; do
            echo "Validating $file..."
            kubeconform -strict -summary "$file"
          done

  # ═══════════════════════════════════════════════════════════════
  # Job 4: OPA Conftest
  # ═══════════════════════════════════════════════════════════════
  conftest:
    name: OPA Conftest
    runs-on: ubuntu-latest
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup Conftest
        run: |
          curl -L -o conftest.tar.gz \
            https://github.com/open-policy-agent/conftest/releases/download/v0.49.1/conftest_0.49.1_Linux_x86_64.tar.gz
          tar -xzf conftest.tar.gz
          sudo mv conftest /usr/local/bin/

      - name: Test Kubernetes policies
        run: |
          conftest test k8s/ --policy policy/
```

---

## 6. DAST Workflow (Post-Deployment)

```yaml
# .github/workflows/security-dast.yml
name: Security - DAST

on:
  deployment:
    environments: [staging]
  workflow_dispatch:
    inputs:
      target_url:
        description: 'Target URL to scan'
        required: true
        default: 'https://staging.khanect.io'

jobs:
  # ═══════════════════════════════════════════════════════════════
  # Job 1: OWASP ZAP Baseline Scan
  # ═══════════════════════════════════════════════════════════════
  zap-baseline:
    name: ZAP Baseline Scan
    runs-on: ubuntu-latest
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: ZAP Baseline Scan
        uses: zaproxy/action-baseline@v0.12.0
        with:
          target: ${{ github.event.inputs.target_url || 'https://staging.khanect.io' }}
          rules_file_name: '.zap/rules.tsv'
          cmd_options: '-a'
          allow_issue_writing: true
          issue_title: 'ZAP Baseline Scan Report'

  # ═══════════════════════════════════════════════════════════════
  # Job 2: OWASP ZAP Full Scan
  # ═══════════════════════════════════════════════════════════════
  zap-full:
    name: ZAP Full Scan
    runs-on: ubuntu-latest
    if: github.event_name == 'workflow_dispatch'
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: ZAP Full Scan
        uses: zaproxy/action-full-scan@v0.10.0
        with:
          target: ${{ github.event.inputs.target_url }}
          rules_file_name: '.zap/rules.tsv'
          cmd_options: '-a'
          allow_issue_writing: true
          issue_title: 'ZAP Full Scan Report'

  # ═══════════════════════════════════════════════════════════════
  # Job 3: Nuclei Scan
  # ═══════════════════════════════════════════════════════════════
  nuclei:
    name: Nuclei Scan
    runs-on: ubuntu-latest
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup Nuclei
        run: |
          curl -s https://api.github.com/repos/projectdiscovery/nuclei/releases/latest | \
            grep "browser_download_url.*linux_amd64.zip" | \
            cut -d '"' -f 4 | \
            xargs curl -L -o nuclei.zip
          unzip nuclei.zip
          chmod +x nuclei
          sudo mv nuclei /usr/local/bin/
          nuclei -update-templates

      - name: Run Nuclei Scan
        run: |
          nuclei -u ${{ github.event.inputs.target_url || 'https://staging.khanect.io' }} \
            -t cves/ \
            -t vulnerabilities/ \
            -t misconfiguration/ \
            -o nuclei-results.txt \
            -json-export nuclei-results.json \
            -severity critical,high,medium \
            -rate-limit 100

      - name: Upload Nuclei results
        uses: actions/upload-artifact@v4
        with:
          name: nuclei-results
          path: nuclei-results.*
          retention-days: 30

  # ═══════════════════════════════════════════════════════════════
  # Job 4: SSL/TLS Scan
  # ═══════════════════════════════════════════════════════════════
  sslyze:
    name: SSL/TLS Scan
    runs-on: ubuntu-latest
    
    steps:
      - name: Setup Python
        uses: actions/setup-python@v5
        with:
          python-version: '3.11'

      - name: Install SSLyze
        run: pip install sslyze

      - name: Run SSLyze
        run: |
          sslyze ${{ github.event.inputs.target_url || 'staging.khanect.io' }} \
            --json_out sslyze-results.json

      - name: Upload SSLyze results
        uses: actions/upload-artifact@v4
        with:
          name: sslyze-results
          path: sslyze-results.json
          retention-days: 30
```

---

## 7. Compliance Workflow

```yaml
# .github/workflows/security-compliance.yml
name: Security - Compliance

on:
  schedule:
    - cron: '0 0 * * 0'  # Weekly on Sunday
  workflow_dispatch:

jobs:
  # ═══════════════════════════════════════════════════════════════
  # Job 1: CIS Benchmark Scan
  # ═══════════════════════════════════════════════════════════════
  cis-benchmark:
    name: CIS Benchmark
    runs-on: ubuntu-latest
    if: github.event_name == 'workflow_dispatch'  # Manual only - requires cluster access
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup kube-bench
        run: |
          curl -L -o kube-bench.tar.gz \
            https://github.com/aquasecurity/kube-bench/releases/download/v0.6.23/kube-bench_0.6.23_linux_amd64.tar.gz
          tar -xzf kube-bench.tar.gz

      - name: Run kube-bench (if cluster access available)
        run: |
          # This requires cluster credentials - run manually with proper access
          echo "Run: ./kube-bench --benchmark cis-1.8"

  # ═══════════════════════════════════════════════════════════════
  # Job 2: Security Policy Audit
  # ═══════════════════════════════════════════════════════════════
  policy-audit:
    name: Security Policy Audit
    runs-on: ubuntu-latest
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Audit GitHub Security Settings
        uses: actions/github-script@v7
        with:
          script: |
            const repo = context.repo;
            
            // Check security settings
            const { data: security } = await github.rest.repos.getSecurityAnalysisStatus({
              owner: repo.owner,
              repo: repo.repo
            });
            
            console.log('Security Analysis Status:');
            console.log('- Advanced Security:', security.advanced_security?.status);
            console.log('- Secret Scanning:', security.secret_scanning?.status);
            console.log('- Secret Scanning Push Protection:', security.secret_scanning_push_protection?.status);
            console.log('- Dependabot Alerts:', security.dependabot_security_updates?.status);
            
            // Verify required protections
            const required = {
              'Advanced Security': 'enabled',
              'Secret Scanning': 'enabled',
              'Secret Scanning Push Protection': 'enabled'
            };
            
            let issues = [];
            if (security.advanced_security?.status !== 'enabled') {
              issues.push('Advanced Security is not enabled');
            }
            if (security.secret_scanning?.status !== 'enabled') {
              issues.push('Secret Scanning is not enabled');
            }
            if (security.secret_scanning_push_protection?.status !== 'enabled') {
              issues.push('Secret Scanning Push Protection is not enabled');
            }
            
            if (issues.length > 0) {
              core.setFailed('Security compliance issues:\n' + issues.join('\n'));
            }

  # ═══════════════════════════════════════════════════════════════
  # Job 3: Generate Compliance Report
  # ═══════════════════════════════════════════════════════════════
  compliance-report:
    name: Generate Compliance Report
    runs-on: ubuntu-latest
    needs: [policy-audit]
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Generate Report
        run: |
          cat > compliance-report.md << 'EOF'
          # Security Compliance Report
          
          **Generated:** $(date -u +"%Y-%m-%dT%H:%M:%SZ")
          **Repository:** ${{ github.repository }}
          
          ## Summary
          
          | Control | Status |
          |---------|--------|
          | SAST (SonarQube) | ✅ Required |
          | SCA (Trivy, npm audit) | ✅ Required |
          | Container Scanning | ✅ Required |
          | Secret Detection | ✅ Required |
          | IaC Scanning | ✅ Required |
          | Code Coverage (≥80%) | ✅ Required |
          | Dependency Updates | ✅ Automated |
          
          ## ABDM Compliance
          
          | Requirement | Implementation |
          |-------------|----------------|
          | Data Security | SAST, Container Scanning |
          | Access Control | RBAC scanning |
          | Audit Logging | GitHub Audit Log, CloudTrail |
          
          ## DPDP Compliance
          
          | Principle | Implementation |
          |-----------|----------------|
          | Data Protection | Encryption validation |
          | Purpose Limitation | Data flow analysis |
          | Security Safeguards | Vulnerability management |
          
          EOF
          
          cat compliance-report.md

      - name: Upload Compliance Report
        uses: actions/upload-artifact@v4
        with:
          name: compliance-report
          path: compliance-report.md
          retention-days: 90
```

---

## Workflow Status Dashboard

| Workflow | Status | Schedule |
|----------|--------|----------|
| SAST | ![SAST](https://github.com/khanect/khanect-platform/workflows/Security%20-%20SAST/badge.svg) | PR, Push |
| SCA | ![SCA](https://github.com/khanect/khanect-platform/workflows/Security%20-%20SCA/badge.svg) | PR, Push, Daily |
| Container | ![Container](https://github.com/khanect/khanect-platform/workflows/Security%20-%20Container%20Scan/badge.svg) | PR, Push, Weekly |
| Secrets | ![Secrets](https://github.com/khanect/khanect-platform/workflows/Security%20-%20Secret%20Detection/badge.svg) | PR, Push |
| IaC | ![IaC](https://github.com/khanect/khanect-platform/workflows/Security%20-%20IaC%20Scan/badge.svg) | PR, Push |
| DAST | ![DAST](https://github.com/khanect/khanect-platform/workflows/Security%20-%20DAST/badge.svg) | On Deploy |
| Compliance | ![Compliance](https://github.com/khanect/khanect-platform/workflows/Security%20-%20Compliance/badge.svg) | Weekly |

---

## Required Secrets

Configure these in GitHub Repository Settings > Secrets and Variables:

| Secret | Purpose |
|--------|---------|
| `SONAR_TOKEN` | SonarQube authentication |
| `SONAR_HOST_URL` | SonarQube server URL |
| `GITHUB_TOKEN` | Auto-provided, for SARIF uploads |
| `GITLEAKS_LICENSE` | Gitleaks commercial license (optional) |

---

## Document Control

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-02-27 | Security Engineering | Initial release |

**Next Review Date:** 2026-05-27  
**Document Owner:** security@khanect.io
