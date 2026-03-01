# Security Scanning Policies

**Document ID:** EVID-P10-scanning-policies-20260227  
**Phase:** 10 - Security Scanning Infrastructure  
**Date:** 2026-02-27  
**Status:** Production Ready  

---

## Executive Summary

This document defines the security scanning policies for the Khanect platform. All code deployments are subject to automated security scanning with strict enforcement gates.

| Policy | Enforcement | Threshold |
|--------|-------------|-----------|
| **Vulnerability Scanning** | BLOCK on CRITICAL | Zero CRITICAL/HIGH unremediated |
| **Code Coverage** | WARN if <80% | Minimum 80% coverage |
| **Secret Detection** | BLOCK on findings | Zero secrets in codebase |
| **License Compliance** | WARN on GPL/AGPL | Review required |
| **SAST** | BLOCK on CRITICAL | Zero CRITICAL findings |

---

## 1. Vulnerability Scanning Policy

### 1.1 Severity Levels

| Severity | CVSS Score | Action Required | Merge Block |
|----------|------------|-----------------|-------------|
| CRITICAL | 9.0 - 10.0 | Immediate remediation | YES |
| HIGH | 7.0 - 8.9 | Remediate within 48 hours | YES |
| MEDIUM | 4.0 - 6.9 | Remediate within 7 days | NO (warn) |
| LOW | 0.1 - 3.9 | Remediate within 30 days | NO |
| INFO | 0.0 | Document if relevant | NO |

### 1.2 Container Image Scanning

```yaml
# .trivy/trivy.yaml
trivy:
  severity:
    - CRITICAL
    - HIGH
    - MEDIUM
    - LOW
  scanners:
    - vuln
    - secret
    - config
  
  scan:
    skip-dirs:
      - /proc
      - /sys
      - /dev
      - /tmp
    
    security-checks:
      - vuln
      - secret
      - config
  
  vulnerability:
    type:
      - os
      - library
    
    ignore-unfixed: false
    
  # Ignore policy for accepted risks
  ignore-policy: |
    # Ignore CVE-2023-XXXXX - Accepted risk, requires manual upgrade path
    # See: https://security.khanect.io/advisories/CVE-2023-XXXXX
    
  exit-code: 1
  exit-on-eol: 1
```

### 1.3 Image Scan Thresholds

```bash
# Block if CRITICAL or HIGH vulnerabilities found
trivy image --exit-code 1 --severity CRITICAL,HIGH $IMAGE

# Full scan with all severities for reporting
trivy image --format sarif --output trivy-results.sarif $IMAGE
```

### 1.4 Kubernetes Resource Scanning

```yaml
# ClusterConfigAuditReport configuration
apiVersion: aquasecurity.github.io/v1alpha1
kind: ClusterConfigAuditReport
metadata:
  name: khanect-security-policy
spec:
  compliance:
    id: khanect-internal
    title: Khanect Security Baseline
    controls:
      # Privileged containers
      - id: KHN-001
        name: No privileged containers
        severity: CRITICAL
        check: |
          spec.containers[*].securityContext.privileged == false
      
      # Root user restriction
      - id: KHN-002
        name: Containers must run as non-root
        severity: HIGH
        check: |
          spec.containers[*].securityContext.runAsNonRoot == true
      
      # Resource limits
      - id: KHN-003
        name: Resource limits must be defined
        severity: MEDIUM
        check: |
          spec.containers[*].resources.limits.cpu exists AND
          spec.containers[*].resources.limits.memory exists
      
      # Network policies
      - id: KHN-004
        name: Network policies must be defined
        severity: MEDIUM
        check: |
          metadata.annotations["network-policy.khanect.io/enabled"] == "true"
```

---

## 2. Code Coverage Policy

### 2.1 Minimum Coverage Requirements

| Component | Minimum Coverage | Target Coverage |
|-----------|------------------|-----------------|
| Core Business Logic | 90% | 95% |
| API Controllers | 85% | 90% |
| Database Layer | 80% | 85% |
| Utility Functions | 75% | 80% |
| UI Components | 70% | 80% |
| Integration Tests | 60% | 75% |

### 2.2 Coverage Gates

