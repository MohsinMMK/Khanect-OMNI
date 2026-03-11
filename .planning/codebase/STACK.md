# Technology Stack

**Analysis Date:** 2026-03-11
**Version Source:** `package.json` (root + per-app), `apps/web/components.json`, `services/backend/go.mod`, `infra/terraform/*.tf`

## Monorepo and Tooling

| Area | Technology | Version | Source |
| --- | --- | --- | --- |
| Workspace manager | pnpm workspaces | - | `pnpm-workspace.yaml`, `pnpm-lock.yaml` |
| Task runner | Nx | - | `nx.json`, `project.json` per workspace |
| TypeScript | TypeScript | `^5.9.3` | root `package.json` |
| Linting | ESLint | `^10.0.3` (root), `^9` (web) | root + web `package.json` |
| Test runner | Vitest | `^4.0.18` | root `package.json` |
| Node typings | `@types/node` | `^25.4.0` (root), `^22` (web) | root + web `package.json` |
| Node.js version | `.nvmrc` | `20.11.0` | pinned for consistency |

## Web App (`apps/web`)

| Area | Package | Version |
| --- | --- | --- |
| Framework | `next` | `16.1.6` |
| UI runtime | `react` | `19.2.4` |
| DOM runtime | `react-dom` | `19.2.4` |
| Styling | `tailwindcss` | `^4.2.1` |
| Registry tooling | `shadcn` | `^4.0.3` |
| Shared primitive wrappers | `@base-ui-components/react` | `1.0.0-rc.0` |
| UI primitives | `@base-ui/react` | `^1.2.0` |
| Icon library | `@phosphor-icons/react` | `^2.1.10` |
| Secondary icon packages | `@remixicon/react`, `@tabler/icons-react`, `lucide-react` | installed; local app imports should route through wrapper where expected |
| Font package | `@fontsource-variable/dm-sans` | `^5.2.8` |
| Validation | `zod` | `^4.3.6` |
| tRPC client | `@trpc/client` | `^11.12.0` |
| tRPC server | `@trpc/server` | `^11.12.0` |
| tRPC React | `@trpc/react-query` | `^11.12.0` |
| React Query | `@tanstack/react-query` | `^5.66.0` |
| AI SDK | `ai` | `^6.0.0` |
| AI SDK React | `@ai-sdk/react` | `latest` |
| AI SDK OpenAI | `@ai-sdk/openai-compatible` | `latest` |
| API Docs | `@scalar/api-reference-react` | `latest` |
| E2E Testing | `@playwright/test` | `latest` |
| Supabase client | `@supabase/supabase-js` | `^2.99.0` |
| Error tracking | `@sentry/nextjs` | `^10.43.0` |
| Charts | `recharts` | `^3.8.0` |

Web UI notes:

- `apps/web/components.json` is configured for `base-nova`, neutral base color, CSS variables, and `phosphor` icons.
- The active theme system is semantic-token driven from `apps/web/src/app/globals.css`.
- Runtime color themes currently exposed in the app are `emerald`, `sky`, and `teal` via `useColorTheme`.
- `apps/web/src/components/ui/` remains the local wrapper layer over Base UI and shadcn-style primitives.
- `scripts/run-web-command.mjs` now prefers the local Next CLI when available and falls back to package-manager execution only when necessary.
- **React Compiler** (`babel-plugin-react-compiler`) is enabled for automatic memoization.
- **tRPC React Query** integration provides `useQuery`, `useMutation`, and `useSuspenseQuery` hooks.
- **Vercel AI SDK** powers the AI assistant chat interface with streaming support.

## Mobile Apps

### Mobile Patient (`apps/mobile-patient`)

| Area | Package | Version |
| --- | --- | --- |
| Framework | `expo` | `~55.0.5` |
| Router | `expo-router` | `~55.0.4` |
| UI runtime | `react` | `19.2.0` |
| Native runtime | `react-native` | `0.83.2` |
| Styling | `nativewind` | `^4.1.0` |
| State | `zustand` | `^5.0.3` |
| Data fetching | `@tanstack/react-query` | `^5.66.0` |

### Mobile Staff (`apps/mobile-staff`)

| Area | Package | Version |
| --- | --- | --- |
| Framework | `expo` | `~55.0.5` |
| Router | `expo-router` | `~55.0.4` |
| UI runtime | `react` | `19.2.0` |
| Native runtime | `react-native` | `0.83.2` |
| Styling | `nativewind` | `^4.1.0` |
| State | `zustand` | `^5.0.3` |

## Shared Packages

### `packages/shared` (`@khanect/shared`)

| Area | Package | Version |
| --- | --- | --- |
| Validation | `zod` | `^4.3.6` |
| Auth/data | `@supabase/supabase-js` | `^2.99.0` |
| TypeScript | `typescript` | `^5.9.3` |

### `packages/api-client` (`@khanect/api-client`)

| Area | Package | Version |
| --- | --- | --- |
| tRPC client | `@trpc/client` | `^11.12.0` |
| tRPC server | `@trpc/server` | `^11.12.0` |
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
