# Technology Stack

**Analysis Date:** 2026-03-07
**Version Source:** `package.json` (root + per-app), `services/backend/go.mod`, `infra/terraform/*.tf`

## Monorepo and Tooling

| Area | Technology | Version | Source |
| --- | --- | --- | --- |
| Workspace manager | pnpm workspaces | - | `pnpm-workspace.yaml`, `pnpm-lock.yaml` |
| Task runner | Nx | - | `nx.json`, `project.json` per workspace |
| TypeScript | TypeScript | `^5.9.3` | root `package.json` |
| Linting | ESLint | `^10.0.2` (root), `^9` (web) | root + web `package.json` |
| Test runner | Vitest | `^4.0.18` | root `package.json` |
| Node typings | `@types/node` | `^25.3.3` (root), `^22` (web) | root + web `package.json` |

## Web App (`apps/web`)

| Area | Package | Version |
| --- | --- | --- |
| Framework | `next` | `16.1.6` |
| UI runtime | `react` | `19.2.3` |
| DOM runtime | `react-dom` | `19.2.3` |
| Styling | `tailwindcss` | `^4.2.1` |
| Shared primitive wrappers | `@base-ui-components/react` | `1.0.0-rc.0` |
| UI primitives | `@base-ui/react` | `^1.2.0` |
| Icon library | `@phosphor-icons/react` | `^2.1.10` |
| Font package | `@fontsource-variable/dm-sans` | `^5.2.8` |
| Validation | `zod` | `^4.3.6` |
| tRPC client | `@trpc/client` | `^11.7.1` |
| tRPC server | `@trpc/server` | `^11.7.1` |
| Supabase client | `@supabase/supabase-js` | `^2.97.0` |
| Error tracking | `@sentry/nextjs` | `^10.39.0` |

Web UI notes:

- Shared UI primitives live behind local wrappers in `apps/web/src/components/ui/`.
- Web source icon imports route through `apps/web/src/components/icons/phosphor.tsx` for Lucide-compatible naming on top of Phosphor.

## Mobile Apps

### Mobile Patient (`apps/mobile-patient`)

| Area | Package | Version |
| --- | --- | --- |
| Framework | `expo` | `~55.0.0` |
| Router | `expo-router` | `~55.0.0` |
| UI runtime | `react` | `19.2.0` |
| Native runtime | `react-native` | `0.83.2` |
| Styling | `nativewind` | `^4.1.0` |
| State | `zustand` | `^5.0.3` |
| Data fetching | `@tanstack/react-query` | `^5.66.0` |

### Mobile Staff (`apps/mobile-staff`)

| Area | Package | Version |
| --- | --- | --- |
| Framework | `expo` | `~55.0.0` |
| Router | `expo-router` | `~55.0.0` |
| UI runtime | `react` | `19.2.0` |
| Native runtime | `react-native` | `0.83.2` |
| Styling | `nativewind` | `^4.1.0` |
| State | `zustand` | `^5.0.3` |

## Shared Packages

### `packages/shared` (`@khanect/shared`)

| Area | Package | Version |
| --- | --- | --- |
| Validation | `zod` | `^4.3.6` |
| Auth/data | `@supabase/supabase-js` | `^2.97.0` |
| TypeScript | `typescript` | `^5.9.3` |

### `packages/api-client` (`@khanect/api-client`)

| Area | Package | Version |
| --- | --- | --- |
| tRPC client | `@trpc/client` | `^11.7.1` |
| tRPC server | `@trpc/server` | `^11.7.1` |
| Validation | `zod` | `^4.3.6` |

Exports: tRPC client factory, Zod schemas, typed mobile contract (`mobile-contract.ts`) with compile-time typecheck guard.

## Backend (`services/backend`)

### Direct Dependencies

| Area | Module | Version |
| --- | --- | --- |
| Language | Go | `1.24.1` |
| Framework | `encore.dev` | `v1.52.1` |
| Genkit runtime | `github.com/firebase/genkit/go` | `v1.4.0` |
| JWT | `github.com/golang-jwt/jwt/v5` | `v5.2.0` |
| UUID | `github.com/google/uuid` | `v1.6.0` |
| Metrics | `github.com/prometheus/client_golang` | `v1.23.2` |
| Redis | `github.com/redis/go-redis/v9` | `v9.18.0` |

### Indirect Dependencies (notable)

| Module | Version |
| --- | --- |
| `github.com/anthropics/anthropic-sdk-go` | `v1.19.0` |
| `github.com/gorilla/websocket` | `v1.5.3` |
| `github.com/jackc/pgx/v5` | `v5.7.6` |
| `golang.org/x/crypto` | `v0.42.0` |
| `google.golang.org/genai` | `v1.41.0` |
| `google.golang.org/protobuf` | `v1.36.8` |

## AI Runtime (`services/backend/agent`)

- Implemented inside the Go Encore backend.
- Uses Genkit provider routing with Anthropic and Google GenAI credentials when configured.
- Falls back to deterministic mock behavior when provider credentials are absent or `AI_PROVIDER_MODE=mock`.
- Owns `/api/ai/*` compatibility endpoints, Retell webhook handling, deep-work jobs, and queued notification dispatch.

## Infrastructure (`infra/terraform`)

| Area | Technology | Version |
| --- | --- | --- |
| Terraform CLI | required | `>= 1.6.0` |
| DigitalOcean provider | `digitalocean/digitalocean` | `>= 2.34.0` |
| DOKS Kubernetes | target | `1.29.1-do.0` |
| Managed Redis | target | `7` |
| Region | default | `blr1` |

## Data Platform

| Area | Technology | Notes |
| --- | --- | --- |
| Database | Supabase / PostgreSQL | Version not pinned in repo manifests |
| Schema management | SQL migrations | Supabase root migrations + Encore per-service migrations |