```yaml
# codecov.yml
coverage:
  precision: 2
  round: down
  range: "70...100"
  
  status:
    project:
      default:
        target: 80%
        threshold: 2%
        if_not_found: failure
        if_ci_failed: error
        only_pulls: false
        
      core:
        target: 90%
        paths:
          - "src/core/**/*"
          
      api:
        target: 85%
        paths:
          - "src/api/**/*"
          
    patch:
      default:
        target: 80%
        threshold: 0%
        
    changes: false
  
  # Ignore non-testable files
  ignore:
    - "**/generated/**/*"
    - "**/migrations/**/*"
    - "**/*.d.ts"
    - "**/types/**/*"
    - "**/test/**/*"
    - "**/__tests__/**/*"
    - "**/*.test.ts"
    - "**/*.spec.ts"
    - "**/*.stories.tsx"
    - "**/vite.config.ts"
    - "**/vitest.config.ts"

comment:
  layout: "reach,diff,flags,tree,betaprofiling"
  behavior: default
  require_changes: true
  require_base: true
  require_head: true
```

### 2.3 Test Quality Gates

| Metric | Threshold | Action |
|--------|-----------|--------|
| Line Coverage | ≥80% | BLOCK merge |
| Branch Coverage | ≥75% | WARN |
| Function Coverage | ≥85% | WARN |
| Mutation Score | ≥70% | WARN |
| Flaky Tests | =0 | BLOCK merge |

---

## 3. Secret Detection Policy

### 3.1 Blocked Secret Types

| Secret Type | Detection Tool | Severity |
|-------------|----------------|----------|
| API Keys (AWS, GCP, Azure) | GitLeaks | CRITICAL |
| Database Connection Strings | Trivy + GitLeaks | CRITICAL |
| Private Keys (RSA, EC, DSA) | Trivy + GitLeaks | CRITICAL |
| JWT Secrets | detect-secrets | HIGH |
| OAuth Client Secrets | GitLeaks | CRITICAL |
| Personal Access Tokens | GitLeaks | HIGH |
| Passwords in URLs | Trivy | HIGH |
| Slack Tokens | GitLeaks | HIGH |
| GitHub Tokens | GitLeaks | CRITICAL |

### 3.2 Secret Detection Configuration

```yaml
# .gitleaks.toml
title = "Khanect Secret Detection Policy"

[extend]
useDefault = true

# Additional custom rules
[[rules]]
id = "khanect-internal-api-key"
description = "Khanect Internal API Key"
regex = '''(?i)(khanect[_-]?api[_-]?key|khn[_-]?key)[\s]*[:=][\s]*["']?[a-zA-Z0-9]{32,}["']?'''
keywords = ["khanect", "khn"]
tags = ["api-key", "khanect"]
severity = "CRITICAL"

[[rules]]
id = "supabase-service-role"
description = "Supabase Service Role Key"
regex = '''eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9\.[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+'''
keywords = ["supabase", "service_role"]
tags = ["jwt", "supabase"]
severity = "CRITICAL"

[allowlist]
description = "Allowlisted paths and patterns"
paths = [
  '''\.gitleaks\.toml$''',
  '''\(\.?\/)?tests\/''',
  '''\(\.?\/)?test\/''',
  '''\(\.?\/)?__tests__\/''',
  '''\.example$''',
  '''\.sample$''',
]
regexes = [
  # Allow example/test keys
  '''EXAMPLE_KEY_123456789''',
  '''test-key-[a-z0-9]+''',
  '''YOUR_KEY_HERE''',
]
```

### 3.3 Pre-commit Hook

```yaml
# .pre-commit-config.yaml
repos:
  - repo: https://github.com/gitleaks/gitleaks
    rev: v8.18.2
    hooks:
      - id: gitleaks
        args: ["protect", "--verbose", "--redact"]
        stages: [commit]
        
  - repo: https://github.com/Yelp/detect-secrets
    rev: v1.4.0
    hooks:
      - id: detect-secrets
        args: ["--baseline", ".secrets.baseline"]
        exclude: |
          (?x)^(
            package-lock\.json|
            yarn\.lock|
            bun\.lock|
            .*/test/.*|
            .*\.test\.(ts|js)$
          )$
```

---

## 4. Static Application Security Testing (SAST)

### 4.1 SAST Tools Matrix

| Language | Primary Tool | Secondary Tool |
|----------|--------------|----------------|
| TypeScript/JavaScript | SonarQube | ESLint Security |
| Python | SonarQube | Bandit |
| Go | SonarQube | gosec |
| SQL | SonarQube | sqlcheck |
| YAML/JSON | SonarQube | yamllint |

### 4.2 SonarQube Quality Gate

