# Technology Stack

**Analysis Date:** 2026-03-14  
**Version Sources:** root and workspace `package.json`, `services/backend/go.mod`, `infra/terraform/*.tf`, current repository structure

## Workspace Tooling

| Area | Technology | Version | Source |
| --- | --- | --- | --- |
| Workspace manager | pnpm workspaces | lockfile-managed | `pnpm-workspace.yaml`, `pnpm-lock.yaml` |
| Task runner | Nx | `^22.5.4` | root `package.json` |
| TypeScript | TypeScript | `^5.9.3` | root `package.json` |
| Linting | ESLint | root `^10.0.3`, web `^9` | root + `apps/web/package.json` |
| Unit test runner | Vitest | `^4.0.18` | root + app packages |
| Node typings | `@types/node` | root `^25.4.0`, web `^22` | root + web `package.json` |
| Node version | Node.js | `20.11.0` | `.nvmrc` |

## Web App (`apps/web`)

| Area | Package | Version |
| --- | --- | --- |
| Framework | `next` | `16.1.6` |
| UI runtime | `react` | `19.2.4` |
| DOM runtime | `react-dom` | `19.2.4` |
| Styling | `tailwindcss` | `^4.2.1` |
| PostCSS integration | `@tailwindcss/postcss` | `^4` |
| UI primitives | `@base-ui/react` | `^1.2.0` |
| Registry wrapper layer | `@base-ui-components/react` | `1.0.0-rc.0` |
| shadcn CLI | `shadcn` | `^4.0.3` |
| Validation | `zod` | `^4.3.6` |
| Data fetching | `@tanstack/react-query` | `^5.90.21` |
| API transport | `@trpc/client`, `@trpc/react-query`, `@trpc/server` | `^11.12.0` |
| Supabase | `@supabase/supabase-js`, `@supabase/ssr` | `^2.99.0`, `^0.9.0` |
| AI UI | `ai`, `@ai-sdk/react`, `@ai-sdk/openai-compatible` | `^6.0.116`, `^3.0.118`, `^2.0.35` |
| Error tracking | `@sentry/nextjs` | `^10.43.0` |
| Charts | `recharts` | `^3.8.0` |
| Animation | `framer-motion`, `gsap` | `^12.35.2`, `^3.14.2` |
| Compiler | `babel-plugin-react-compiler` | `19.0.0-beta-af1b7da-20250417` |

Web runtime notes:

- `apps/web/components.json` is aligned to `base-nova`, CSS variables, and `phosphor` icons.
- Semantic OKLCH theme tokens live in `apps/web/src/app/globals.css`.
- Runtime accent themes currently exposed are `emerald`, `sky`, and `teal`.
- Next commands are funneled through `scripts/run-web-command.mjs`.

## Mobile Apps

### Patient App (`apps/mobile-patient`)

| Area | Package | Version |
| --- | --- | --- |
| Framework | `expo` | `~55.0.5` |
| Router | `expo-router` | `~55.0.4` |
| React | `react` | `19.2.4` |
| Native runtime | `react-native` | `0.83.2` |
| Styling | `nativewind` | `^4.1.0` |
| State | `zustand` | `^5.0.3` |
| Data fetching | `@tanstack/react-query` | `^5.66.0` |
| Storage | `@react-native-async-storage/async-storage` | `^2.2.0` |
| Native support | `react-native-reanimated`, `react-native-safe-area-context`, `react-native-screens` | `4.2.2`, `~5.7.0`, `~4.24.0` |
| Media / notifications | `expo-av`, `expo-notifications` | `~15.0.2`, `~55.0.11` |

### Staff App (`apps/mobile-staff`)

| Area | Package | Version |
| --- | --- | --- |
| Framework | `expo` | `~55.0.5` |
| Router | `expo-router` | `~55.0.4` |
| React | `react` | `19.2.4` |
| Native runtime | `react-native` | `0.83.2` |
| Styling | `nativewind` | `^4.1.0` |
| State | `zustand` | `^5.0.3` |
| Storage | `@react-native-async-storage/async-storage` | `^2.2.0` |
| Native support | `react-native-reanimated`, `react-native-safe-area-context`, `react-native-screens` | `4.2.2`, `~5.7.0`, `~4.24.0` |
| Device features | `expo-camera`, `expo-barcode-scanner` | `~55.0.9`, `~14.0.1` |

## Shared Packages

### `packages/shared` (`@khanect/shared`)

| Area | Package | Version |
| --- | --- | --- |
| Validation | `zod` | `^4.3.6` |
| Supabase | `@supabase/supabase-js` | `^2.99.0` |
| TypeScript | `typescript` | `^5.9.3` |

### `packages/api-client` (`@khanect/api-client`)

| Area | Package | Version |
| --- | --- | --- |
| tRPC client | `@trpc/client` | `^11.12.0` |
| tRPC server types | `@trpc/server` | `^11.12.0` |
| Validation | `zod` | `^4.3.6` |

Exports include shared Zod schemas and the typed mobile contract.

## Backend (`services/backend`)

| Area | Technology | Version |
| --- | --- | --- |
| Language | Go | `1.24.1` |
| Backend framework | Encore | `encore.dev v1.52.1` |
| AI runtime | Genkit Go | `v1.4.0` |
| WebSocket support | `gorilla/websocket` | `v1.5.3` |
| PostgreSQL driver | `pgx/v5` | `v5.7.6` |
| JWT | `golang-jwt/jwt/v5` | `v5.2.0` |
| Redis | `go-redis/v9` | `v9.18.0` |
| Metrics | Prometheus client | `v1.23.2` |

Backend service set:

- `auth`
- `tenant`
- `rbac`
- `patients`
- `appointments`
- `billing`
- `inventory`
- `reports`
- `abdm`
- `jobs`
- `security`
- `observability`
- `agent`

## AI and Voice Runtime

The AI surface now lives inside `services/backend/agent/` and includes:

- compatibility endpoints under `/api/ai/*`
- voice session state
- voice gateway handling
- STT and TTS clients
- audio encode/decode helpers
- language detection
- circuit breaker support
- notification queue integration

This is no longer just a text-query service; the repo now contains in-app voice infrastructure for phases 8-10.

## Infrastructure and Deployment

| Area | Technology | Version / Target |
| --- | --- | --- |
| Terraform CLI | Terraform | `>= 1.6.0` |
| Cloud provider | DigitalOcean | provider `>= 2.34.0` |
| Kubernetes | DOKS | `1.29.1-do.0` target |
| Redis | DigitalOcean managed Redis | `7` target |
| Region | BLR1 | Bangalore / India |
| Local container parity | Docker Compose | `infra/docker/docker-compose.local.yaml` |

## Operational Surface

- GitHub Actions workflows: `ci.yaml`, `deploy-staging.yaml`, `deploy-production.yaml`, `deploy-vercel.yaml`
- Self-hosted runner and Hostinger operational details are tracked in `CLAUDE.md`, but not represented as first-class IaC in this repo
- Release preflight is repo-owned through `scripts/preflight-release-readiness.mjs`

## Data Platform

| Area | Technology | Notes |
| --- | --- | --- |
| Primary data store | PostgreSQL via Supabase | RLS-backed multi-tenant data model |
| Shared schema migrations | SQL | `supabase/migrations/` |
| Service-owned migrations | Encore SQL migrations | `services/backend/*/migrations/` |
| Auth | Supabase Auth JWTs | tenant and role context propagated into app/backend layers |
