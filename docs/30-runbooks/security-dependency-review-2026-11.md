# November 2026 dependency maintenance evidence

Base: integration of the coss UI stack (`feat/coss-schedule`) with `codex/security-maintenance-20261010`. After that merge, `pnpm audit --audit-level high` reported **29 high/critical** records and `govulncheck` reported 8 called vulnerabilities. Final state: **0 unexpected high/critical** (one patched exception, below), **0 called Go vulnerabilities**.

## npm

|Package|Advisory|Exposure|Remediation|
|---|---|---|---|
|@tanstack/react-start, start-server-core|GHSA-qx66-fv34-fjm8 (critical)|production web server|react-start 1.169.4 / start-server-core 1.169.45, react-router 1.170.46|
|seroval|GHSA-97r2-qh9m-474h, GHSA-wp97-x4hv-qvhp, GHSA-7rv5-mrxv-xcr9|production web SSR serialization|1.8.2 (`seroval@<1.8.0` converged so seroval-plugins 1.8 resolves)|
|vite-plus, vite|GHSA-587h-7wmj-h5pm|development server|Vite+ 1.7.0 (core 8.3.8000, Vitest 5.1.0); bare Vite 8.2.6|
|happy-dom|GHSA-834v-8h66-3h79, GHSA-c8p4-j97h-3vg8|test environment|21.0.4|
|zod|GHSA-mrhx-c7xc-m3w5|apps ^4.6.7; zod 3 came only from dev CLIs|`@tanstack/cli` removed (unused); shadcn 4.23.0; Expo CLI 57.0.34 (expo ~57.0.33)|
|node-forge|8 advisories|Expo CLI code signing (development/build)|override 1.4.3 (resolves the October residual)|
|undici|4 advisories|test jsdom, shadcn CLI|7.30.2|
|follow-redirects|3 advisories|axios (OpenFGA SDK, Nx)|1.16.3|
|@modelcontextprotocol/sdk|2 advisories|shadcn development CLI|1.32.2|
|body-parser|GHSA-27r3-jxmh-p828|shadcn development CLI|2.4.0|
|decode-uri-component|GHSA-qr28-fpjm-wq7f|**mobile runtime** via expo-router → query-string@7|reviewed pnpm patch (below)|

All new versions satisfy `minimumReleaseAge`; no `minimumReleaseAgeExclude` entries were added.

### Patched exception: decode-uri-component@0.2.2

Upstream fixed the quadratic per-run `RegExp` replacement only in 0.5.1, which is ESM-only. `query-string@7` (required by every expo-router 57.x release) `require()`s it, so an override would break routing at runtime. `patches/decode-uri-component@0.2.2.patch` backports the 0.5.1 single-pass decoder into the 0.2.2 CommonJS module and keeps 0.2.2's exported contract (including `+` → space).

`pnpm audit` matches by version and cannot see patches, so the GHSA is listed in `PATCHED_HIGH_CRITICAL_EXCEPTIONS` in `scripts/audit-dependencies.mjs`. `scripts/audit-dependencies.test.mjs` fails unless the patch is registered in `patchedDependencies` and references the GHSA. It also resolves the module exactly as expo-router does and asserts 0.2.2-compatible output plus linear-time decoding of a hostile input that overflows the stack on unpatched 0.2.2. The exception is exact: when expo-router moves off `query-string@7`, the gate fails until the entry is removed.

## Go

|Finding|Remediation|
|---|---|
|excelize GO-2026-6674/6676/6677/6680/6684/6688 (billing XLSX export)|v2.11.1|
|net/http GO-2026-6859, crypto/x509 GO-2026-6809 (stdlib)|CI/scanner Go 1.26.11; OpenFGA publish job `golang:1.26.11-alpine`|

Encore builds use the checksum-verified official fork **encore-go1.27.3** (fixes GO-2026-6809). GO-2026-6859 (HTTP/1 server crash, `MaxBytesReader` header race) is fixed in Go 1.27.4, for which Encore has not yet published a fork. **Residual:** move `scripts/ci/prepare-encore-go.sh` to `encore-go1.27.4` once it is released.