```yaml
# sonar-project.properties
# Khanect Quality Gate Configuration

# Project identification
sonar.projectKey=khanect-platform
sonar.projectName=Khanect Omni Health Platform
sonar.organization=khanect

# Source configuration
sonar.sources=src,apps,packages
sonar.exclusions=\
  **/node_modules/**,\
  **/dist/**,\
  **/.next/**,\
  **/coverage/**,\
  **/*.test.ts,\
  **/*.test.tsx,\
  **/*.spec.ts,\
  **/*.stories.tsx,\
  **/migrations/**,\
  **/generated/**

# Test configuration
sonar.tests=src,apps,packages
sonar.test.inclusions=**/*.test.ts,**/*.test.tsx
sonar.javascript.lcov.reportPaths=coverage/lcov.info

# TypeScript configuration
sonar.typescript.tsconfigPath=tsconfig.json

# Security analysis
sonar.security.hotspots.level=HIGH

# Quality Gate Criteria
# BLOCK on:
# - New Bugs > 0
# - New Vulnerabilities > 0
# - New Security Hotspots > 0
# - New Code Coverage < 80%
# - New Duplicated Lines > 3%

sonar.qualitygate.wait=true
```

### 4.3 ESLint Security Rules

```javascript
// eslint.config.js - Security Rules
module.exports = {
  extends: [
    'plugin:security/recommended',
    'plugin:no-secrets/recommended',
  ],
  plugins: ['security', 'no-secrets'],
  rules: {
    // Security plugin rules
    'security/detect-eval-with-expression': 'error',
    'security/detect-non-literal-fs-filename': 'error',
    'security/detect-non-literal-regexp': 'error',
    'security/detect-non-literal-require': 'error',
    'security/detect-possible-timing-attacks': 'error',
    'security/detect-pseudoRandomBytes': 'error',
    'security/detect-unsafe-regex': 'error',
    'security/detect-buffer-noassert': 'error',
    'security/detect-child-process': 'warn',
    'security/detect-disable-mustache-escape': 'error',
    'security/detect-new-buffer': 'error',
    'security/detect-no-csrf-before-method-override': 'error',
    'security/detect-object-injection': 'error',
    
    // Secrets detection
    'no-secrets/no-secrets': ['error', {
      tolerance: 4.5,
      ignoreContent: [
        'example',
        'test',
        'sample',
      ],
    }],
  },
};
```

---

## 5. Dependency Scanning Policy

### 5.1 Dependency Scanning Tools

| Ecosystem | Tool | Scope |
|-----------|------|-------|
| npm/yarn/bun | Trivy FS + npm audit | Production deps |
| Python (pip) | Trivy FS + pip-audit | All deps |
| Docker | Trivy Image | Base images |
| GitHub Actions | Dependabot | All ecosystems |

### 5.2 Dependency Update Policy

| Severity | Response Time | Auto-merge |
|----------|---------------|------------|
| CRITICAL | 24 hours | Minor/Patch only |
| HIGH | 7 days | Patch only |
| MEDIUM | 30 days | No auto-merge |
| LOW | 90 days | No auto-merge |

### 5.3 Dependabot Configuration

```yaml
# .github/dependabot.yml
version: 2
updates:
  # npm dependencies
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "daily"
      time: "06:00"
      timezone: "Asia/Kolkata"
    open-pull-requests-limit: 10
    versioning-strategy: auto
    labels:
      - "dependencies"
      - "security"
    commit-message:
      prefix: "deps"
      include: "scope"
    reviewers:
      - "khanect/security-team"
    ignore:
      - dependency-name: "*"
        update-types: ["version-update:semver-major"]
    groups:
      security-updates:
        applies-to: security-updates
        patterns:
          - "*"
      patch-updates:
        applies-to: version-updates
        update-types:
          - "patch"
      minor-updates:
        applies-to: version-updates
        update-types:
          - "minor"

  # GitHub Actions
  - package-ecosystem: "github-actions"
    directory: "/"
    schedule:
      interval: "weekly"
      day: "monday"
    labels:
      - "ci-cd"
      - "dependencies"
    commit-message:
      prefix: "ci"
      include: "scope"
```

---

## 6. License Compliance Policy

### 6.1 License Categories

| Category | Licenses | Action |
|----------|----------|--------|
| ✅ Approved | MIT, Apache-2.0, BSD-2, BSD-3, ISC | Automatic approval |
| ⚠️ Review Required | MPL-2.0, EPL-1.0, CDDL-1.0 | Legal review |
| ❌ Prohibited | GPL-2.0, GPL-3.0, AGPL-3.0, LGPL-3.0 | BLOCK usage |
| ❌ Forbidden | SSPL-1.0, BUSL-1.1, Proprietary | BLOCK usage |

### 6.2 License Scanning

