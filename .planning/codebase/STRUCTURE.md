# Repository Structure

**Analysis Date:** 2026-03-14

## Top-Level Layout

```text
Khanect OMNI/
|-- apps/                 # Web and mobile applications
|-- packages/             # Shared TypeScript packages
|-- services/
|   `-- backend/          # Encore Go backend and AI agent service
|-- config/               # OpenFGA model and config artifacts
|-- infra/                # Docker, Kubernetes, Terraform
|-- scripts/              # Build, runtime, release, and sync helpers
|-- supabase/             # Shared SQL migrations
|-- docs/                 # Auth, security, reference, and plan docs
|-- .planning/            # GSD project state, roadmap, and codebase map
`-- .github/workflows/    # CI and deployment automation
```

## Major Application Roots

## `apps/`

### `apps/web`

This is the largest TypeScript application in the repo and serves as the web UI plus BFF.

Primary structure:

```text
apps/web/
|-- src/app/                    # App Router routes and API routes
|-- src/features/               # Domain-oriented UI modules
|-- src/components/             # Shared UI and layout building blocks
|-- src/lib/                    # Service modules and cross-cutting logic
|-- src/server/trpc/            # Router, context, and procedures
|-- e2e/                        # Playwright tests
|-- public/                     # Static assets
`-- package.json
```

Notable route groups currently present:

- `(auth)`
- `(dashboard)`
- `(provider)`
- `(facilities)`
- `(fulfillment)`
- `api/*`

Notable feature areas currently present:

- `auth`
- `billing`
- `dashboard`
- `documents`
- `facilities`
- `fulfillment`
- `patients`
- `provider`
- `schedule`
- `settings`
- `statistics`

### `apps/mobile-patient`

Contains patient-facing Expo app code:

- route definitions
- auth/session handling
- sync worker logic
- reconciliation telemetry
- typed API consumption

### `apps/mobile-staff`

Contains staff-facing Expo app code:

- route definitions
- token storage
- sync worker and replay logic
- camera/barcode-related app dependencies
- typed API consumption

## `packages/`

Two shared TypeScript packages:

- `packages/api-client`
  - shared Zod schemas
  - tRPC client helpers
  - typed mobile contract
- `packages/shared`
  - shared types
  - validators
  - environment helpers
  - Supabase-related helpers

## `services/backend/`

The Go backend is service-oriented rather than a single flat app.

```text
services/backend/
|-- auth/
|-- tenant/
|-- rbac/
|-- patients/
|-- appointments/
|-- billing/
|-- inventory/
|-- reports/
|-- abdm/
|-- jobs/
|-- security/
|-- observability/
|-- agent/
|-- test/integration/
|-- go.mod
|-- encore.app
`-- project.json
```

Each service typically contains:

- service logic
- handlers / Encore endpoints
- migrations
- co-located tests

## `services/backend/agent/`

This directory has grown into a substantial subsystem. Current contents include:

- HTTP/API entrypoints
- query and booking orchestration
- notifications and queue handling
- voice sessions and gateway handling
- STT/TTS integrations
- audio helpers under `audio/`
- migrations for agent-owned persistence
- test coverage for nearly every capability area

Representative file groups:

```text
services/backend/agent/
|-- api.go
|-- query.go
|-- booking.go
|-- triage.go
|-- safety.go
|-- tools.go
|-- notifications.go
|-- notification_queue.go
|-- voice_gateway.go
|-- voice_session.go
|-- stt_client.go
|-- tts_client.go
|-- circuit_breaker.go
|-- language_detector.go
|-- context_manager.go
|-- audio/
`-- migrations/
```

## `config/`

Currently most important for authorization:

```text
config/
`-- openfga/
    |-- authorization-model.fga
    `-- lifecycle.json
```

## `infra/`

```text
infra/
|-- docker/
|   |-- backend.Dockerfile
|   `-- docker-compose.local.yaml
|-- k8s/
|   |-- base/
|   `-- overlays/
`-- terraform/
```

This is a real deployment/infrastructure directory, not placeholder scaffolding.

## `scripts/`

Current operationally important scripts:

- `run-web-command.mjs`
- `run-go-command.mjs`
- `preflight-release-readiness.mjs`
- `preflight-web-runtime.mjs`
- `sync-agents.js`
- `lib/load-web-env.mjs`
- `lib/release-readiness.mjs`

These scripts matter because they encode runtime and release behavior that developers rely on for verification.

## `docs/`

Primary doc sets:

- `docs/auth/`
- `docs/security/`
- `docs/reference/`
- `docs/plans/`

`docs/reference/` is the practical frontend design-system handbook.  
`docs/security/` contains operational runbooks, including OpenFGA rollout material.  
`docs/plans/` contains dated planning docs and active design notes.

## `.planning/`

Current GSD artifacts:

- `PROJECT.md`
- `REQUIREMENTS.md`
- `ROADMAP.md`
- `STATE.md`
- `MILESTONES.md`
- `phases/`
- `codebase/`

This directory is actively used, not archival.

## Workflow Automation

The repository currently has four GitHub Actions workflows:

- `ci.yaml`
- `deploy-staging.yaml`
- `deploy-production.yaml`
- `deploy-vercel.yaml`

## Structural Characteristics

- monorepo with clear separation between application runtimes
- feature-first frontend structure inside the web app
- service-oriented backend structure in Go
- shared contract packages instead of duplicated client schemas
- infra, security, and planning docs kept inside the same repository

## Current Structural Risks

- `apps/web` is structurally dense and continues to absorb cross-cutting concerns
- generated `.next/types` are part of effective web verification, which creates local-state sensitivity
- documentation and planning directories are extensive enough that drift is a recurring maintenance concern
