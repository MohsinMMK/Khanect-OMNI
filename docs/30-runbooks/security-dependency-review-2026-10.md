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

The source symbol scan before patching found called vulnerabilities in `golang.org/x/net 0.56.0`, `go.opentelemetry.io/otel/sdk 1.44.0`, `google.golang.org/grpc 1.82.1`, and the scanner selected Go 1.27.1 standard library. Compatible published module fixes are 0.60.0, 1.45.0, 1.83.1. The official Go database lists stdlib fixes in Go 1.26.9 / 1.27.2. Encore 1.57.5 bundles Go 1.26.3-encore; setup-go alone does not replace it. The official Encore 1.27.2 fork passed schema compilation and full tests with CLI 1.57.5 in CI 37997706472 at 2a6b6c97; final library selections passed exact-head CI 38000106278 at b5bd8ba8313f32084a465da603db77da07ae7e6b.

Encore 1.57.5 official `docker.Image` is `encoredotdev/postgres:18`. Both prior backend job logs show image-pull exit 1 without underlying Docker stderr; graph parsing and source compilation passed, full tests and Govuln were skipped. Published registry manifest supports linux amd64 / arm64. Local official pull succeeded (digest `sha256:bfc353a9a5ba5444c23ac1bb07eac786d8e3863cae5f9f02f009953e4649280b`). **The hosted-runner root cause is still unproven.** Explicit same-image preflight now exposes Docker errors before Encore; no alternate image, registry/auth bypass, or speculative retry was added.

The checksum-verified official Encore fork 1.27.2 is selected before daemon startup in CI, OpenAPI generation, and conditional fresh production backend builds. Existing-image promotion is unchanged; no workflow deployment was invoked. The Encore 1.57.5 / fork 1.27.2 pairing passed schema compilation and full backend tests in CI 37997706472 at 2a6b6c97. The production fresh artifact build is wired to the same fork. A PR-only production-shape artifact check is described below; no deployment workflow was invoked. The admin-only OpenFGA publication Job source now uses verified published `golang:1.26.9-alpine`; the Job and model publication were not run.

Local validation: 20 maintenance regression tests passed; Vite+ 0.2.9 lint and 4 focused auth classification tests passed; final Encore auth regression passed (including active/revoked/outage and the real HTTP 503 serialization check). Metro 0.84.5 parsed all 6 committed patient/staff PNG assets and synthetic SVG/malformed-input fixtures. The high-advisory gate fails on exactly the 2 residual unpublished fixes above. A first full backend run mixed pre-correction middleware with the stronger test during development and failed; it is not final full-suite validation. Completed fresh full-suite/scanner and hosted-runner results belong in the PR validation summary.

## Noncalled Go advisory review

