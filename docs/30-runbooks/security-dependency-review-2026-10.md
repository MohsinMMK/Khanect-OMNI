# October 2026 dependency maintenance evidence

Reviewed branch based on master `ec69db73bf07abe80bbba3001114cfe90a1377c7`; first maintenance commit `907a2ff76bea03045e2dac784ebb840e2093904d`. No production changes or live records were accessed.

The original audit reported 41 high / 5 critical. After the first patch it reported 40 high / 0 critical. This second review accounts for every one of those 40 high records (38 unique GHSAs), including duplicate advisory records for brace-expansion major lines. Latest lockfile audit reports **2 high, 0 critical, 25 moderate, 9 low**. Runtime classification follows importer/code paths, because Expo tooling declared under dependencies is not equivalent to deployed application code. Each exact reported advisory path is retained in the companion JSON.

|Package|High records|Exposure in this repository|Supported remediation|Status|
|---|---:|---|---|---|
|vite|1|development/test HTTP server|Vite+ / core 0.2.9; bare Vite 8.2.1|Absent from latest audit|
|browserslist|2|mobile build/transpilation|4.28.7|Absent from latest audit|
|fast-uri|5|development OpenFGA schema/shadcn CLI|3.1.8|Absent from latest audit|
|@xmldom/xmldom|8|mobile build plist parsing|0.8.15|Absent from latest audit|
|js-yaml|1|mobile build xcpretty|4.3.2|Absent from latest audit|
|smol-toml|1|Nx development configuration|1.7.1|Absent from latest audit|
|image-size|2|mobile build Metro asset parsing|removed by aligned Metro 0.84.5|Absent from latest audit|
|undici|2|test jsdom and shadcn CLI|7.29.1|Absent from latest audit|
|brace-expansion|4|development/build globs|2.1.7 and 5.0.12|Absent from latest audit|
|axios|7|production server OpenFGA SDK; also Nx development|1.20.0|Absent from latest audit|
|node-forge|1|Expo development/update code signing; signing input is security sensitive|No published patched version (1.4.1 registry 404)|Unresolved; gate fails|
|braces|1|development watchers and Metro build globs|No published patched version (3.0.4 registry 404)|Unresolved; gate fails|
|source-map-js|1|development/build CSS source maps|1.2.2|Absent from latest audit|
|nx|2|development task orchestration|23.1.2|Absent from latest audit|
|compression|1|Expo development server|1.8.2|Absent from latest audit|
|@modelcontextprotocol/sdk|1|shadcn development CLI|1.31.0|Absent from latest audit|

## Residual gates

- [node-forge GHSA-86w9-cpqp-85rv](https://github.com/advisories/GHSA-86w9-cpqp-85rv): RSA signature verification accepts nested DigestInfo algorithm structures. Public registry has no 1.4.1; official advisory has no patched release. Upstream PR #1152 is unmerged. No unreviewed fork was substituted. Expo CLI code-signing use requires a supported patch or independently reviewed maintained backport.
- [braces GHSA-vfj7-8cjw-p6xm](https://github.com/advisories/GHSA-vfj7-8cjw-p6xm): deep nested input can exhaust recursive processing. Public registry has no 3.0.4; official advisory has no patched release. Avoid untrusted glob patterns pending a supported patch or reviewed backport.

No new exceptions were added. All three former image-size/Vite exceptions were removed; the gate rejects every high or critical advisory. Lower severities remain visible in the full audit and require a separate scoped maintenance pass.

## Backend/toolchain evidence

The source symbol scan before patching found called vulnerabilities in `golang.org/x/net 0.56.0`, `go.opentelemetry.io/otel/sdk 1.44.0`, `google.golang.org/grpc 1.82.1`, and the scanner selected Go 1.27.1 standard library. Compatible published module fixes are 0.60.0, 1.45.0, 1.83.1. The official Go database lists stdlib fixes in Go 1.26.9 / 1.27.2. Encore 1.57.5 bundles Go 1.26.3-encore; setup-go alone does not replace it. A clean-runner official Encore fork must pass compilation/tests before release.

Encore 1.57.5 official `docker.Image` is `encoredotdev/postgres:18`. Both prior backend job logs show image-pull exit 1 without underlying Docker stderr; graph parsing and source compilation passed, full tests and Govuln were skipped. Published registry manifest supports linux amd64 / arm64. Local official pull succeeded (digest `sha256:bfc353a9a5ba5444c23ac1bb07eac786d8e3863cae5f9f02f009953e4649280b`). **The hosted-runner root cause is still unproven.** Explicit same-image preflight now exposes Docker errors before Encore; no alternate image, registry/auth bypass, or speculative retry was added.

The checksum-verified official Encore fork 1.27.2 is selected before daemon startup in CI, OpenAPI generation, and conditional fresh production backend builds. Existing-image promotion is unchanged; no workflow deployment was invoked. Static hook signatures match Encore 1.57.5, but clean-runner compilation/tests remain the pairing compatibility gate. The admin-only OpenFGA publication Job source now uses verified published `golang:1.26.9-alpine`; the Job and model publication were not run.

Local validation: 20 maintenance regression tests passed; Vite+ 0.2.9 lint and 4 focused auth classification tests passed; final Encore auth regression passed (including active/revoked/outage and the real HTTP 503 serialization check). Metro 0.84.5 parsed all 6 committed patient/staff PNG assets and synthetic SVG/malformed-input fixtures. The high-advisory gate fails on exactly the 2 residual unpublished fixes above. A first full backend run mixed pre-correction middleware with the stronger test during development and failed; it is not final full-suite validation. Completed fresh full-suite/scanner and hosted-runner results belong in the PR validation summary.
