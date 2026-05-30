# Dependency Audit — 2026-05-30

Scope: full Khanect OMNI repo dependency surface: Node/pnpm workspaces, Expo mobile apps, Go backend, Terraform, Kubernetes/Docker images, GitHub Actions, CI scripts.

Method: pi subagents ran four parallel read-only audits: JS/web/packages, mobile/Expo, Go backend, infra/supply-chain.

## Executive Summary

- Critical/high npm vulnerabilities: **0** (`pnpm audit --audit-level high`, prod + all deps).
- Go vulnerability status: **not verified** because `govulncheck` missing (`go: no such tool "govulncheck"`).
- Expo SDK 55/RN 0.83 alignment: **healthy** for both mobile apps (`expo install --check` passed).
- Go module hygiene: **healthy** (`go mod verify` passed, `go mod tidy -diff` clean, `go list ./...` passed).
- Biggest risk: **supply-chain mutability**, not package CVEs: GitHub Actions tags, mutable container tags, `curl | bash`, runtime npm install in CronJob.

## Priority 0 — Fix Before Production Changes

1. **Pin GitHub Actions to commit SHAs**
   - Files: `.github/workflows/*.yaml`, `.github/workflows/openapi-check.yml`
   - Current: `actions/checkout@v4/v5`, `actions/setup-node@v4/v5`, `actions/setup-go@v5`, `pnpm/action-setup@v4`, `expo/expo-github-action@v8`
   - Risk: tag retarget/compromised action runs arbitrary CI/deploy code.
   - Fix: use 40-char SHAs; manage updates via Renovate/Dependabot.

2. **Replace mutable production image tags with digests/SHA tags**
   - Files: `infra/k8s/base/deployments.yaml`, production overlays, `infra/k8s/web-vite/overlays/production/kustomization.yaml`, `infra/k8s/ci/actions-runner.yaml`
   - Current examples: `:latest`, `:production`, `summerwind/actions-runner:latest`, `gotenberg/gotenberg:8`, `node:*alpine`, `golang:*alpine`
   - Fix: deploy `image@sha256:...` or immutable commit SHA tags.

3. **Remove unverified installer scripts in CI/deploy**
   - Files: `.github/workflows/ci.yaml`, `.github/workflows/deploy-production.yaml`, `.github/workflows/openapi-check.yml`, `.github/workflows/mobile-e2e.yaml`
   - Current: `curl ... | bash`, `kubectl` from `stable.txt`, kustomize from `master` installer.
   - Fix: pin exact versions; verify SHA256/SLSA/cosign; avoid `master` scripts.

4. **Run Go vulnerability scan**
   - Missing: `govulncheck`
   - Command after install: `cd services/backend && govulncheck ./...`
   - Gate release on reachable high/critical findings.

## Priority 1 — Dependency Cleanup

### JS/Web/Packages

No high/critical npm vulns. Main cleanup:

- Align React devDeps:
  - `packages/shared/package.json`: `react`/`react-dom` devDeps `19.2.0`
  - Web/UI use `19.2.6`
  - Action: bump shared devDeps to `19.2.6` if mobile tests pass.
- Align Valibot:
  - `apps/web-vite`: `^1.4.0`
  - `packages/data-layer`, `packages/shared`: `^1.4.1`
  - Action: bump web to `^1.4.1`.
- TanStack stack skew:
  - `@tanstack/react-router`, `@tanstack/react-start`, `@tanstack/router-plugin`, devtools, plugin core patch-skew.
  - Action: upgrade together only.
- Vite+ pre-1.0 toolchain:
  - `vite-plus`, `@voidzero-dev/vite-plus-core`, `@voidzero-dev/vite-plus-test` `0.1.22 -> 0.1.23`
  - Action: upgrade as bundle through `vp`, run web verification.
- TypeScript split:
  - Most packages: `6.0.3`
  - `packages/shared`: `5.9.3`
  - Action: decide policy: migrate shared to TS 6 with mobile validation, or document Expo/RN constraint.

Safe patch/minor candidates:

- `apps/web-vite`: TanStack patch set, Vite+ patch set, `date-fns 4.1.0 -> 4.4.0`, `livekit-client 2.19.0 -> 2.19.1`, `valibot 1.4.0 -> 1.4.1`
- `packages/ui`: `date-fns 4.1.0 -> 4.4.0`, `react-resizable-panels 4.11.0 -> 4.11.2`, `jsdom 29.0.2 -> 29.1.1`

### Mobile / Expo

Expo SDK 55 healthy. Do not piecemeal-upgrade SDK 56/RN 0.85.

Cleanup:

- `apps/mobile-patient/package.json`: `zod ^3.24.0`
- `packages/api-client`, `packages/shared`: `zod ^4.4.3`
- Action: migrate patient to zod 4 or isolate v3 need.

Version/spec mismatches:

- `phosphor-react-native`: patient `^3.0.6`, staff `3.0.6`
- `react-native-web`: patient dependency `^0.21.2`, staff devDependency `0.21.2`
- `react-test-renderer`: patient `^19.2.0`, staff `19.2.0`

Native duplicate risk:

- `react-native-gesture-handler`: patient direct `~2.30.0`; staff transitive shows `3.0.0`
- `react-native-svg`: patient direct `15.15.3`; staff transitive `15.15.4`
- `react-native-is-edge-to-edge`: transitive `1.2.1` and `1.3.1`

Actions:

1. Add `expo-doctor` to local/CI audit path.
2. Use `expo install` for native modules.
3. Treat SDK 56/RN 0.85 as planned migration.

### Go Backend

Healthy module state:

- Go `1.26.3`
- `encore.dev v1.57.5` matches Encore CLI `v1.57.5`
- `go mod verify`: pass
- `go mod tidy -diff`: clean
- `go list -mod=readonly ./...`: pass, 28 packages

Direct updates:

- `github.com/go-playground/validator/v10 v10.30.2 -> v10.30.3`
- `github.com/pion/opus` pseudo update available

Security/runtime-adjacent indirect updates:

- `github.com/livekit/mediatransportutil`
- `github.com/pion/ice/v4 4.2.5 -> 4.2.6`
- `github.com/pion/srtp/v3 3.0.10 -> 3.0.11`
- `github.com/pion/transport/v4 4.0.1 -> 4.0.2`
- `github.com/pion/turn/v5 5.0.4 -> 5.0.5`
- `google.golang.org/grpc 1.80.0 -> 1.81.1`

Deprecated modules in graph:

- `github.com/golang/protobuf v1.5.4` — upstream chain; prefer `google.golang.org/protobuf`
- `go.mongodb.org/mongo-driver v1.14.0` — `go mod why` says app does not need it; likely transitive/test residue

Action: patch LiveKit/Pion/GRPC as coordinated bundle; validate TURN/voice paths.

## Priority 2 — Infra Hardening

- Terraform provider constraints:
  - `infra/terraform/main.tf`: `digitalocean >= 2.34.0`
  - Lock resolves `2.79.0`
  - Fix: bound provider, e.g. `~> 2.79`; bound Terraform, e.g. `>= 1.6, < 2.0`.
- Runtime npm install:
  - `scripts/openfga/tuple-sync-cronjob.yaml` runs `npm init` + `npm install @supabase/supabase-js@2`
  - Fix: prebuild pinned image with lockfile; no live registry install at runtime.
- Go job toolchain:
  - `scripts/openfga/publish-model-job.yaml` uses `golang:1.23-alpine`, `GOTOOLCHAIN=auto`
  - Fix: prebuild pinned image; avoid runtime toolchain download.
- Node version drift:
  - Repo: Node `25.9.0` / engine `>=25`
  - CI web: `25`
  - Docker: `node:25-alpine`
  - mobile-e2e: `20`
  - EAS: `22`
  - Fix: standardize or document per-surface exceptions.

## Verification Commands Run By Subagents

JS/web:

```bash
pnpm audit --audit-level high --json
pnpm audit --prod --audit-level high --json
pnpm outdated -r --format json
pnpm why react --recursive
pnpm why vite --recursive
pnpm why @tanstack/react-router --recursive
```

Mobile:

```bash
pnpm --dir apps/mobile-patient exec expo install --check
pnpm --dir apps/mobile-staff exec expo install --check
pnpm audit --prod --json
pnpm outdated --recursive --format json
```

Go:

```bash
cd services/backend && go list -mod=readonly -m -u -json all
cd services/backend && go mod verify
cd services/backend && go mod tidy -diff
cd services/backend && go list -mod=readonly ./...
cd services/backend && go tool govulncheck ./...
cd services/backend && encore check
```

Notes:

- `expo-doctor` unavailable via direct `pnpm exec`.
- `govulncheck` unavailable.
- `encore check` failed only because Docker daemon not running: `Creating PostgreSQL database cluster failed: The docker daemon is not running. Start it first.`

## Recommended Remediation Order

1. Supply-chain pinning: Actions SHAs, image digests, no `curl | bash`.
2. Add missing audit tools: `govulncheck`, `expo-doctor` path.
3. Safe JS patches: TanStack, Vite+, LiveKit client, Valibot, UI test deps.
4. Mobile cleanup: zod v3/v4 split, patient/staff spec alignment, native duplicate review.
5. Go patch bundle: validator + LiveKit/Pion/GRPC bundle with voice/TURN smoke tests.
6. Terraform/toolchain constraints: provider bounds, Node/Go version standardization.

## Post-Fix Verification

```bash
pnpm audit --prod --audit-level high
pnpm nx run-many -t lint,typecheck,test --all
cd apps/web-vite && pnpm run check:web-vite:vp
pnpm --dir apps/mobile-patient exec expo install --check
pnpm --dir apps/mobile-staff exec expo install --check
cd services/backend && go mod verify && go test ./...
cd services/backend && govulncheck ./...
```