Completed CI [37997706472](https://github.com/MohsinMMK/Khanect-Omni-Health/actions/runs/37997706472) at `2a6b6c97ff27af977b114c322801f5427113d605` passed the official fork install (Go 1.27.2-encore), same PostgreSQL image pull, schema checks, full backend tests, and Govuln with **0 called vulnerabilities**. Frontend/version/UI/E2E checks passed; only the 2-high JavaScript gate failed. The historical image-pull cause remains unproven, although the gate recovered. A completed local package-level inventory independently identified the four noncalled advisories; JSON scanner exit 0 alone is not a clean result.

|Advisory|Affected dependency/path at that head|Reachability|Scoped disposition|
|---|---|---|---|
|[GO-2026-5841](https://pkg.go.dev/vuln/GO-2026-5841)|compress 1.18.6 / s2.NewDict|Required module only; s2 package not imported|Update to security-only 1.18.7; maintainer overflow regression passed|
|[GO-2026-6443](https://pkg.go.dev/vuln/GO-2026-6443)|gRPC 1.83.1 / internal/transport missing host/authority|Package imported; vulnerable symbols not called|Update to supported 1.83.2 patch|
|[GO-2026-6094](https://pkg.go.dev/vuln/GO-2026-6094)|CEL 0.28.1 / ext.NativeTypes, ParseStructTag exposes JSON-omitted fields|Package imported; vulnerable symbols not called|Update to 0.30.0 with maintained protovalidate 1.3.0 integration|
|[GO-2026-5932](https://pkg.go.dev/vuln/GO-2026-5932)|x/crypto 0.57.0 / unmaintained OpenPGP packages|Required module only; affected packages not imported|No patched release; retain module for unrelated safe packages, do not introduce OpenPGP usage|

CEL 0.30 extends the Program interface and adds expression/AST bounds; the old protovalidate 1.2 test mocks failed to compile. The maintained 1.3 release explicitly supports CEL 0.30, supplies the new interface implementation, and keeps public New/Validator/Validate APIs. This pair also enables native standard-rule evaluation with CEL fallback. The focused downstream validator suite and full backend checks in exact-head CI 38000106278 passed for the final library selections; the dependency audit still failed on the two known JavaScript highs. These bounds limit rule expression nodes/depth, not ordinary input text field length.

The interrupted local full symbol scans have no completed clean result and are labeled incomplete outside the repository. The completed cloud symbol scan above and completed lightweight local package inventory are the evidence. No duplicate full Mac suite was rerun after the cloud pass.

After the supported library updates, the completed package-level scan reports only GO-2026-5932 in the required x/crypto module; all affected OpenPGP packages remain unimported. The maintained validator/native-rule/registry tests passed, as did the compression crafted-dictionary regression and 20 maintenance checks. Final exact-head cloud validation is tracked in the PR.


## Production artifact verification and serving-image boundary

The PR-only `Backend production-shape artifact` job runs after backend tests on an isolated GitHub runner. It checks out the reviewed PR head, installs CLI 1.57.5 and the same checksum-verified official fork, and runs the production command `encore build docker --config CONFIG IMAGE` with the same default scratch base, Linux/amd64 target and static monolith compilation. It has no deployment environment, secret references, Encore login, registry credentials, pushes or deployment commands.

The first artifact attempt at 513b8408 stopped at the resource-drift check before compilation: the production template lacked the source-declared `compliance`, `engagement`, `fulfillment`, `mobile` and `referrals` databases. Their declarations now use the existing `encore_backend` user/password placeholder and connection-limit pattern. A regression checks current source requirements against the real template. This is source configuration only: database existence, grants, schema state and server connection budget remain a release prerequisite. The template totals 310 maximum / 77 minimum pool connections per replica across 16 databases (two declared replicas could total 620 / 154); these are configured ceilings/floors, not observed usage. The checked-in CloudNativePG manifest declares `max_connections: 100`, so the two-replica minimum exceeds that source limit and must be reconciled with actual pool behavior/serving configuration before release. No production database/migration operation was executed.

The second attempt at a7fcb949 successfully exported the Docker image; inspection then rejected the dropped `database` property. Pinned [Encore SQLDatabase source](https://github.com/encoredev/encore/blob/v1.57.5/runtimes/go/appruntime/exported/config/infra/config.go#L485) defines the supported JSON `name` property. Its [runtime conversion](https://github.com/encoredev/encore/blob/v1.57.5/runtimes/go/appruntime/exported/config/parse.go#L243) sets `EncoreName` to `db.Name` or the map key and `DatabaseName` to the map key. Since every template value equals its map key, the old ignored property still fell back to the intended mapping: this finding does **not** prove misrouting or a runtime outage. The source now uses supported `name` with identical values, and a regression rejects the silently ignored legacy property. No database was renamed.

The fixture is derived directly from `infra-config.production.json`. It preserves production environment metadata, every database/cache/secret name, usernames, connection limits and Redis ACL structure; only endpoint hosts and credential placeholder values are replaced with `.invalid` addresses and explicit nonsecret literals. New unknown placeholders fail validation. Both the production template and derived fixture pass the repository resource-drift check, and Encore validates its own full schema/resource requirements during export. This exercises production service configuration selection and config embedding, not live credential resolution.

The application is never started. The verifier creates a stopped Docker container with network disabled, copies its compiled monolith binary and embedded config, checks `go version -m` for `go1.27.2-encore`, uses the image's own parser metadata to verify every resource/secret required by hosted services retains its exact fixture value, records image ID/source head and explicitly pruned unused resource names, then removes the stopped container. Regression fixtures reject stock vulnerable compiler output and embedded config drift while proving cleanup without a start operation. The image stays in the disposable runner; it is neither published nor promoted. Actual exact-head outcome/evidence is recorded in the PR validation summary.

At 2d1d4031, the image exported and compiler/SQL assertions passed, but the original verifier incorrectly required the unused `security` Redis configuration to survive export. Pinned [exporter source](https://github.com/encoredev/encore/blob/v1.57.5/cli/daemon/export/infra_config.go#L202) intentionally prunes cache resources without keyspaces in hosted services (and unused secrets). The backend declares no Encore cache cluster/keyspace; its raw go-redis wrapper has no production constructor call. No Redis wiring was introduced. The verifier now reads the image's [official parser metadata](https://github.com/encoredev/encore/blob/v1.57.5/proto/encore/parser/meta/v1/meta.proto) to model that exact pruning behavior. Required databases, caches and secrets remain strict, including dummy endpoint/credential values. Regressions accept proven unused-cache pruning but reject missing required caches/secrets and changed credentials; malformed metadata fails closed. Runtime Redis connectivity/configuration remains unverified.

This verifies the production **build path with nonsecret values**. Real secrets, environment substitution, database/provider connectivity, runtime initialization, image push, cluster rollout and serving behavior remain untested. It is not a production-ready or deployment approval gate override; the two JavaScript high advisories and identity/session decisions still block release.

No existing authenticated infrastructure route is available in this execution environment: `kubectl config current-context` returns `current-context is not set`; `doctl` is absent; no DigitalOcean/Kubernetes connector is exposed. No kubeconfig/token/credential was retrieved and no new access was configured. To establish the current backend image with an **already authorized read-only cluster context**, the missing queries are:

```sh
kubectl -n apps-production get deployment backend -o jsonpath='{.spec.template.spec.containers[?(@.name=="backend")].image}'
kubectl -n apps-production get pods -l app.kubernetes.io/name=backend -o jsonpath='{range .items[*]}{.metadata.name}{"\t"}{range .status.containerStatuses[?(@.name=="backend")]}{.image}{"\t"}{.imageID}{end}{"\n"}{end}'
```

These queries return only workload identifiers and container image references/digests, without patient records or secret values. Until an existing authorized connection can execute them, the current serving artifact/revision remains unverified. Historical GitHub workflow source SHAs and image-promotion successes do not prove the currently running digest.
