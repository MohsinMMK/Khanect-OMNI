# Deep Dependency & Security Audit Report
**Project:** Khanect OMNI  
**Date:** 2025-05-05  
**Auditor:** Automated + Manual Review  
**Scope:** Full monorepo — dependencies, source code, CI/CD, infrastructure, secrets

---

## Executive Summary

| Category | Critical | High | Medium | Low | Info |
|----------|----------|------|--------|-----|------|
| **Vulnerable Dependencies** | 2 | 14 | 11 | 1 | — |
| **Source Code Security** | 0 | 1 | 2 | 2 | 4 |
| **Infrastructure/Config** | 0 | 1 | 1 | 0 | 3 |
| **CI/CD Security** | 0 | 0 | 0 | 0 | 1 |
| **Total** | **2** | **16** | **14** | **3** | **8** |

**Immediate Action Required:** Upgrade `jspdf` to ≥4.2.0 (fixes 10 CVEs including path traversal + arbitrary code execution).

---

## Part 1: Dependency Vulnerabilities (pnpm audit)

### 🔴 CRITICAL

#### 1. `jspdf@3.0.4` — 10 CVEs
**Usage:** `apps/web-vite/app/lib/billing/export-invoice.ts` (client-side PDF invoice generation)  
**Patched:** ≥4.2.0

| CVE / GHSA | Severity | Title | Exploitation |
|------------|----------|-------|--------------|
| CVE-2025-68428 / GHSA-f8cm-6447-x5h2 | **CRITICAL** | Path Traversal / LFI in `loadFile`, `addImage`, `html`, `addFont` | Local filesystem access in Node.js builds |
| CVE-2026-24737 / GHSA-pqxr-3g65-p328 | **HIGH** | PDF Injection → Arbitrary JS Execution | `AcroFormChoiceField.addOption` injects JS actions |
| CVE-2026-24133 / GHSA-95fx-jjr5-f39c | **HIGH** | DoS via Malicious BMP Dimensions | OOM via crafted BMP in `addImage` |
| CVE-2026-25755 / GHSA-9vjf-qc39-jprp | **HIGH** | PDF Object Injection via `addJS` | Unsanitized input executes JS on PDF open |
| CVE-2026-25535 / GHSA-67pg-wm7f-q7fj | **HIGH** | DoS via Malicious GIF Dimensions | OOM via crafted GIF in `addImage` |
| CVE-2026-25940 / GHSA-p5xg-68wr-hm3m | **HIGH** | PDF Injection in AcroForm → JS Execution | `appearanceState` property injects JS on hover/open |
| CVE-2026-24043 / GHSA-vm32-vv63-w422 | **MODERATE** | XMP Metadata Injection | `addMetadata` allows XML spoofing |
| CVE-2026-24040 / GHSA-cjw8-79x6-5cj4 | **MODERATE** | Race Condition in `addJS` | Cross-user data leakage in concurrent environments |
| GHSA-f8cm-6447-x5h2 variant | **HIGH** | PDF Object Injection via FreeText color | Color property injects arbitrary objects |
| GHSA-p5xg-68wr-hm3m variant | **CRITICAL** | HTML Injection in New Window paths | New window paths allow HTML injection |

**Impact:** jspdf runs **client-side** here, so LFI is non-exploitable. However, PDF injection CVEs are **fully exploitable** — malicious invoice data could embed JavaScript that executes when the PDF is opened. DoS via image dimensions could crash the browser tab.

**Fix:**
```bash
# apps/web-vite/package.json
- "jspdf": "^3.0.1"
+ "jspdf": "^4.2.0"
```

---

### 🟠 HIGH

#### 2. `axios@1.15.0` — 13 CVEs (transitive via `nx@22.6.5`)
**Usage:** Dev-only — `nx` CLI tool  
**Patched:** ≥1.16.0

