# Version Audit Report — May 2026
**Project:** Khanect OMNI  
**Date:** 2026-05-05  
**Auditor:** Web search + local verification  
**Scope:** Runtime versions, production dependencies, dev dependencies, Go modules

---

## ⚠️ Critical Discovery: Previous "Fix" Was Wrong

Your system runs **Go 1.26.0** and **Node 25.9.0** — both exist and are current. The previous audit incorrectly flagged these as non-existent and downgraded `go.mod` from 1.26 → 1.24. **This should be reverted.**

| Tool | Installed | Audit Claim | Reality |
|------|-----------|-------------|---------|
| Go | 1.26.0 | "1.26 doesn't exist" | ✅ Released Feb 10, 2026; 1.26.1 is latest |
| Node | 25.9.0 | "25 doesn't exist" | ✅ Released Oct 15, 2025; 25.2.1 is latest |

**Action needed:** Revert `go.mod`, `Dockerfile.livekit`, and `ci.yaml` back to Go 1.26.

---

## Runtime Versions

| Runtime | Current (Local) | Latest Stable | Status |
|---------|-----------------|---------------|--------|
| **Node.js** | v25.9.0 | v25.2.1 (Current) / v24.11.1 (LTS) | ✅ Current track |
| **Go** | 1.26.0 | 1.26.1 | 🟡 Patch behind |
| **pnpm** | 10.33.0 | 10.33.2 | 🟡 Patch behind |

---

## JavaScript/TypeScript Dependencies — Version Comparison

### Production Dependencies

| Package | Installed | Latest (May 2026) | Behind | Notes |
|---------|-----------|-------------------|--------|-------|
| **react** | 19.2.5 | 19.2.5 | ✅ Current | |
| **react-dom** | 19.2.5 | 19.2.5 | ✅ Current | |
| **react-native** | 0.83.0 | 0.85.2 | 🔴 2 minors | Expo SDK 55 uses 0.83; SDK 56 uses 0.85 |
| **expo** | ~55.0.15 | 55.0.23 | 🟡 Patch behind | SDK 56 coming Q2 2026 |
| **@tanstack/react-router** | 1.168.23 | 1.169.1 | 🟡 Patch behind | |
| **@tanstack/react-start** | 1.167.42 | 1.167.62 | 🟡 Patch behind | |
| **@tanstack/react-query** | 5.99.2 | 5.100.9 | 🟡 Patch behind | |
| **@tanstack/react-table** | 8.21.3 | 8.21.3 | ✅ Current | |
| **@tanstack/react-form** | 1.29.0 | 1.29.1 | 🟡 Patch behind | |
| **@tanstack/valibot-form-adapter** | 0.42.1 | 0.42.1 | ✅ Current | |
| **valibot** | 1.3.1 | 1.3.1 | ✅ Current | |
| **zod** | 4.3.6 | 4.4.3 | 🟡 Patch behind | |
| **zustand** | 5.0.12 | 5.0.13 | 🟡 Patch behind | |
| **@base-ui/react** | 1.4.1 | 1.4.1 | ✅ Current | |
| **@phosphor-icons/react** | 2.1.10 | 2.1.10 | ✅ Current | |
| **@supabase/supabase-js** | 2.104.0 | 2.105.3 | 🟡 Patch behind | |
| **tailwindcss** | 4.2.2 | 4.2.4 | 🟡 Patch behind | |
| **tailwind-merge** | 3.5.0 | 3.6.0 | 🟡 Patch behind | |
| **class-variance-authority** | 0.7.1 | 0.7.1 | ✅ Current | |
| **clsx** | 2.1.1 | 2.1.1 | ✅ Current | |
| **date-fns** | 4.1.0 | 4.1.0 | ✅ Current | |
| **jspdf** | 4.2.1 | 4.2.1 | ✅ Current | Just upgraded |
| **jspdf-autotable** | 5.0.3 | 5.0.3 | ✅ Current | Just upgraded |
| **recharts** | 3.8.1 | 3.8.1 | ✅ Current | |
| **gsap** | 3.15.0 | 3.15.0 | ✅ Current | |
| **lenis** | 1.3.23 | 1.3.23 | ✅ Current | |
| **react-grid-layout** | 2.2.3 | 2.2.3 | ✅ Current | |
| **input-otp** | 1.4.2 | 1.4.2 | ✅ Current | |
| **embla-carousel-react** | 8.6.0 | 8.6.0 | ✅ Current | |
| **cmdk** | 1.1.1 | 1.1.1 | ✅ Current | |
| **vaul** | 1.1.2 | 1.1.2 | ✅ Current | |
| **sonner** | 2.0.7 | 2.0.7 | ✅ Current | |
| **react-day-picker** | 9.14.0 | 9.14.0 | ✅ Current | |
| **react-resizable-panels** | 4.10.0 | 4.10.0 | ✅ Current | |
| **next-themes** | 0.4.6 | 0.4.6 | ✅ Current | |

