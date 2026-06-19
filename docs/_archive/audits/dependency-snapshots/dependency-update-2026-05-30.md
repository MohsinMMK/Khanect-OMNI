# Dependency Update — 2026-05-30

Scope: official-version dependency update after pi subagent research.

## Sources Used

Subagents checked official docs/release sources:

- npm registry latest metadata for TanStack, Vite+, React, TypeScript, Nx, LiveKit client, date-fns, Valibot, jsdom.
- Expo docs: SDK reference, SDK 55/56 release notes, bundled native modules, `expo install --check`, `expo-doctor`.
- pkg.go.dev / Go docs: Encore, Genkit, LiveKit Go SDK/protocol/media-sdk, Pion, gRPC, validator, govulncheck.
- GitHub/Docker/Terraform/Kubernetes official docs: Actions SHA pinning, image digest guidance, Terraform provider constraints, kubectl checksum install, kustomize release assets.

## Updated

### JS / Web

- `@tanstack/react-form`: `1.32.0 -> 1.33.0`
- `@tanstack/react-router`: `1.170.8 -> 1.170.10`
- `@tanstack/react-start`: `1.168.14 -> 1.168.18`
- `@tanstack/router-plugin`: `1.168.11 -> 1.168.13`
- `@tanstack/react-virtual`: `3.13.24 -> 3.13.26`
- `vite-plus`, `@voidzero-dev/vite-plus-core`, `@voidzero-dev/vite-plus-test`, `vite` alias: `0.1.22 -> 0.1.23`
- `livekit-client`: `2.19.0 -> 2.19.1`
- `date-fns`: `^4.1.0 -> ^4.4.0`
- `valibot`: `^1.4.0 -> ^1.4.1`
- `packages/shared` React devDeps: `19.2.0 -> 19.2.6`

### Mobile / Expo

Kept Expo SDK 55 because official Expo docs show current RN/native module set is aligned. SDK 56 is major migration, not safe patch.

- `apps/mobile-patient`:
  - `date-fns`: `^4.1.0 -> ^4.4.0`
  - `livekit-client`: `^2.19.0 -> ^2.19.1`
  - `phosphor-react-native`: `^3.0.6 -> 3.0.6`
  - `zod`: `^3.24.0 -> ^3.25.76` (latest v3 line; v4 deferred due official migration risk)
  - `react-test-renderer`: `^19.2.0 -> 19.2.0`
  - `@vitest/coverage-v8`: `4.1.6 -> 4.1.7`
- `apps/mobile-staff`:
  - `date-fns`: `^4.1.0 -> ^4.4.0`
  - added direct SDK-compatible `react-native-gesture-handler ~2.30.0`
  - added direct SDK-compatible `react-native-svg 15.15.3`
  - moved/aligned `react-native-web 0.21.2` into dependencies

### Go Backend

- `github.com/go-playground/validator/v10`: `v10.30.2 -> v10.30.3`
- `google.golang.org/grpc`: `v1.80.0 -> v1.81.1`
- CI now runs `govulncheck` via `golang.org/x/vuln/cmd/govulncheck@v1.3.0`.

### Supply Chain / Infra

- GitHub Actions external actions pinned to 40-char SHAs with version comments.
- Workflows now set default least-privilege permissions: `contents: read`.
- Added `scripts/ci/install-k8s-tools.sh`:
  - pins cluster-compatible `kubectl v1.33.12`
  - pins `kustomize v5.8.1`
  - always installs pinned versions instead of trusting preinstalled runner tools
  - verifies SHA256 checksums before install
- Deploy workflows now use pinned k8s tool installer instead of `stable.txt` and `master` installer script.
- Terraform constraints hardened:
  - Terraform `>= 1.15.5, < 1.16.0`
  - DigitalOcean provider `>= 2.87.0, < 3.0.0`
- OpenFGA helper jobs:
  - `node:22-alpine -> node:24.16.0-alpine`
  - `@supabase/supabase-js@2 -> @supabase/supabase-js@2.106.2 --ignore-scripts`
  - `golang:1.23-alpine -> golang:1.26.3-alpine`
  - `GOTOOLCHAIN=auto -> GOTOOLCHAIN=local`
- LiveKit backend Docker build:
  - `golang:1.26-bookworm -> golang:1.26.3-bookworm`

## Verification

Passed:

```bash
pnpm install
pnpm audit --audit-level high --json
pnpm audit --prod --audit-level high --json
pnpm --dir apps/mobile-patient exec expo install --check
pnpm --dir apps/mobile-staff exec expo install --check
pnpm --filter @khanect/web-vite run typecheck
pnpm --filter @khanect/shared run typecheck
pnpm --filter @khanect/mobile-patient run typecheck
pnpm --filter @khanect/mobile-staff run typecheck
cd services/backend && go mod tidy && go mod verify && go list -mod=readonly ./...
cd infra/terraform && terraform init -upgrade -backend=false
cd services/backend && go run golang.org/x/vuln/cmd/govulncheck@v1.3.0 ./...
ruby -e 'require "yaml"; (Dir[".github/workflows/*.yml"]+Dir[".github/workflows/*.yaml"]).each{|p| YAML.load_file(p); puts "yaml ok #{p}"}'
```

Results:

- npm audit high/critical: `0`
- Expo install checks: dependencies up to date
- Web/shared/mobile typechecks: pass
- Go module verify/list: pass
- govulncheck: `No vulnerabilities found.`
- Workflow YAML parse: pass
- Terraform provider lock updated to DigitalOcean provider `2.87.0`

Known local verification limitation:

- `encore check` still blocked by local Docker daemon not running: `Creating PostgreSQL database cluster failed: The docker daemon is not running. Start it first.`
- Plain `go test ./...` is not valid for Encore app packages here; panics with `encore apps must be run using the encore command`. Use `encore test ./...` with Docker.

## Remaining Risks / Deferred

- Expo SDK 56 / RN 0.85 deferred as planned migration.
- Zod v4 migration for patient app deferred; latest v3 line applied.
- Encore CLI installer still uses official `https://encore.dev/install.sh`; no checksum-pinned official release asset wired yet.
- Maestro installer still uses official `https://get.maestro.mobile.dev`; checksum-pinned install deferred.
- Some container refs still mutable and need ops-owned digest resolution:
  - `registry.digitalocean.com/khanect-omni/backend:latest`
  - `summerwind/actions-runner:latest` (should migrate to official ARC scale sets)
  - `gotenberg/gotenberg:8`
  - public `node:*` / `golang:*` helper images should be digest-pinned in follow-up.