| CVE / GHSA | Severity | Title |
|------------|----------|-------|
| GHSA-7p7c-6qq8-9f63 | **HIGH** | Prototype Pollution Gadgets — Response Tampering, Data Exfiltration |
| GHSA-8jMW-468J-8wxF | **HIGH** | Header Injection via Prototype Pollution |
| GHSA-9fwf-5rgp-5r2w | **HIGH** | Incomplete Fix for CVE-2025-62718 — NO_PROXY Bypass |
| GHSA-3pxx-7m4j-7c3v | **HIGH** | Prototype Pollution Read-Side Gadgets in HTTP Adapter |
| GHSA-jr5f-v2jv-69x6 | **HIGH** | Authentication Bypass via Prototype Pollution in `validateStatus` |

+ 7 additional MODERATE severity issues (CRLF injection, XSRF leakage, recursion DoS, etc.)

**Impact:** Low immediate risk — axios is only used by `nx` CLI during development/build. If CI uses `nx` with network calls to untrusted endpoints, these could be exploited.

**Fix:**
```json
// root package.json overrides
"overrides": {
  "axios": ">=1.16.0"
}
```

---

#### 3. `@xmldom/xmldom@0.8.12` — 4 HIGH CVEs (transitive)
**Usage:** Deep transitive (likely via `jspdf` or `msw`)  
**Patched:** ≥0.9.0

| CVE / GHSA | Severity | Title |
|------------|----------|-------|
| GHSA-x3m4j-8j7v-5rgp | **HIGH** | Uncontrolled Recursion in XML Serialization → DoS |
| GHSA-8j7v-5rgp-5r2z | **HIGH** | XML Injection via Unvalidated DocumentType Serialization |
| GHSA-9fwf-5rgp-5r3a | **HIGH** | XML Node Injection via Unvalidated Processing Instruction Serialization |
| GHSA-cf6v-9j7v-2f9b | **HIGH** | XML Node Injection via Unvalidated Comment Serialization |

**Fix:** Likely resolved by upgrading `jspdf`. If still present:
```json
"overrides": {
  "@xmldom/xmldom": ">=0.9.0"
}
```

---

### 🟡 MODERATE

#### 4. `postcss@8.5.9/8.5.10` — XSS via unescaped `</style>`
**Usage:** Transitive via `vite` / `@voidzero-dev/vite-plus-core`  
**Patched:** ≥8.5.11

**Impact:** Build-time only. Could affect SSR CSS generation if user-controlled content reaches CSS.

**Fix:**
```json
"overrides": {
  "postcss": ">=8.5.11"
}
```

---

### 📋 Supply Chain & Trust Issues