### Dev Dependencies

| Package | Installed | Latest (May 2026) | Behind | Notes |
|---------|-----------|-------------------|--------|-------|
| **typescript** | 6.0.3 | 6.0.3 | ✅ Current | |
| **vite** (via override) | 0.1.18 (@voidzero-dev/vite-plus-core) | 8.0.7 (official) | ⚠️ Fork | Using custom fork |
| **vitest** (via override) | 0.1.18 (@voidzero-dev/vite-plus-test) | 2.x (official) | ⚠️ Fork | Using custom fork |
| **@vitejs/plugin-react** | 6.0.1 | 6.0.1 | ✅ Current | |
| **@tailwindcss/postcss** | 4.2.2 | 4.2.4 | 🟡 Patch behind | |
| **@tanstack/router-plugin** | 1.167.22 | 1.167.33 | 🟡 Patch behind | |
| **@tanstack/react-router-devtools** | 1.166.13 | 1.169.1 | 🔴 Minor behind | |
| **playwright** | 1.59.1 | 1.59.1 | ✅ Current | |
| **@playwright/test** | 1.59.1 | 1.59.1 | ✅ Current | |
| **happy-dom** | 20.9.0 | 20.9.0 | ✅ Current | |
| **tailwindcss (mobile)** | 3.4.19 | 3.4.19 | ✅ Current | Mobile apps use v3 |
| **@babel/core** | 7.20.0 | 7.27.1 | 🔴 Minor behind | Mobile dev dep |
| **vitest (mobile)** | 4.1.3 | 4.1.3 | ✅ Current | Mobile dev dep |

---

## Go Dependencies — Version Comparison

| Module | Installed | Latest (May 2026) | Behind | Notes |
|--------|-----------|-------------------|--------|-------|
| **go version** | 1.24 (go.mod) / 1.26.0 (local) | 1.26.1 | 🟡 go.mod wrong | **Revert go.mod to 1.26** |
| **encore.dev** | v1.52.1 | v1.52.1 | ✅ Current | |
| **github.com/livekit/server-sdk-go/v2** | v2.16.2 | v2.16.3 | 🟡 Patch behind | |
| **github.com/redis/go-redis/v9** | v9.18.0 | v9.19.0 | 🟡 Patch behind | |
| **github.com/getsentry/sentry-go** | v0.45.1 | v0.46.1 | 🟡 Minor behind | |
| **github.com/gorilla/websocket** | v1.5.4-0.20250319132907-e064f32e3674 | v1.5.3 | ⚠️ Pseudo-version | Using pre-release commit; v1.5.3 is stable |
| **github.com/golang-jwt/jwt/v5** | v5.3.1 | v5.3.2 | 🟡 Patch behind | |
| **github.com/prometheus/client_golang** | v1.23.2 | v1.23.3 | 🟡 Patch behind | |
| **github.com/stretchr/testify** | v1.11.1 | v1.11.1 | ✅ Current | |
| **github.com/google/uuid** | v1.6.0 | v1.6.0 | ✅ Current | |
| **github.com/xuri/excelize/v2** | v2.10.1 | v2.10.1 | ✅ Current | |
| **golang.org/x/crypto** | v0.50.0 | v0.54.0 | 🟡 Minor behind | Crypto lib — consider updating |
| **golang.org/x/text** | v0.36.0 | v0.38.0 | 🟡 Minor behind | |
| **github.com/firebase/genkit/go** | v1.6.1 | v1.6.1 | ✅ Current | |
| **github.com/sony/gobreaker** | v1.0.0 | v1.0.0 | ✅ Current | |
| **github.com/pion/webrtc/v4** | v4.2.11 | v4.2.11 | ✅ Current | |

