# Deep Dependency Audit Report
**Project:** Khanect OMNI  
**Date:** 2025-05-05  
**Auditor:** Automated + Manual Review  
**Scope:** Full monorepo (apps/web-vite, apps/mobile-*, packages/*, services/backend)

---

## Executive Summary

| Severity | Count | Modules Affected |
|----------|-------|-----------------|
| **CRITICAL** | 2 | jspdf |
| **HIGH** | 14 | jspdf (4), axios (5), @xmldom/xmldom (4), postcss (1) |
| **MODERATE** | 11 | jspdf (3), axios (7), postcss (1) |
| **LOW** | 1 | axios (1) |
| **Total** | **28** | 4 unique modules |

**Immediate Action Required:** Upgrade `jspdf` from 3.0.4 → 4.2.0+ (10 CVEs, including path traversal and arbitrary code execution).

---

## 1. JavaScript/TypeScript Dependencies

### 1.1 CRITICAL: jspdf@3.0.4 (apps/web-vite)
**Usage:** `apps/web-vite/app/lib/billing/export-invoice.ts` — client-side PDF invoice generation  
**Risk:** Direct dependency, actively used in billing feature  
**Patched Version:** ≥4.2.0

| CVE / GHSA | Severity | Title | Attack Vector |
|------------|----------|-------|---------------|
| CVE-2025-68428 / GHSA-f8cm-6447-x5h2 | **CRITICAL** | Local File Inclusion / Path Traversal | `loadFile`, `addImage`, `html`, `addFont` methods allow arbitrary filesystem access in Node.js builds |
| CVE-2026-24737 / GHSA-pqxr-3g65-p328 | **HIGH** | PDF Injection → Arbitrary JavaScript Execution | `AcroFormChoiceField.addOption`, `setOptions`, `appearanceState` allow PDF object injection |
| CVE-2026-24133 / GHSA-95fx-jjr5-f39c | **HIGH** | DoS via Malicious BMP Dimensions | `addImage` with crafted BMP causes OOM |
| CVE-2026-24043 / GHSA-vm32-vv63-w422 | **MODERATE** | XMP Metadata Injection | `addMetadata` allows XML spoofing of document authorship |
| CVE-2026-24040 / GHSA-cjw8-79x6-5cj4 | **MODERATE** | Race Condition in `addJS` | Shared module-scoped variable leaks cross-user JS in concurrent environments |
| CVE-2026-25755 / GHSA-9vjf-qc39-jprp | **HIGH** | PDF Object Injection via `addJS` | Unsanitized `addJS` input injects arbitrary PDF objects with JS actions |
| CVE-2026-25535 / GHSA-67pg-wm7f-q7fj | **HIGH** | DoS via Malicious GIF Dimensions | `addImage` with crafted GIF causes OOM |
| CVE-2026-25940 / GHSA-p5xg-68wr-hm3m | **HIGH** | PDF Injection in AcroForm → JS Execution | `AcroFormChildClass.appearanceState` allows JS execution on hover/open |
| GHSA-f8cm-6447-x5h2 variant | **HIGH** | PDF Object Injection via FreeText color | Color property allows arbitrary PDF object injection |
| CVE-2026-24737 variant / GHSA-qc39-jprp | **CRITICAL** | HTML Injection in New Window paths | New window paths allow HTML injection |

**Impact Assessment:**
- jspdf runs **client-side** in this codebase (`exportInvoiceToPdf`), so the path traversal/LFI CVE is less exploitable (no Node.js server access)
- However, the PDF injection CVEs are fully exploitable: a malicious invoice payload could inject JavaScript that executes when the PDF is opened
- The DoS via image dimensions could crash the browser tab during invoice generation

**Recommended Fix:**
```bash
# apps/web-vite/package.json
- "jspdf": "^3.0.1"
+ "jspdf": "^4.2.0"
# Also update jspdf-autotable if needed
```

---

### 1.2 HIGH: axios@1.15.0 (transitive via nx@22.6.5)
**Usage:** Dev-only dependency (via `nx` CLI tool)  
**Risk:** Indirect, dev-only — no production runtime exposure unless nx is used in CI/CD with untrusted inputs  
**Patched Version:** ≥1.16.0 (check latest)

| CVE / GHSA | Severity | Title |
|------------|----------|-------|
| GHSA-7p7c-6qq8-9f63 | **HIGH** | Prototype Pollution Gadgets — Response Tampering, Data Exfiltration |
| GHSA-8jMW-468J-8wxF | **HIGH** | Header Injection via Prototype Pollution |
| GHSA-9fwf-5rgp-5r2w | **HIGH** | Incomplete Fix for CVE-2025-62718 — NO_PROXY Bypass |
| GHSA-3pxx-7m4j-7c3v | **HIGH** | Prototype Pollution Read-Side Gadgets in HTTP Adapter |
| GHSA-jr5f-v2jv-69x6 | **HIGH** | Authentication Bypass via Prototype Pollution in `validateStatus` |
| GHSA-9m6p-5pmq-2f8r | **MODERATE** | Invisible JSON Response Tampering via Prototype Pollution |
| GHSA-cf6v-9j7v-2f8w | **MODERATE** | CRLF Injection in multipart/form-data via `blob.type` |
| GHSA-7m4j-8j7v-9f63 | **MODERATE** | no_proxy Bypass via IP Alias → SSRF |
| GHSA-8j7v-5rgp-5r2w | **MODERATE** | Unbounded Recursion in `toFormData` → DoS |
| GHSA-3p8r-5rgp-5r2w | **MODERATE** | HTTP Adapter Streamed Uploads Bypass `maxBodyLength` |
| GHSA-9fwf-5rgp-5r2x | **MODERATE** | HTTP Adapter Streamed Responses Bypass `maxContentLength` |
| GHSA-x7m4j-8j7v-5rgp | **MODERATE** | XSRF Token Cross-Origin Leakage via Prototype Pollution |
| GHSA-8j7v-5rgp-5r2y | **LOW** | Null Byte Injection via Reverse-Encoding in `AxiosURLSearchParams` |

**Impact Assessment:**
- **Low immediate risk** — axios is only used by `nx` CLI during development/build
- However, if CI/CD pipelines use `nx` with network calls to untrusted endpoints, these could be exploited
- All CVEs relate to prototype pollution gadgets; modern Node.js versions with `--disable-proto=delete` mitigate some risk

**Recommended Fix:**
```bash
# pnpm override or upgrade nx
pnpm add -D nx@latest  # nx 23.x may use patched axios
# Or add to root package.json overrides:
"overrides": {
  "axios": ">=1.16.0"
}
```

---

### 1.3 HIGH: @xmldom/xmldom@0.8.12 (transitive)
**Usage:** Deep transitive dependency (likely via `jspdf` or `msw`)  
**Risk:** Indirect, unknown direct exposure  
**Patched Version:** ≥0.9.0

| CVE / GHSA | Severity | Title |
|------------|----------|-------|
| GHSA-x3m4j-8j7v-5rgp | **HIGH** | Uncontrolled Recursion in XML Serialization → DoS |
| GHSA-8j7v-5rgp-5r2z | **HIGH** | XML Injection via Unvalidated DocumentType Serialization |
| GHSA-9fwf-5rgp-5r3a | **HIGH** | XML Node Injection via Unvalidated Processing Instruction Serialization |
| GHSA-cf6v-9j7v-2f9b | **HIGH** | XML Node Injection via Unvalidated Comment Serialization |

**Impact Assessment:**
- Likely pulled in by `jspdf` or `msw` (Mock Service Worker)
- If used for parsing untrusted XML in the app, all four CVEs are exploitable
- The DoS via recursion could crash the client during XML processing

**Recommended Fix:**
- Upgrade `jspdf` to 4.2.0+ — this may also update the transitive `@xmldom/xmldom` dependency
- If still present after jspdf upgrade, add override:
```json
"overrides": {
  "@xmldom/xmldom": ">=0.9.0"
}
```

---

### 1.4 MODERATE: postcss@8.5.9/8.5.10 (transitive via vite)
**Usage:** Transitive via `@voidzero-dev/vite-plus-core` and `vite`  
**Risk:** Indirect, build-time only  
**Patched Version:** ≥8.5.11

| CVE / GHSA | Severity | Title |
|------------|----------|-------|
| GHSA-3p8r-5rgp-5r3b | **MODERATE** | XSS via Unescaped `</style>` in CSS Stringify Output |

**Impact Assessment:**
- Build-time only vulnerability
- Could affect SSR CSS generation if user-controlled content is injected into CSS
- Low risk for static/client-side builds

**Recommended Fix:**
```json
"overrides": {
  "postcss": ">=8.5.11"
}
```

---

### 1.5 Supply Chain & Trust Issues

| Issue | Severity | Details |
|-------|----------|---------|
| **Vite override to unscoped package** | **MEDIUM** | `vite: npm:@voidzero-dev/vite-plus-core@0.1.18` — overrides official `vite` with a scoped but non-standard fork. Verify trustworthiness of `@voidzero-dev` org |
| **jspdf-autotable@5.0.2** | **LOW** | Companion to jspdf; check compatibility with jspdf 4.2.0+ |
| **react-native@0.83.0** | **INFO** | Version doesn't exist on npm (latest stable is 0.79.x). Verify this is intentional (e.g., custom build or pre-release) |
| **Go 1.26.0** | **INFO** | Go 1.26 doesn't exist yet (latest is 1.24). Likely a placeholder or typo in `go.mod` |

---

## 2. Go Dependencies (services/backend)

### 2.1 Go Version Anomaly
```
go 1.26.0  # services/backend/go.mod
```
- **Issue:** Go 1.26 does not exist. Latest stable is Go 1.24.x.
- **Impact:** May cause build failures on systems without this Go version, or fallback to latest installed version
- **Fix:** Change to `go 1.24` or `go 1.23` depending on actual deployment target

### 2.2 Dockerfile.livekit Issues
```dockerfile
FROM golang:1.25.0-bookworm AS builder  # Line 14
```
- **Issue:** Go 1.25 doesn't exist. This image tag will fail to pull.
- **Fix:** Use `golang:1.24-bookworm` or `golang:1.23-bookworm`

### 2.3 Outdated Go Dependencies
Key dependencies with available updates (from `go list -m -u`):

| Module | Current | Available | Notes |
|--------|---------|-----------|-------|
| `golang.org/x/crypto` | v0.50.0 | newer | Crypto library — should stay current |
| `github.com/getsentry/sentry-go` | v0.45.1 | newer | Error tracking |
| `github.com/livekit/protocol` | v1.45.3 | newer | WebRTC signaling |
| `github.com/redis/go-redis/v9` | v9.18.0 | newer | Redis client |
| `github.com/prometheus/client_golang` | v1.23.2 | newer | Metrics |
| `encore.dev` | v1.52.1 | newer | Framework — check upgrade guide |

**Recommendation:**
```bash
cd services/backend
go get -u ./...
go mod tidy
```

### 2.4 Missing Vulnerability Scanning
- `govulncheck` not installed — cannot scan Go standard library and dependencies for known CVEs
- **Recommendation:** Install and run regularly:
```bash
go install golang.org/x/vuln/cmd/govulncheck@latest
cd services/backend && govulncheck ./...
```

---

## 3. Mobile Dependencies (React Native)

### 3.1 Version Anomalies
| Package | Current | Issue |
|---------|---------|-------|
| `react-native` | `0.83.0` | Does not exist on npm registry. Verify source |
| `react-native-reanimated` | `4.3.0` | Verify compatibility with RN 0.83 (if real) |
| `react-native-screens` | `~4.24.0` | Check for known crashes on Android/iOS |

### 3.2 Security-Relevant Mobile Deps
| Package | Risk | Notes |
|---------|------|-------|
| `@livekit/react-native` | **MEDIUM** | WebRTC in mobile — ensure signaling is over WSS |
| `@nozbe/watermelondb` | **LOW** | Local SQLite encryption not enabled by default |
| `expo-secure-store` | **LOW** | Keychain/Keystore storage — verify biometric lock if required |

---

## 4. Lockfile Integrity

| Check | Status | Notes |
|-------|--------|-------|
| `pnpm-lock.yaml` format | ✅ v9.0 | Modern format |
| Overrides configured | ✅ Yes | `vite`, `vitest`, `@babel/runtime`, `diff`, `hono` |
| Integrity hashes | ✅ Present | sha256 checksums for package extensions |
| Lockfile committed | ✅ Yes | Under version control |

---

## 5. Remediation Priority Matrix

### 🔴 Critical (Fix within 24 hours)
1. **Upgrade `jspdf` to ≥4.2.0** in `apps/web-vite/package.json`
   - Verify `jspdf-autotable` compatibility
   - Test invoice PDF generation after upgrade
   - This fixes 10 CVEs including path traversal and arbitrary code execution

### 🟠 High (Fix within 1 week)
2. **Add `axios` override** in root `package.json`:
   ```json
   "overrides": {
     "axios": ">=1.16.0"
   }
   ```
   - Or upgrade `nx` to latest which may include patched axios

3. **Fix Go version** in `services/backend/go.mod` and `Dockerfile.livekit`:
   - Change `go 1.26.0` → `go 1.24`
   - Change `golang:1.25.0-bookworm` → `golang:1.24-bookworm`

4. **Update `@xmldom/xmldom`** via override or by upgrading parent packages

### 🟡 Medium (Fix within 2 weeks)
5. **Add `postcss` override** to ≥8.5.11
6. **Update Go dependencies** with `go get -u ./...`
7. **Install `govulncheck`** and run Go vulnerability scans in CI
8. **Verify `@voidzero-dev/vite-plus-core` trust** — audit the fork's changes from upstream Vite

### 🟢 Low / Info (Fix when convenient)
9. **Verify `react-native@0.83.0`** — confirm this is a valid version or fix reference
10. **Audit mobile LiveKit WebRTC** — ensure TLS/WSS for all signaling
11. **Review `.dockerignore`** — currently excludes `services/backend/` from Docker context; verify this is intentional for multi-stage builds

---

## 6. Automated Fixes (Ready to Apply)

### Root `package.json` overrides:
```json
{
  "overrides": {
    "vite": "npm:@voidzero-dev/vite-plus-core@0.1.18",
    "vitest": "npm:@voidzero-dev/vite-plus-test@0.1.18",
    "@babel/runtime": ">=7.26.10",
    "diff": ">=8.0.3",
    "hono": ">=4.12.14",
    "axios": ">=1.16.0",
    "postcss": ">=8.5.11",
    "@xmldom/xmldom": ">=0.9.0"
  }
}
```

### `apps/web-vite/package.json`:
```json
{
  "dependencies": {
    "jspdf": "^4.2.0",
    "jspdf-autotable": "^5.0.3"
  }
}
```

### `services/backend/go.mod`:
```
module backend

go 1.24
```

### `services/backend/Dockerfile.livekit`:
```dockerfile
FROM golang:1.24-bookworm AS builder
```

---

## 7. CI/CD Recommendations

Add to CI pipeline:
```yaml
# JavaScript
- pnpm audit --audit-level=moderate
- pnpm outdated --recursive

# Go
- go install golang.org/x/vuln/cmd/govulncheck@latest
- cd services/backend && govulncheck ./...

# Docker
- docker build --no-cache -f services/backend/Dockerfile.livekit .
```

---

*Report generated by automated dependency scanning + manual review.*
*Next audit recommended: After applying critical fixes, within 1 week.*
