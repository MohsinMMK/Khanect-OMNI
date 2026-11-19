# Khanect Omni Health

Khanect Omni Health is a multi-tenant hospital management platform for 5-10 hospitals in Hyderabad, India. This repository contains the web dashboard, two mobile apps, a Go Encore backend, and the AI compatibility surface served from the backend `agent` service.

## Architecture

```text
Client (web/mobile) -> /api/trpc -> tRPC routers -> service modules (lib/) -> Supabase + Go backend
                                      \
                                       -> /api/ai/* compatibility endpoints on the Go agent service
```

Core platform characteristics:
- Multi-tenant isolation enforced at the hospital level
- Web and mobile clients share domain models and validation where practical
- App traffic goes through tRPC, while AI and voice integrations use `/api/ai/*`
- UI and design-system guidance lives under `docs/20-design/`

## Applications And Services

| Surface | Path | Notes |
| --- | --- | --- |
| Web dashboard | `apps/web-vite/` | TanStack Start, React 19, Tailwind CSS 4, Base UI |
| Patient mobile app | `apps/mobile-patient/` | Expo SDK 57, React Native 0.86.2 |
| Staff mobile app | `apps/mobile-staff/` | Expo SDK 57, React Native 0.86.2 |
| Backend | `services/backend/` | Go 1.26.0 modular monolith using Encore.go |
| AI service | `services/backend/agent/` | Retell-compatible and agent-facing `/api/ai/*` endpoints |
| Shared API package | `packages/api-client/` | Zod schemas, shared mobile tRPC contract, and client helpers |
| Data layer | `packages/data-layer/` | TanStack Query hooks, Valibot contracts |
| Shared UI | `packages/ui/` | shadcn/ui components and design system |
| Shared utilities | `packages/shared/` | Validators, environment loaders, shared helpers |

## Getting Started

### Prerequisites

- Node.js 24.18.0 and `pnpm` 11.13.1
- Go 1.26.0 is the module language minimum; install patched Go **1.26.11** or **1.27.4** for development/scanning.
- Encore 1.57.5 builds must select the official **encore-go1.27.3** fork using `ENCORE_GOROOT` before daemon startup. CI and fresh production builds use the checksum-verified helper; stock CLI 1.57.5 embeds an older unpatched fork.
- Access to the required Supabase and project environment variables

### Clone And Install

```bash
git clone https://github.com/MohsinMMK/Khanect-OMNI.git
cd Khanect-OMNI
pnpm install
```

### Preferred Local Commands

```bash
# Web
pnpm --dir apps/web-vite dev

# Mobile
pnpm nx run mobile-patient:dev
pnpm nx run mobile-staff:dev

# Backend + AI endpoints
cd services/backend && encore run
```

Environment setup depends on the target app or service. Use the app-local environment files and shared loaders already present in the repo rather than copying old examples forward.

### Release Readiness

```bash
# Report repo-owned release blockers without failing the shell
pnpm run preflight:release

# Fail when OpenFGA or mobile release prerequisites are still blocked
pnpm run preflight:release:strict
```

The release preflight validates what the repo can safely own today:
- OpenFGA model artifact and required runtime environment variables
- Mobile EAS submit config, Google Play service-account file paths, and iOS submit credential wiring

It does not publish the OpenFGA model, sync tuples, or submit mobile builds to Apple or Google. Those steps still require external credentials and human action.

## Verification

```bash
# Full TypeScript verification gate
pnpm nx run-many -t lint,typecheck,test,build --all

# Go backend verification
cd services/backend && go test ./...
```

Verification notes:
- `web`, `mobile-patient`, and `mobile-staff` are expected to pass cleanly
- shared script tests under `packages/shared/src/` are expected to pass cleanly
- `pnpm run preflight:release` is the repo-owned readiness check for OpenFGA and mobile submission blockers
- OpenFGA enforce rollout procedure is documented in `docs/10-system/auth-and-security.md` and `config/openfga/lifecycle.json`

## Documentation Map

| Path | Use It For |
| --- | --- |
| [`AGENTS.md`](./AGENTS.md) | Single source of truth: architecture, commands, conventions, design system, GSD workflow |
| [`docs/README.md`](./docs/README.md) | Documentation hub and quick links |
| [`docs/00-start/onboarding.md`](./docs/00-start/onboarding.md) | New developer onboarding |
| [`docs/10-system/`](./docs/10-system/) | Architecture, auth/security, API, database |
| [`docs/20-design/`](./docs/20-design/) | Design system, screen specs, components, patterns |
| [`docs/30-runbooks/`](./docs/30-runbooks/) | Operations: voice, ABDM, deployment, troubleshooting |
| [`docs/40-plans/README.md`](./docs/40-plans/README.md) | Implementation plans and scoped follow-up work |

## Repository Structure

```text
apps/
  web-vite/               TanStack Start hospital dashboard
  mobile-patient/         Expo patient app
  mobile-staff/           Expo staff app
packages/
  api-client/             Zod schemas and tRPC-facing types
  shared/                 Shared validators, env loaders, helpers
services/
  backend/                Go backend and AI agent service
docs/
  reference/              UI reference and screen specifications
  auth/                   Auth docs
  security/               Security docs
infra/
  docker/                 Docker assets
  k8s/                    Kubernetes manifests
  terraform/              DigitalOcean infrastructure as code
supabase/
  migrations/             PostgreSQL migration files
```

## Current Caveats

- Self-hosted Supabase on DigitalOcean BLR1 remains blocked on credentials
- Mobile EAS submit credentials still require Apple and Google account setup, and `pnpm run preflight:release` will report the missing local files and identifiers until they exist
- OpenFGA now has a repo-owned model artifact and lifecycle manifest under `config/openfga/`, but publish and tuple sync remain manual and production stays intentionally in `shadow`
- The staging `enforce` path is now documented, but patient self-read/edit remains intentionally out of the active rollout surface, schedule list and `mobile.upload.status` remain intentionally outside OpenFGA, and `scan.lookup` remains tenant-scoped by design

## License

Proprietary software developed by Khanect AI Automation Agency.