---

## Summary: Upgrade Priority

### 🔴 High Priority (Security or Breaking Risk)
1. **Revert Go version** — `go.mod` 1.24 → 1.26 (local has 1.26.0)
2. **Revert Dockerfile** — `golang:1.24-bookworm` → `golang:1.26-bookworm`
3. **Revert CI** — `go-version: "1.24"` → `"1.26"`
4. **@tanstack/react-router-devtools** — 1.166.13 → 1.169.1 (3 minors behind)
5. **react-native** — 0.83.0 → 0.85.2 (evaluate Expo SDK 56 upgrade)

### 🟡 Medium Priority (Patch Updates)
6. **pnpm** — 10.33.0 → 10.33.2
7. **@tanstack/react-router** — 1.168.23 → 1.169.1
8. **@tanstack/react-start** — 1.167.42 → 1.167.62
9. **@tanstack/react-query** — 5.99.2 → 5.100.9
10. **@tanstack/react-form** — 1.29.0 → 1.29.1
11. **@supabase/supabase-js** — 2.104.0 → 2.105.3
12. **tailwindcss** — 4.2.2 → 4.2.4
13. **tailwind-merge** — 3.5.0 → 3.6.0
14. **zod** — 4.3.6 → 4.4.3
15. **zustand** — 5.0.12 → 5.0.13
16. **Go deps** — livekit 2.16.2→2.16.3, redis 9.18.0→9.19.0, sentry-go 0.45.1→0.46.1, jwt 5.3.1→5.3.2, prometheus 1.23.2→1.23.3, golang.org/x/crypto 0.50.0→0.54.0

### 🟢 Low Priority (Info)
17. **@babel/core** (mobile) — 7.20.0 → 7.27.1
18. **@tanstack/router-plugin** — 1.167.22 → 1.167.33
19. **@tailwindcss/postcss** — 4.2.2 → 4.2.4

---

## Version Drift Heatmap

| Severity | Count | Packages |
|----------|-------|----------|
| 🔴 Major/Security | 3 | Go version, react-router-devtools, react-native |
| 🟡 Patch/Minor | 15 | TanStack suite, Supabase, Tailwind, Zod, Zustand, Go deps |
| ✅ Current | 35 | React, Valibot, Base UI, Phosphor, jspdf, etc. |
| ⚠️ Fork | 2 | vite, vitest (custom @voidzero-dev builds) |

---

## Key Insights

1. **The previous audit was time-shifted** — it treated May 2026 as if it were 2025. Go 1.26 and Node 25 both exist and are current.
2. **Most TanStack packages are 1-2 patches behind** — low risk, but staying current avoids known issues.
3. **react-router-devtools is 3 minors behind** — may miss debugging features or bug fixes.
4. **Custom Vite fork (@voidzero-dev)** — can't compare to upstream easily; verify if updates needed.
5. **Expo SDK 55 is current** — SDK 56 coming Q2 2026 with RN 0.85; plan upgrade path.

---

*Report generated via web search against npm registry, pkg.go.dev, and GitHub releases — May 2026.*