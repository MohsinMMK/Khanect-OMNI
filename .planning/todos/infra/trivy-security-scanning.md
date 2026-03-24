---
gsd_version: 1.0
area: infra
status: pending
priority: medium
created: "2026-03-24T16:40:00+05:30"
due: "2026-04-07"
---

# Add Trivy Security Scanning to CI

## Description
Integrate Trivy container image scanner into GitHub Actions:
- Scan backend Docker images before deployment
- Scan for CVEs in Go dependencies
- Fail build on critical vulnerabilities

## Why
- HIPAA compliance requirement
- Security best practices for hospital data
- Catch vulnerabilities before production

## Acceptance Criteria
- [ ] Trivy GitHub Action added to CI workflow
- [ ] Image scanning on every build
- [ ] Dependency scanning for Go modules
- [ ] SARIF output for GitHub Security tab
- [ ] Block deployment on CRITICAL/HIGH CVEs

## References
- https://github.com/aquasecurity/trivy-action
- Current: No security scanning in CI
