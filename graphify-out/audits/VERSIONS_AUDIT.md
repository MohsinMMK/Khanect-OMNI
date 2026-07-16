# Khanect OMNI — Complete Versions Audit

| Field | Value |
|-------|--------|
| **Generated** | 2026-07-16T07:30:37Z |
| **Git SHA (audit baseline)** | `01af8bf1` (`01af8bf1889ba386c3a460be6080744baa76f41b`) |
| **Method** | Local inventory (`scripts/audit-versions.mjs --json`) + 5 parallel subagents against official docs / GitHub Releases / npm registry |
| **Strict image audit** | **PASS** — no floating `:latest` tags under `infra/` |
| **Scope** | Direct critical pins (toolchain, web, mobile, Go backend, infra images). Not a full CVE/OSV scan or transitive tree dump. |
| **Remediation** | P0/P1 upgrades applied in working tree after this report (see § Remediations applied). |

---

## Remediations applied (post-audit)

Applied after the baseline inventory above (verify with `node scripts/audit-versions.mjs --strict`):

| Area | Change |
|------|--------|
| Node | `.nvmrc` / engines / CI / EAS: **25.x EOL → 24.18.0** Active LTS (`>=24.18.0`) |
| pnpm | **10.33.0 → 10.34.5** |
| Vite+ / Vitest | **0.2.1 / 4.1.9 → 0.2.4 / 4.1.10** (GHSA-p63j-vcc4-9vmv) |
| React Compiler | beta → **1.0.0** |
| Web clients | TanStack Start/Router, supabase-js/ssr, livekit-client/components |
| Infra | Gotenberg **8.34.0**, Redis **7.4.9-alpine**, OpenFGA **v1.18.1**, gotrue **v2.189.0**, postgrest **v14.12**, realtime **v2.102.3** |
| Verification | Web **113 files / 684 tests** green; packages typecheck; `audit-versions --strict` PASS |

**Ops note:** Supabase sidecar and OpenFGA image bumps are **manifest-only** until a staged cluster rollout (migrations / shadow-mode review).

---

## 1. Executive summary

**Overall:** Dependency hygiene is mixed. Application stacks (React 19.2, Expo 56, TanStack Start RC, Encore 1.57, Go 1.26) are modern and mostly on supported major lines. The largest risks are **Node 25 EOL**, a **Vitest critical security patch**, **outdated React Compiler beta pin**, **Supabase sidecar image drift**, and a **floating Gotenberg major tag**.

### Top risks (act first)

| Sev | Item | Pin | Issue |
|-----|------|-----|--------|
| **P0** | Node.js | 25.9.0 | **EOL** — odd Current never became LTS; production should use Active LTS (24.x) or Current 26.x |
| **P0** | Vitest | 4.1.9 | **GHSA-p63j-vcc4-9vmv** (Critical) — fixed in **4.1.10**; Vite+ 0.2.4 ships it |
| **P0** | React Compiler | `19.0.0-beta-…` | Stable **1.0.0** since 2025-10-07; `@vitejs/plugin-react@6` peers `^1.0.0` |
| **P0** | Gotenberg image | `gotenberg/gotenberg:8` | **Floating major-only tag** — non-reproducible deploys; pin `8.34.0` |
| **P1** | Supabase images | postgrest v12 / realtime v2.76 / gotrue v2.186 | Far behind official self-host tested set (postgrest **v14**, realtime **v2.102+**) |
| **P1** | OpenFGA | v1.14.2 | Latest **v1.18.1** — migration + shadow-mode smoke required |
| **P1** | `@supabase/supabase-js` | 2.108.2 | Latest **2.110.6**; `@supabase/ssr` peers `^2.110.5` |
| **P1** | LiveKit client | 2.19.2 | Latest **2.20.1**; components-react peers `^2.20.1` |

### Healthy / intentional

- **React web 19.2.7** — at npm latest for 19.2 line  
- **Mobile React 19.2.3 + RN 0.85.3 + Expo 56** — matches official SDK 56 matrix (web/mobile React skew is **expected**)  
- **Encore module `v1.57.5`** — at pkg.go.dev latest for the Go module  
- **No `:latest` app/infra tags** (except Gotenberg major float and intentional `sha-required` placeholders)  
- Workspace packages stay at **0.1.0** by policy; mobile store versions via EAS remote  