```yaml
# .fossa.yml
version: 3

server: https://app.fossa.com

project:
  id: github.com/khanect/khanect-platform
  name: Khanect Omni Health
  url: https://github.com/khanect/khanect-platform

revision:
  branch: main
  custom: $FOSSA_REVISION

targets:
  only:
    - type: npm
      path: ./
    - type: npm
      path: ./apps/web
    - type: npm
      path: ./apps/mobile-patient
    - type: npm
      path: ./apps/mobile-staff
    - type: npm
      path: ./packages/shared

paths:
  exclude:
    - ./node_modules
    - ./**/node_modules
    - ./**/dist
    - ./**/.next
    - ./**/coverage

vendored-dependencies:
  enabled: true
  scan-method: CLILicenseScan
  path-excludes:
    - "**/vendor/**"
  license-excludes:
    - "**/*.spdx"
```

---

## 7. Enforcement Matrix

### 7.1 CI/CD Pipeline Gates

```
┌─────────────────────────────────────────────────────────────────┐
│                     CI/CD PIPELINE GATES                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  [1] Pre-commit Hooks                                           │
│      ├── Secret Detection (gitleaks)                    [BLOCK] │
│      └── Linting (eslint, prettier)                     [BLOCK] │
│                                                                 │
│  [2] Build & Test                                               │
│      ├── Unit Tests (coverage ≥80%)                     [BLOCK] │
│      ├── Integration Tests                              [BLOCK] │
│      └── Type Check                                     [BLOCK] │
│                                                                 │
│  [3] Security Scanning                                          │
│      ├── SAST (SonarQube, ESLint)               [BLOCK CRIT]    │
│      ├── Secret Detection (Trivy FS)                    [BLOCK] │
│      ├── Dependency Audit (npm audit, Trivy)    [BLOCK CRIT]    │
│      └── License Check (FOSSA)                          [WARN]  │
│                                                                 │
│  [4] Container Build                                            │
│      ├── Image Build                                    [BLOCK] │
│      ├── Image Scan (Trivy)                     [BLOCK CRIT]    │
│      └── Sign (Cosign)                                  [BLOCK] │
│                                                                 │
│  [5] Deployment                                                 │
│      ├── Kubernetes Manifest Scan (Trivy)       [BLOCK CRIT]    │
│      ├── Policy Check (OPA/Kyverno)                     [BLOCK] │
│      └── Admission Control                              [BLOCK] │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 7.2 Exception Process

For approved exceptions, create a file in `.security/exceptions/`:

```yaml
# .security/exceptions/CVE-2023-XXXXX.yaml
id: EXC-2026-001
cve: CVE-2023-XXXXX
component: package-name
version-affected: ">=1.0.0,<1.5.0"
severity: MEDIUM
justification: |
  This vulnerability only affects Windows servers and our infrastructure
  runs on Linux. The vulnerable code path is not reachable in our
  application architecture.
approved-by:
  - name: Security Lead
    email: security@khanect.io
    date: 2026-02-27
expiration: 2026-05-27  # Auto-expire after 90 days
review-date: 2026-03-27  # Re-review monthly
```

---

## 8. Compliance Mapping

### 8.1 ABDM Compliance

| ABDM Requirement | Implementation | Evidence |
|------------------|----------------|----------|
| Data Security | SAST, Container Scanning | SonarQube reports |
| Access Control | RBAC scanning | Trivy config audit |
| Audit Logging | Security event logging | Audit logs |

### 8.2 DPDP Compliance

| DPDP Principle | Implementation |
|----------------|----------------|
| Data Protection | Encryption at rest/in transit validation |
| Purpose Limitation | Data flow analysis (SonarQube) |
| Security Safeguards | Vulnerability management |

---

## 9. Monitoring & Reporting

### 9.1 Security Dashboard Metrics

| Metric | Target | Alert Threshold |
|--------|--------|-----------------|
| Open CRITICAL vulnerabilities | 0 | > 0 (PagerDuty) |
| Open HIGH vulnerabilities | ≤ 5 | > 10 |
| Mean Time To Remediate (MTTR) - CRITICAL | < 24h | > 48h |
| Mean Time To Remediate (MTTR) - HIGH | < 7d | > 14d |
| Code Coverage | ≥ 80% | < 75% |
| Secrets in codebase | 0 | > 0 (BLOCK) |
| SAST findings - CRITICAL | 0 | > 0 |

### 9.2 Weekly Security Report

Automated report generation includes:
- New vulnerabilities discovered
- Remediated vulnerabilities
- Coverage trends
- Exception requests pending
- Policy violations

---

## Document Control

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-02-27 | Security Engineering | Initial release |

**Next Review Date:** 2026-05-27  
**Document Owner:** security@khanect.io  
**Approval:** CISO, VP Engineering