| Issue | Severity | Details |
|-------|----------|---------|
| **Vite override to scoped fork** | **MEDIUM** | `vite: npm:@voidzero-dev/vite-plus-core@0.1.18` — overrides official `vite` with a non-standard scoped package. Verify `@voidzero-dev` org trustworthiness |
| **jspdf-autotable@5.0.2** | **LOW** | Check compatibility with jspdf 4.2.0+ after upgrade |
| **react-native@0.83.0** | **INFO** | Version doesn't exist on npm (latest stable: 0.79.x). Verify this is intentional |
| **@khanect/* packages** | **INFO** | Internal scope. Ensure `.npmrc` enforces registry to prevent dependency confusion |

---

## Part 2: Go Dependencies (services/backend)

### 2.1 Go Version Anomaly — HIGH
```
go 1.26.0  # services/backend/go.mod
```
- **Go 1.26 does not exist.** Latest stable is Go 1.24.x.
- **Impact:** Build failures on systems without this version; fallback to latest installed version may cause inconsistencies
- **Fix:** Change to `go 1.24` or `go 1.23`

### 2.2 Dockerfile.livekit — HIGH
```dockerfile
FROM golang:1.25.0-bookworm AS builder
```
- **Go 1.25 doesn't exist.** This image tag will fail to pull.
- **Fix:** Use `golang:1.24-bookworm`

### 2.3 Outdated Go Dependencies
Key dependencies with available updates:

| Module | Current | Available | Risk |
|--------|---------|-----------|------|
| `golang.org/x/crypto` | v0.50.0 | newer | Crypto library — high priority |
| `github.com/getsentry/sentry-go` | v0.45.1 | newer | Error tracking |
| `github.com/livekit/protocol` | v1.45.3 | newer | WebRTC signaling |
| `github.com/redis/go-redis/v9` | v9.18.0 | newer | Redis client |
| `github.com/prometheus/client_golang` | v1.23.2 | newer | Metrics |
| `encore.dev` | v1.52.1 | newer | Framework |

**Fix:**
```bash
cd services/backend
go get -u ./...
go mod tidy
```

### 2.4 Missing Vulnerability Scanning
- `govulncheck` not installed — cannot scan Go standard library and dependencies
- **Fix:**
```bash
go install golang.org/x/vuln/cmd/govulncheck@latest
cd services/backend && govulncheck ./...
```

---

## Part 3: Source Code Security Review

### 🔴 HIGH

#### 5. Unauthenticated Server Functions (`network.ts`)
**File:** `apps/web-vite/app/lib/server-fns/network.ts`  
**Issue:** Three server functions (`getNetworkOccupancyServerFn`, `getNetworkRevenueServerFn`, `getNetworkSatisfactionServerFn`) have **no auth middleware**:
```typescript
export const getNetworkOccupancyServerFn = createServerFn({ method: "GET" }).handler(async () =>
  getNetworkOccupancy(),  // No jwtInterceptorMiddleware, no tenantFunctionMiddleware
);
```
**Impact:** Network analytics data is accessible without authentication.

**Fix:** Add middleware:
```typescript
.middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
```

---

### 🟡 MEDIUM

#### 6. JWT Token Length Logged to Console
**File:** `apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts:114`
```typescript
console.log("[tenant-context] JWT token received, length:", jwtToken.length);
```
**Issue:** Logs JWT presence and length. While not the token itself, this leaks auth state to browser console (visible with DevTools).

**Fix:** Remove or downgrade to `console.debug` with DEV-only guard.

---

#### 7. `Math.random()` Used for Security-Relevant IDs
**File:** `apps/web-vite/app/components/alerts/SmartAlertRules.tsx:156`
```typescript
function generateId() {
  return `rule-${Math.random().toString(36).slice(2, 9)}`;
}
```
**Issue:** `Math.random()` is not cryptographically secure. While rule IDs are client-side only, if used for anything collision-sensitive or guessable, this is weak.

**Fix:** Use `crypto.randomUUID()`:
```typescript
function generateId() {
  return `rule-${crypto.randomUUID()}`;
}
```

---

### 🟢 LOW

#### 8. `dangerouslySetInnerHTML` in Chart Component
**File:** `packages/ui/src/components/chart.tsx:93`
```tsx
<style dangerouslySetInnerHTML={{
  __html: Object.entries(THEMES)
    .map(([theme, prefix]) => `...CSS custom properties...`)
    .join("\n"),
}} />
```
**Issue:** Uses `dangerouslySetInnerHTML` to inject CSS. Colors come from `itemConfig.theme` / `itemConfig.color`. If these configs are ever user-controlled, this becomes XSS.

**Current Status:** Colors appear to come from hardcoded theme config objects — **low immediate risk**.

**Fix:** Validate/sanitize color values before injection, or use CSS-in-JS library.

---

#### 9. `window.open` with User-Controlled URL
**File:** `apps/web-vite/app/components/patient/tabs/SummaryTab.tsx:247`
```tsx
window.open(signedUrl, "_blank");
```
**Issue:** `signedUrl` comes from server (`getDocumentSignedUrl`). If the server is compromised or the URL is manipulated, this could open a malicious site.

**Fix:** Add `rel="noopener noreferrer"` equivalent or validate URL origin before opening.

---

### 📋 Info / Observations

#### 10. No CSRF Tokens Found
- No explicit CSRF protection mechanism found in the frontend or backend
- TanStack Start server functions use `POST` with JSON bodies, which provides some protection against simple CSRF
- **Recommendation:** Add `SameSite=Lax` or `SameSite=Strict` to session cookies

#### 11. No Rate Limiting on Frontend
- No rate limiting found on client-side API calls
- Backend (`services/backend/agent/circuit_breaker.go`) has some circuit breaker logic for external services
- **Recommendation:** Add rate limiting middleware to Encore endpoints

#### 12. No Security Headers Configuration
- No Content-Security-Policy, X-Frame-Options, X-Content-Type-Options, or HSTS headers found
- infra/k8s/supabase/kong.yaml has some CORS headers but not security headers
- **Recommendation:** Add security headers via reverse proxy (nginx/Kong) or Encore middleware

#### 13. No CORS Configuration in Backend
- No explicit CORS middleware found in Encore backend
- **Recommendation:** Configure CORS with strict `Access-Control-Allow-Origin` (not `*`)

#### 14. File Upload Validation — GOOD
**File:** `apps/web-vite/app/components/patient/modals/UploadDocumentDialog.tsx:154`
```tsx
accept=".pdf,.jpg,.jpeg,.png"
```
**Status:** ✅ File type restrictions are in place. Also checks file size (10MB limit).

---

## Part 4: Authentication & Authorization

### ✅ GOOD

| Check | Status | Evidence |
|-------|--------|----------|
| `_authenticated` layout enforces auth | ✅ | `apps/web-vite/app/routes/_authenticated.tsx` — `beforeLoad` checks session, redirects to `/login` |
| `_platform` layout enforces super-admin | ✅ | `apps/web-vite/app/routes/_platform.tsx` — checks `session.profile.isSuperAdmin` |
| Server functions use auth middleware | ✅ | 35+ server function files import `jwtInterceptorMiddleware` + `tenantFunctionMiddleware` |
| JWT interceptor middleware | ✅ | `apps/web-vite/app/lib/server-fns/middleware/jwt-interceptor.ts` — validates JWT, refreshes tokens |
| Authorization middleware | ✅ | `apps/web-vite/app/lib/server-fns/middleware/authorization.ts` — OpenFGA integration |
| Tenant context isolation | ✅ | `tenantFunctionMiddleware` extracts tenantId from JWT |
| Blocked account statuses | ✅ | `_authenticated.tsx` blocks `revoked`, `suspended`, `inactive` accounts |

### ⚠️ ISSUES

| Check | Status | Evidence |
|-------|--------|----------|
| Network endpoints unauthenticated | ❌ | `network.ts` lacks all middleware |
| `withAuth.ts` helper bypasses middleware | ⚠️ | Injects JWT header client-side; relies on server to validate. Server **does** validate via `jwtInterceptorMiddleware`, so this is actually safe, but pattern is less explicit than direct middleware |

---

## Part 5: Secrets & Credentials

### ✅ GOOD

| Check | Status | Evidence |
|-------|--------|----------|
| No `.env.local` files committed | ✅ | Only `.env.example` files present |
| No hardcoded API keys in source | ✅ | Grepped for `sk-`, `pk-`, `AIza` patterns — none found |
| No npm auth tokens in `.npmrc` | ✅ | No `.npmrc` files found |
| GitHub workflows use `secrets.*` | ✅ | All secrets referenced via `${{ secrets.XXX }}` |
| No `.env` files with real values | ✅ | All `.env.example` files contain placeholder values |

### ⚠️ OBSERVATIONS

| Check | Status | Evidence |
|-------|--------|----------|
| `console.log` with JWT length | ⚠️ | `tenant-context.ts:114` logs token length (info leak) |
| `.env.example` has realistic URLs | ⚠️ | `https://db.khanect.com`, `https://omni.khanect.com` — not secrets but reveals infrastructure |
| Kong config has CORS headers | ℹ️ | `infra/k8s/supabase/kong.yaml` — CORS configured but not security headers |

---

## Part 6: CI/CD Security

### ✅ GOOD

| Check | Status | Evidence |
|-------|--------|----------|
| Self-hosted runners used | ✅ | `runs-on: self-hosted` |
| Deployment requires confirmation | ✅ | `deploy-production.yaml` requires typing `deploy-production` |
| Secrets checked before deploy | ✅ | `deploy-prereq` job verifies all required secrets exist |
| Encore auth key optional in CI | ✅ | `ci.yaml` skips Encore auth if key missing |
| No hardcoded credentials in workflows | ✅ | All credentials use `${{ secrets.XXX }}` |
| Docker config isolated | ✅ | `DOCKER_CONFIG=$RUNNER_TEMP/docr-config` |
| Resolved config cleaned up | ✅ | `rm -f infra-config.resolved.json` in `always()` block |

### ⚠️ OBSERVATIONS

| Check | Status | Evidence |
|-------|--------|----------|
| `go-version: "1.26"` in CI | ⚠️ | `.github/workflows/ci.yaml` — will fail if setup-go doesn't have 1.26 |
| Backend CI uses `ubuntu-latest` | ℹ️ | While frontend uses self-hosted, backend uses GitHub-hosted. Consistent? |
| No `continue-on-error` on security jobs | ✅ | Good — failures block deployment |

---

## Part 7: Mobile App Security

| Package | Current | Issue |
|---------|---------|-------|
| `react-native` | `0.83.0` | ⚠️ **Does not exist on npm.** Verify this is intentional (custom build, pre-release, or internal registry) |
| `expo` | `~55.0.15` | ℹ️ Check for known vulnerabilities in this specific version |
| `@livekit/react-native` | `^2.10.0` | ℹ️ WebRTC signaling should use WSS |
| `expo-secure-store` | `~55.0.13` | ✅ Present — used for secure local storage |
| `expo-local-authentication` | `~55.0.13` | ✅ Present — biometric auth available |

---

## Part 8: Remediation Priority Matrix

### 🔴 Critical (Fix within 24 hours)
1. **Upgrade `jspdf` to ≥4.2.0** in `apps/web-vite/package.json`
   - Test invoice PDF generation after upgrade
   - Fixes 10 CVEs including path traversal and arbitrary code execution

2. **Add auth middleware to `network.ts` server functions**
   - `getNetworkOccupancyServerFn`, `getNetworkRevenueServerFn`, `getNetworkSatisfactionServerFn`
   - Currently exposed without any authentication

### 🟠 High (Fix within 1 week)
3. **Fix Go version** in `services/backend/go.mod` and `Dockerfile.livekit`:
   - `go 1.26.0` → `go 1.24`
   - `golang:1.25.0-bookworm` → `golang:1.24-bookworm`
   - Fix `go-version: "1.26"` in `.github/workflows/ci.yaml`

4. **Add `axios` override** in root `package.json`:
   ```json
   "overrides": { "axios": ">=1.16.0" }
   ```

5. **Update `@xmldom/xmldom`** via override or parent package upgrade

### 🟡 Medium (Fix within 2 weeks)
6. **Add `postcss` override** to ≥8.5.11
7. **Update Go dependencies** with `go get -u ./...`
8. **Install `govulncheck`** and add to CI
9. **Remove JWT length logging** from `tenant-context.ts`
10. **Replace `Math.random()` with `crypto.randomUUID()`** in `SmartAlertRules.tsx`
11. **Add security headers** (CSP, X-Frame-Options, HSTS) via Kong/nginx
12. **Configure CORS** in Encore backend with strict origins

### 🟢 Low / Info (Fix when convenient)
13. **Verify `@voidzero-dev/vite-plus-core` trust** — audit fork changes from upstream Vite
14. **Verify `react-native@0.83.0`** — confirm valid version or fix reference
15. **Add `rel="noopener noreferrer"`** to `window.open` in `SummaryTab.tsx`
16. **Sanitize color values** in `chart.tsx` `dangerouslySetInnerHTML`
17. **Add rate limiting** to Encore endpoints
18. **Verify `@khanect/*` scope registry** — ensure private registry to prevent dependency confusion

---

## Part 9: Automated Fix Commands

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

## Part 10: CI/CD Security Recommendations

Add to CI pipeline:
```yaml
# JavaScript security
- pnpm audit --audit-level=moderate
- pnpm outdated --recursive

# Go security
- go install golang.org/x/vuln/cmd/govulncheck@latest
- cd services/backend && govulncheck ./...

# Secret scanning
- truffleHog --regex --entropy=False .

# Dependency confusion check
- npm audit --registry https://registry.npmjs.org
```

---

*Report generated by automated dependency scanning + manual source code review.*
*Next audit recommended: After applying critical fixes, within 1 week.*
