# Architecture

**Analysis Date:** 2026-03-14  
**Scope:** Current workspace state including milestone `v1.1`, phases 8-10 voice-agent work, current web/mobile clients, and the Go Encore backend

## System Overview

Khanect Omni is a multi-tenant hospital operations platform with three runtime layers:

- **Web BFF and dashboard** in Next.js
- **Two mobile clients** in Expo / React Native
- **A Go Encore modular monolith** that owns domain services and the AI compatibility surface

The codebase is split by runtime responsibility, but domain contracts are shared through TypeScript packages and repo-owned auth/config artifacts.

## Runtime Topology

```text
Web / Mobile Clients
  -> apps/web /api/trpc
  -> tRPC routers
  -> service modules in apps/web/src/lib/*
  -> Supabase and backend domain services

AI / Voice Clients
  -> services/backend/agent /api/ai/*
  -> agent orchestration + adapters
  -> backend domain services + jobs + service DB state
```

## Architectural Layers

## 1. Client Layer

### Web

`apps/web` is both UI and backend-for-frontend:

- renders dashboard, provider, facilities, fulfillment, auth, and public routes
- terminates browser requests
- exposes `/api/trpc`
- integrates Supabase SSR/session context
- centralizes most frontend authorization and orchestration logic

### Mobile

`apps/mobile-patient` and `apps/mobile-staff` are thinner clients:

- use shared contract/types from `packages/api-client`
- use Expo Router for navigation
- contain auth/token storage, sync workers, and reconciliation telemetry
- depend on shared APIs rather than duplicating backend contracts

## 2. BFF / Application Layer

`apps/web/src/server/trpc/` is the application boundary for app traffic.

Responsibilities:

- resolve user / tenant / role / patient context
- validate inputs through shared Zod schemas
- dispatch to feature-specific service modules
- keep transport concerns out of UI components

This layer is intentionally separate from feature rendering in `src/features/`.

## 3. Service Module Layer

`apps/web/src/lib/` holds cross-cutting service logic:

- auth and OpenFGA checks
- schedule logic
- mobile-specific API helpers
- compliance and observability helpers
- config loading
- error shaping via SafeMessage patterns
- Redis integrations and job helpers

This layer is the web-side application/domain boundary. UI components should consume it indirectly via routers, hooks, and feature-specific facades rather than embed business logic.

## 4. Domain Backend Layer

`services/backend` is a Go modular monolith organized by business domain:

- `patients`
- `appointments`
- `billing`
- `inventory`
- `reports`
- `abdm`
- `jobs`
- `security`
- `observability`
- foundational services `auth`, `tenant`, `rbac`
- AI surface `agent`

Each service owns its own migrations and tests. The backend is not just a persistence layer; it owns durable workflows, domain operations, agent integrations, and operational concerns.

## Current AI / Voice Architecture

The biggest architectural change since the earlier codebase map is the expansion of `services/backend/agent/` into a voice-capable subsystem.

Current responsibilities include:

- `/api/ai/*` compatibility endpoints
- query and streaming query support
- booking and triage workflows
- notification queueing and reminders
- voice sessions and voice gateway orchestration
- Sarvam STT and TTS clients
- audio encode/decode utilities
- language detection
- service-level circuit breakers

The intended voice path is:

```text
Mobile App (voice capture)
  -> WebSocket / voice gateway
  -> server-side audio conversion and routing
  -> STT / TTS provider clients
  -> backend agent orchestration
  -> domain adapters and notifications
```

This means the agent service is now a first-class subsystem, not a sidecar experiment.

## Data and Isolation Model

The system uses a mixed persistence model:

- **Supabase PostgreSQL** for shared application data and auth
- **RLS** for tenant isolation
- **Encore service migrations** for service-owned schema evolution
- **Agent service persistence** for confirmation, usage, audit, and voice-session state

Tenant isolation remains a cross-cutting rule:

- JWT context is resolved at the edge/BFF
- tenant and role context flow through tRPC
- backend services and authorization layers are expected to preserve that context
- OpenFGA is repo-owned, but rollout still depends on operator-managed publish/enforce steps

## Authorization Architecture

Authorization is layered:

1. **Session/JWT validation**
2. **Role-level routing and capability guards**
3. **OpenFGA fine-grained checks**
4. **Database-level tenant isolation**

Key implementation anchors:

- `apps/web/src/server/trpc/context.ts`
- `apps/web/src/lib/auth/openfga.ts`
- `apps/web/src/lib/auth/role-capabilities.ts`
- `config/openfga/authorization-model.fga`

## Frontend Architecture

The web app follows a feature-first structure:

- routes in `src/app`
- domain UI in `src/features`
- reusable primitives in `src/components/ui`
- shared layout/pattern wrappers in `src/components/shared`

The design system is architecture-relevant because the app uses semantic tokens and audited layout rules:

- `UniversalLayout` enforces dashboard padding conventions
- semantic OKLCH tokens live in `globals.css`
- Base UI and shadcn composition patterns are standardized

## Build and Delivery Architecture

Delivery is split across:

- local pnpm/Nx workflows
- GitHub Actions CI
- Docker/Kubernetes/Terraform assets for backend infrastructure
- Vercel deployment workflow for web hosting

Important current nuance:

- some verification commands depend on child-process spawning that can fail in restricted sandbox environments
- web typecheck currently depends on `.next/types` generation state, so `next typegen` is part of the effective verification flow

## Architectural Strengths

- clear monorepo separation between apps, shared packages, backend services, infra, and docs
- typed contract sharing between web/mobile
- repo-owned OpenFGA model and security documentation
- backend agent service now has a concrete voice-oriented implementation path
- release/readiness logic is automated in scripts rather than held only in tribal knowledge

## Architectural Pressure Points

- OpenFGA rollout is not fully automated end-to-end
- self-hosted India-region data residency target is not yet complete
- verification depends on generated artifacts and environment behavior in several places
- the web app still acts as a dense BFF and can accumulate cross-domain coupling if service-module boundaries are not preserved