---

## 2. Inventory matrix

Status legend: `current` · `behind` · `ahead` · `intentional_pin` · `eol` · `unknown`

### 2.1 Toolchain

| Component | Pin | Source | Latest known | Status | Official refs |
|-----------|-----|--------|--------------|--------|---------------|
| Node.js | **25.9.0** | `.nvmrc`, engines `>=25` | Current **26.5.0** · Active LTS **24.18.0** · v25 **EOL** | **eol / behind** | [nodejs previous-releases](https://nodejs.org/en/about/previous-releases) · [endoflife nodejs](https://endoflife.date/nodejs) |
| pnpm | **10.33.0** | `packageManager` | **11.13.1** · latest 10.x **10.34.5** | **behind** | [pnpm releases](https://github.com/pnpm/pnpm/releases) · [security policy](https://github.com/pnpm/pnpm/security/policy) |
| Nx | **23.0.0** | root `package.json` | **23.1.0** | **behind** (minor) | [nx 23.1.0](https://github.com/nrwl/nx/releases/tag/23.1.0) · [nx changelog](https://nx.dev/changelog) |
| TypeScript | **^6.0.3** | root + packages | **7.0.2** latest · **6.0.3** tip of 6.x | **behind** major; **current** on 6.x | [TS 6.0 notes](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-6-0.html) · [npm typescript](https://www.npmjs.com/package/typescript) |
| Vite+ | **0.2.1** | root / web-vite | **0.2.4** | **behind** (security-related) | [vite-plus releases](https://github.com/voidzero-dev/vite-plus/releases/tag/v0.2.4) · [upgrade guide](https://viteplus.dev/guide/upgrade) |
| Vitest | **4.1.9** | `pnpm-workspace.yaml` override | **4.1.10** | **behind** (security) | [vitest 4.1.10](https://github.com/vitest-dev/vitest/releases/tag/v4.1.10) · [GHSA-p63j-vcc4-9vmv](https://github.com/vitest-dev/vitest/security/advisories/GHSA-p63j-vcc4-9vmv) |

### 2.2 Web (`apps/web-vite`, `packages/ui`)

| Component | Pin | Latest known | Status | Official refs |
|-----------|-----|--------------|--------|---------------|
| react / react-dom | ^**19.2.7** | **19.2.7** | **current** | [react.dev/versions](https://react.dev/versions) |
| @tanstack/react-router | **1.170.16** | **1.170.18** | **behind** | [tanstack router](https://tanstack.com/router) |
| @tanstack/react-start | **1.168.26** | **1.168.28** (RC) | **behind** | [Start overview](https://tanstack.com/start/latest/docs/framework/react/overview) |
| @tanstack/react-router-devtools | **1.167.0** | **1.167.0** | **current** (independent semver) | npm `@tanstack/react-router-devtools` |
| @tanstack/react-query | ^**5.101.0** | **5.101.2** | **current** (caret) | [Query v5](https://tanstack.com/query/v5/docs/framework/react/installation) |
| @tanstack/react-form | **1.33.0** | **1.33.2** | **behind** | [tanstack form](https://tanstack.com/form) |
| @tanstack/react-table | ^**8.21.3** | **8.21.3** | **current** | [tanstack table](https://tanstack.com/table) |
| @tanstack/react-virtual | **3.14.3** | **3.14.6** | **behind** | [tanstack virtual](https://tanstack.com/virtual) |
| @supabase/supabase-js | **2.108.2** | **2.110.6** | **behind** | [supabase-js](https://github.com/supabase/supabase-js) |
| @supabase/ssr | ^**0.12.0** | **0.12.3** | **current** range; **peer mismatch** vs js 2.108.2 | [supabase/ssr](https://github.com/supabase/ssr) |
| livekit-client | **2.19.2** | **2.20.1** | **behind** | [docs.livekit.io](https://docs.livekit.io) |
| @livekit/components-react | ^**2.9.21** | **2.9.23** | **current** range; peers livekit-client ^2.20.1 | [components-js](https://github.com/livekit/components-js) |
| shadcn CLI | **4.11.0** | **4.13.0** | **behind** | [CLI docs](https://ui.shadcn.com/docs/cli) |
| @base-ui/react | ^**1.6.0** | **1.6.0** | **current** | [base-ui.com](https://base-ui.com) |
| babel-plugin-react-compiler | **19.0.0-beta-ebf51a3-20250411** | **1.0.0** | **behind** (pre-stable) | [Compiler 1.0](https://react.dev/blog/2025/10/07/react-compiler-1) · [install](https://react.dev/learn/react-compiler/installation) |
| @vitejs/plugin-react | ^**6.0.2** | **6.0.3** | **current** (caret) | [plugin-react](https://github.com/vitejs/vite-plugin-react/tree/main/packages/plugin-react) |

### 2.3 Mobile (`apps/mobile-patient`, `apps/mobile-staff`)

| Component | Pin | Official SDK 56 / latest | Status | Official refs |
|-----------|-----|--------------------------|--------|---------------|
| expo | ~**56.0.12** | SDK 56 tip **56.0.16** · latest SDK **57.0.6** | **behind** patch on 56; one major behind latest SDK | [SDK 56](https://expo.dev/changelog/sdk-56) · [SDK 57](https://expo.dev/changelog/sdk-57) |
| react / react-dom | **19.2.3** | **19.2.3** (SDK 56 & 57) | **current** for Expo | [docs v56](https://docs.expo.dev/versions/v56.0.0/) |
| react-native | **0.85.3** | **0.85.3** (SDK 56); latest RN **0.86** (SDK 57) | **current** for 56 | [RN versions](https://reactnative.dev/versions) |
| expo-router | ~**56.2.11** | 56.x line | **current** line | [Router 55→56](https://docs.expo.dev/router/migrate/sdk-55-to-56/) |
| babel-preset-expo | **56.0.15** | 56.x | **current** line | Expo install matrix |

### 2.4 Backend Go (`services/backend/go.mod`)

| Component | Pin | Latest known | Status | Official refs |
|-----------|-----|--------------|--------|---------------|
| Go language | **1.26** | **1.26.5** patch · 1.27 not released | **current** major | [go release history](https://go.dev/doc/devel/release) · [go1.26](https://go.dev/doc/go1.26) |
| encore.dev (module) | **v1.57.5** | **v1.57.5** | **current** | [pkg.go.dev/encore.dev](https://pkg.go.dev/encore.dev?tab=versions) · [docs](https://encore.dev/docs/go) |
| Encore CLI | (install script) | **v1.57.9** | **CLI may lag** | [encore releases](https://github.com/encoredev/encore/releases) |
| genkit/go | **v1.9.0** | **v1.10.0** | **behind** | [pkg.go.dev genkit](https://pkg.go.dev/github.com/firebase/genkit/go?tab=versions) · [genkit.dev](https://genkit.dev/) |
| livekit/server-sdk-go/v2 | **v2.16.6** | **v2.18.1** | **behind** | [server-sdk-go](https://pkg.go.dev/github.com/livekit/server-sdk-go/v2?tab=versions) |
| livekit/protocol | **v1.46.4** | **v1.49.0** | **behind** | [protocol](https://pkg.go.dev/github.com/livekit/protocol?tab=versions) |
| sentry-go | **v0.47.0** | **v0.48.0** | **behind** | [sentry-go](https://pkg.go.dev/github.com/getsentry/sentry-go?tab=versions) |
| go-redis/v9 | **v9.20.1** | **v9.21.0** | **behind** | [go-redis](https://pkg.go.dev/github.com/redis/go-redis/v9?tab=versions) |
| jwt/v5 | **v5.3.1** | **v5.3.1** | **current** (GO-2025-3553 fixed ≥5.2.2) | [jwt/v5](https://pkg.go.dev/github.com/golang-jwt/jwt/v5?tab=versions) |
| client_golang | **v1.23.2** | **v1.23.2** | **current** | [client_golang](https://pkg.go.dev/github.com/prometheus/client_golang?tab=versions) |
| x/crypto | **v0.53.0** | **v0.54.0** | **behind** (SSH CVEs fixed ≥0.52.0 — pin OK) | [x/crypto](https://pkg.go.dev/golang.org/x/crypto?tab=versions) |

### 2.5 Infra images (`infra/k8s/**`)

| Image | Pin | Latest / recommended | Status | Risk |
|-------|-----|----------------------|--------|------|
| openfga/openfga | **v1.14.2** | **v1.18.1** | **behind** | Med–High — upgrade + model/store smoke ([releases](https://github.com/openfga/openfga/releases/latest)) |
| redis | **7.4.7-alpine** | **7.4.9-alpine** · major **8.8.0** | **behind** patch | Low if stay 7.4; 8.x is license decision ([Docker Hub redis](https://hub.docker.com/_/redis)) |
| gotenberg/gotenberg | **8** | **8.34.0** | **floating** | **High** reproducibility ([8.34.0](https://github.com/gotenberg/gotenberg/releases/latest)) |
| summerwind/actions-runner | **v2.323.0-ubuntu-22.04** | **v2.335.1-ubuntu-22.04** | **behind** | Med ([actions/runner](https://github.com/actions/runner/releases/latest)) |
| supabase/gotrue | **v2.186.0** | Self-host tested **v2.189.0** · GH tip **v2.193.0** | **behind** | Med — upgrade with stack ([self-host update](https://supabase.com/docs/guides/self-hosting/docker#updating)) |
| kong | **3.9.1** | OSS **3.9.3**; Supabase compose still **3.9.1** | **patch-behind** / intentional match | Low |
| postgrest/postgrest | **v12.2.12** | Self-host **v14.12** · GH **v14.15** | **major behind** | **High** if solo-upgrade ([PostgREST releases](https://github.com/PostgREST/postgrest/releases/latest)) |
| supabase/realtime | **v2.76.5** | Self-host **v2.102.3** · GH **v2.114.0** | **major lag** | **High** coordinated upgrade |
| backend / web-vite | **sha-required** | N/A | **intentional_pin** | Deploy workflows set git SHA |

---

## 3. Stack deep-dives

### 3.1 Toolchain

**Node 25 is the highest structural risk.** Official Node policy: production should use Active or Maintenance LTS only. Odd majors (through v25) were Current for ~6 months then EOL and **never enter LTS**. As of 2026-07-16:

- **25.x → EOL** (last patch 25.9.0)  
- **24.x Active LTS** (24.18.0) — security support through ~2028-04-30  
- **26.x Current** (26.5.0) — planned LTS Oct 2026  

`engines: node >=25` also **excludes** supported LTS lines 22/24 from the declared range.

**Vitest 4.1.9** is affected by **[GHSA-p63j-vcc4-9vmv](https://github.com/vitest-dev/vitest/security/advisories/GHSA-p63j-vcc4-9vmv)** (Critical — browser mode path confinement). Patched in **4.1.10**. Vite+ **0.2.4** bundles that fix; we are on **0.2.1**.

**pnpm 10.33.0** is still security-supported through 2027-04-30, but 11.x is the active line; at minimum patch to **10.34.5**. **Nx 23.0.0 → 23.1.0** is a small migrate (includes Expo SDK 56 tooling support and remote-cache path-traversal fix).

**TypeScript:** pin is tip of **6.x**. **7.0.2** is npm latest (native Go port era). Treat 6.0.3 as intentional until a dedicated TS7 migration.

### 3.2 Web

- React **19.2.7** is current.  
- **TanStack Start** remains RC; package versions for Start / Router / Devtools are **intentionally independent** (not the same number). Align app Router with Start’s declared Router dep (**1.170.18** with Start **1.168.28**).  
- Start `engines.node >= 22.12.0` is stricter than Router; consistent with leaving Node 25 but important if moving to 24 LTS (24 ≥ 22.12 is fine).  
- **React Compiler:** project still pins an April 2025 **beta** while official docs ship **1.0** since Oct 2025.  
- Peer traps if caret deps float: `@supabase/ssr` wants `supabase-js ^2.110.5`; `@livekit/components-react` wants `livekit-client ^2.20.1`.

### 3.3 Mobile

Pins match **Expo SDK 56** official matrix (RN **0.85**, React **19.2.3**). SDK 56 is **supported** (~1 year policy from May 2026 release); latest SDK is **57** (RN 0.86, React still 19.2.3).

**Web React 19.2.7 vs mobile 19.2.3 is expected.** Do not force-sync mobile React to web patches; use `npx expo install --fix` / `expo-doctor`.

Optional hygiene: `expo ~56.0.12` → latest **56.0.16** without jumping to 57.

### 3.4 Backend

Go **1.26** is a supported major; ensure CI/runtime use **go1.26.5** patch for stdlib security fixes. Encore **module** is current; CLI tip is **1.57.9**. LiveKit Go SDK/protocol are a few minors behind — upgrade together. JWT and Prometheus client are current. `x/crypto` v0.53.0 already includes May 2026 SSH fixes (≥0.52.0).

### 3.5 Infra

- **Gotenberg `:8`** is the only floating production image tag pattern (major-only). Pin patch.  
- **Supabase sidecars** lag official self-host compose set heavily on PostgREST and Realtime. Supabase docs warn: **individual image bumps are not guaranteed compatible** — prefer coordinated set upgrades.  
- **OpenFGA v1.14.2 → v1.18.1** is relevant to the shadow→enforce journey.  
- Redis: prefer **7.4.9-alpine** patch; **8.x** is a license (RSALv2/SSPL/AGPL) product decision.  
- `sha-required` for backend/web is correct per versioning policy.

---

## 4. Cross-cutting findings

| Finding | Assessment |
|---------|------------|
| React web **19.2.7** vs mobile **19.2.3** | **Intentional / expected** under Expo SDK pins |
| TypeScript **6** + React **19** + Expo **56** | Coherent modern stack; TS7 is a separate migration |
| TanStack Start / Router / Devtools version numbers differ | **Normal** — independent package versions; keep Router matched to Start’s dependency |
| React Compiler beta pin | **Stale channel** — stable 1.0 available |
| Workspace packages all **0.1.0** | **Policy** — not a drift bug |
| Mobile store versions | **EAS remote** — not package.json |
| Node engines `>=25` | Conflicts with LTS-first production guidance |
| CI Encore | Installs via `encore.dev/install.sh` (latest CLI) — may already exceed go.mod module patch |

---

## 5. Risk matrix

| Sev | Package / image | Why | Suggested action |
|-----|-----------------|-----|------------------|
| P0 | Node 25.9.0 | EOL, no security train | Move to **24.18.x Active LTS** (or deliberate **26.x** Current); relax engines to include LTS |
| P0 | Vitest 4.1.9 | Critical GHSA | Bump override to **4.1.10**; upgrade Vite+ to **0.2.4** |
| P0 | babel-plugin-react-compiler beta | Left stable 1.0 channel | Pin **1.0.0** exact; re-verify web build/tests |
| P0 | gotenberg:8 | Floating major tag | Pin **8.34.0** (+ digest if GitOps allows) |
| P1 | Supabase postgrest/realtime/gotrue | Far behind tested self-host set | Plan **coordinated** upgrade toward compose pins; migration + RLS smoke |
| P1 | OpenFGA v1.14.2 | Multiple minors behind | Upgrade toward **v1.18.1** with store/model + shadow log review |
| P1 | supabase-js 2.108.2 | Peer break risk with ssr | Bump to **2.110.6** with ssr **0.12.3** |
| P1 | livekit-client 2.19.2 | Peer with components-react | Bump to **2.20.1** + components **2.9.23** |
| P2 | TanStack Start/Router | 2 patches behind | Co-bump Start **1.168.28** + Router **1.170.18** |
| P2 | pnpm 10.33.0 | Patch + major available | Patch **10.34.5** now; plan **11.x** migrate |
| P2 | Nx 23.0.0 | Minor + security hygiene | `nx migrate 23.1.0` |
| P2 | Expo 56.0.12 | Patch lag; SDK 57 available | `expo install` to **56.0.16**; schedule SDK 57 |
| P2 | LiveKit / Genkit / Sentry Go | Feature/hygiene lag | Routine `go get` + tests |
| P2 | actions-runner v2.323 | Runner protocol lag | Stage **v2.335.1-ubuntu-22.04** on Hostinger |
| P3 | TypeScript 6.0.3 | Major 7 available | Hold until dedicated TS7 plan |
| P3 | Redis 7.4.7 | Patch only | **7.4.9-alpine**; defer 8.x |
| P3 | shadcn CLI 4.11 | Tooling only | Use `pnpm dlx shadcn@latest` as needed |
| — | encore.dev v1.57.5, jwt, client_golang, react 19.2.7, base-ui 1.6 | Current | Hold |
| — | backend/web `sha-required` | Deploy policy | Hold |

---

## 6. Recommended next steps (no auto-upgrade in this audit)

1. **Security sprint (low blast radius)**  
   - Vitest **4.1.10** + Vite+ **0.2.4**  
   - React Compiler **1.0.0**  
   - Gotenberg pin **8.34.0**  
   - Redis patch **7.4.9-alpine**  

2. **Platform support**  
   - Decide Node target: **24 LTS** (recommended for prod) vs **26 Current**  
   - Align `.nvmrc`, engines, CI, and Docker build images  

3. **Client peers**  
   - supabase-js + ssr co-bump  
   - livekit-client + components-react co-bump  
   - TanStack Start + Router co-bump  

4. **Infra coupling (higher risk)**  
   - Supabase sidecar set upgrade (auth / postgrest / realtime / kong as a unit)  
   - OpenFGA minor train with shadow-mode review  

5. **Optional**  
   - Expo 56 patch or SDK 57  
   - pnpm 11 migrate  
   - TypeScript 7 project  

Re-run after changes:

```bash
node scripts/audit-versions.mjs --strict
pnpm exec nx affected -t lint,typecheck,test,build --base=master
```

---

## 7. Appendix

### 7.1 Local inventory command

```bash
node scripts/audit-versions.mjs          # human
node scripts/audit-versions.mjs --json   # machine
node scripts/audit-versions.mjs --strict # fail on :latest
```

**Result at audit time:** strict **exit 0**; 11 infra images; 0 floating `:latest`.

### 7.2 Versioning policy (from audit script)

| Policy | Text |
|--------|------|
| workspaceSemver | All workspace packages remain at 0.1.0 until a release cut. |
| mobileStoreVersion | EAS `appVersionSource` is remote — store build numbers are not driven by package.json. |
| containerImages | Production deploy workflows set DOCR image tags to the git SHA at deploy time. |

### 7.3 Subagent research wave

| Agent | Scope | Outcome |
|-------|--------|---------|
| A | Toolchain (Node, pnpm, Nx, TS, Vite+, Vitest) | Node EOL + Vitest critical + Vite+ 0.2.4 |
| B | Web (React, TanStack, Supabase, LiveKit, shadcn, Compiler) | Compiler 1.0 + peer traps + Start/Router alignment |
| C | Mobile (Expo 56/57, RN, React pin skew) | Pins correct for SDK 56; SDK 57 optional |
| D | Backend Go (Encore, Genkit, LiveKit, Sentry, crypto) | Go 1.26 current; Encore module current; hygiene bumps |
| E | Infra images (OpenFGA, Redis, Supabase, Gotenberg, runners) | Floating Gotenberg; Supabase drift; OpenFGA lag |

### 7.4 Key official documentation index

| Topic | URL |
|-------|-----|
| Node release / LTS | https://nodejs.org/en/about/previous-releases |
| pnpm security policy | https://github.com/pnpm/pnpm/security/policy |
| Nx releases | https://github.com/nrwl/nx/releases |
| TypeScript 6.0 | https://www.typescriptlang.org/docs/handbook/release-notes/typescript-6-0.html |
| Vitest advisory | https://github.com/vitest-dev/vitest/security/advisories/GHSA-p63j-vcc4-9vmv |
| Vite+ releases | https://github.com/voidzero-dev/vite-plus/releases |
| React versions | https://react.dev/versions |
| React Compiler 1.0 | https://react.dev/blog/2025/10/07/react-compiler-1 |
| TanStack Start | https://tanstack.com/start/latest/docs/framework/react/overview |
| Expo SDK 56 / 57 | https://expo.dev/changelog/sdk-56 · https://expo.dev/changelog/sdk-57 |
| Go releases | https://go.dev/doc/devel/release |
| Encore Go docs | https://encore.dev/docs/go |
| Supabase self-host update | https://supabase.com/docs/guides/self-hosting/docker#updating |
| OpenFGA releases | https://github.com/openfga/openfga/releases |
| Gotenberg releases | https://github.com/gotenberg/gotenberg/releases |
| Redis Docker | https://hub.docker.com/_/redis |

### 7.5 Out of scope

- Applying upgrades or lockfile changes  
- Full Dependabot/OSV CVE sweep beyond versions called out by official advisories in this pass  
- Transitive dependency tree dump  
- Production deploy of any image bump  

---

*Report path: `graphify-out/audits/VERSIONS_AUDIT.md`. Re-generate after major upgrades. Prefer official sources over this snapshot when making upgrade decisions months later.*
