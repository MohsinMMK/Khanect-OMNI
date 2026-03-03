# Technology Stack

**Analysis Date:** 2026-03-03 (updated)
**Version Verification:** Context7 MCP (latest tagged releases)
**Version Source:** `package.json` (root + per-app), `services/backend/go.mod`, `services/ai/requirements.txt`, `infra/terraform/*.tf`

## Monorepo and Tooling

| Area              | Technology      | Version                       | Source                                  |
| ----------------- | --------------- | ----------------------------- | --------------------------------------- |
| Workspace manager | pnpm workspaces | —                             | `pnpm-workspace.yaml`, `pnpm-lock.yaml` |
| Task runner       | Nx              | —                             | `nx.json`, `project.json` per workspace |
| TypeScript        | TypeScript      | `^5.9.3`                      | root `package.json`                     |
| Linting           | ESLint          | `^10.0.2` (root), `^9` (web)  | root + web `package.json`               |
| Test runner       | Vitest          | `^4.0.18`                     | root `package.json`                     |
| Node typings      | `@types/node`   | `^25.3.3` (root), `^22` (web) | root + web `package.json`               |

## Web App (`apps/web`)

| Area                | Package                     | Version      |
| ------------------- | --------------------------- | ------------ |
| Framework           | `next`                      | `16.1.6`     |
| UI runtime          | `react`                     | `19.2.3`     |
| DOM runtime         | `react-dom`                 | `19.2.3`     |
| Styling             | `tailwindcss`               | `^4.2.1`     |
| PostCSS plugin      | `@tailwindcss/postcss`      | `^4`         |
| UI primitives       | `@base-ui/react`            | `^1.2.0`     |
| UI primitives (RC)  | `@base-ui-components/react` | `1.0.0-rc.0` |
| Radix UI            | `radix-ui`                  | `^1.4.3`     |
| Validation          | `zod`                       | `^4.3.6`     |
| tRPC client         | `@trpc/client`              | `^11.7.1`    |
| tRPC server         | `@trpc/server`              | `^11.7.1`    |
| Error tracking      | `@sentry/nextjs`            | `^10.39.0`   |
| Supabase SSR        | `@supabase/ssr`             | `^0.8.0`     |
| Supabase client     | `@supabase/supabase-js`     | `^2.97.0`    |
| Animation           | `framer-motion`             | `^12.20.4`   |
| Animation           | `gsap`                      | `^3.14.2`    |
| Charts              | `recharts`                  | `^3.7.0`     |
| Date utilities      | `date-fns`                  | `^4.1.0`     |
| Drag and drop       | `@dnd-kit/core`             | `^6.3.1`     |
| Drag and drop       | `@dnd-kit/sortable`         | `^10.0.0`    |
| Command palette     | `cmdk`                      | `^1.1.1`     |
| Icons               | `lucide-react`              | `^0.575.0`   |
| Icons               | `@remixicon/react`          | `^4.9.0`     |
| Icons               | `@tabler/icons-react`       | `^3.37.1`    |
| Theme               | `next-themes`               | `^0.4.6`     |
| Toast               | `sonner`                    | `^2.0.7`     |
| Date picker         | `react-day-picker`          | `^9.13.2`    |
| CSS utilities       | `clsx`                      | `^2.1.1`     |
| CSS utilities       | `tailwind-merge`            | `^3.4.0`     |
| CSS utilities       | `class-variance-authority`  | `^0.7.1`     |
| CSS animation       | `tw-animate-css`            | `^1.4.0`     |
| Next.js lint config | `eslint-config-next`        | `16.1.6`     |
| Testing             | `@testing-library/react`    | `^16.0.0`    |
| Testing             | `@testing-library/jest-dom` | `^6.6.0`     |
| Testing             | `@vitejs/plugin-react`      | `^4.3.0`     |
| Testing             | `jsdom`                     | `^26.0.0`    |

## Mobile Patient App (`apps/mobile-patient`)

| Area           | Package                                     | Version    |
| -------------- | ------------------------------------------- | ---------- |
| Framework      | `expo`                                      | `~55.0.0`  |
| Router         | `expo-router`                               | `~55.0.0`  |
| UI runtime     | `react`                                     | `19.2.0`   |
| Native runtime | `react-native`                              | `0.83.2`   |
| Animation      | `react-native-reanimated`                   | `4.2.1`    |
| Safe area      | `react-native-safe-area-context`            | `~5.6.2`   |
| Screens        | `react-native-screens`                      | `~4.23.0`  |
| SVG            | `react-native-svg`                          | `^15.15.3` |
| Styling        | `nativewind`                                | `^4.2.0`   |
| Styling        | `tailwindcss`                               | `^4.2.1`   |
| State          | `zustand`                                   | `^5.0.8`   |
| Data fetching  | `@tanstack/react-query`                     | `^5.84.1`  |
| Auth/data      | `@supabase/supabase-js`                     | `^2.97.0`  |
| Storage        | `@react-native-async-storage/async-storage` | `^2.1.0`   |
| Secure storage | `expo-secure-store`                         | `~55.0.8`  |
| Network        | `@react-native-community/netinfo`           | `11.5.2`   |
| Biometrics     | `expo-local-authentication`                 | `~55.0.8`  |
| Push           | `expo-notifications`                        | `~55.0.10` |
| Date utilities | `date-fns`                                  | `^4.1.0`   |
| Icons          | `lucide-react-native`                       | `^0.454.0` |

## Mobile Staff App (`apps/mobile-staff`)

| Area           | Package                           | Version   |
| -------------- | --------------------------------- | --------- |
| Framework      | `expo`                            | `~55.0.0` |
| Router         | `expo-router`                     | `~55.0.0` |
| UI runtime     | `react`                           | `19.2.0`  |
| Native runtime | `react-native`                    | `0.83.2`  |
| Animation      | `react-native-reanimated`         | `4.2.1`   |
| Safe area      | `react-native-safe-area-context`  | `~5.6.2`  |
| Screens        | `react-native-screens`            | `~4.23.0` |
| Styling        | `nativewind`                      | `^4.2.0`  |
| Styling        | `tailwindcss`                     | `^4.2.1`  |
| State          | `zustand`                         | `^5.0.8`  |
| Auth/data      | `@supabase/supabase-js`           | `^2.97.0` |
| Network        | `@react-native-community/netinfo` | `11.5.2`  |
| Secure storage | `expo-secure-store`               | `~55.0.8` |
| Camera         | `expo-camera`                     | `~55.0.9` |
| Barcode        | `expo-barcode-scanner`            | `~14.0.1` |
| Testing        | `vitest`                          | `^4.0.18` |

## Shared Packages

### `packages/shared` (`@khanect/shared`)

| Area       | Package                 | Version   |
| ---------- | ----------------------- | --------- |
| Validation | `zod`                   | `^4.3.6`  |
| Auth/data  | `@supabase/supabase-js` | `^2.97.0` |
| TypeScript | `typescript`            | `^5.9.3`  |

### `packages/api-client` (`@khanect/api-client`)

| Area        | Package        | Version   |
| ----------- | -------------- | --------- |
| tRPC client | `@trpc/client` | `^11.7.1` |
| tRPC server | `@trpc/server` | `^11.7.1` |
| Validation  | `zod`          | `^4.3.6`  |

## Backend (`services/backend`)

### Direct Dependencies

| Area      | Module                                | Version   |
| --------- | ------------------------------------- | --------- |
| Language  | Go                                    | `1.24.0`  |
| Framework | `encore.dev`                          | `v1.52.1` |
| JWT       | `github.com/golang-jwt/jwt/v5`        | `v5.2.0`  |
| UUID      | `github.com/google/uuid`              | `v1.6.0`  |
| Metrics   | `github.com/prometheus/client_golang` | `v1.23.2` |

### Indirect Dependencies (notable)

| Module                       | Version   |
| ---------------------------- | --------- |
| `github.com/jackc/pgx/v5`    | `v5.7.6`  |
| `golang.org/x/crypto`        | `v0.42.0` |
| `google.golang.org/protobuf` | `v1.36.8` |

## AI Service (`services/ai`)

| Area          | Package                     | Version   |
| ------------- | --------------------------- | --------- |
| Framework     | `fastapi`                   | `0.135.0` |
| ASGI server   | `uvicorn[standard]`         | `0.41.0`  |
| Validation    | `pydantic`                  | `2.12.5`  |
| Settings      | `pydantic-settings`         | `2.13.1`  |
| JWT           | `python-jose[cryptography]` | `3.3.0`   |
| JWT           | `pyjwt`                     | `2.9.0`   |
| AI SDK        | `openai`                    | `2.24.0`  |
| AI SDK        | `anthropic`                 | `0.84.0`  |
| HTTP client   | `httpx`                     | `0.28.1`  |
| Logging       | `structlog`                 | `25.5.0`  |
| Env           | `python-dotenv`             | `1.2.1`   |
| Testing       | `pytest`                    | `9.0.2`   |
| Testing       | `pytest-asyncio`            | `1.1.0`   |
| Testing       | `pytest-cov`                | `7.0.0`   |
| Formatting    | `black`                     | `26.1.0`  |
| Linting       | `ruff`                      | `0.15.4`  |
| Type checking | `mypy`                      | `1.19.1`  |

## Infrastructure (`infra/terraform`)

| Area                  | Technology                  | Version       |
| --------------------- | --------------------------- | ------------- |
| Terraform CLI         | required                    | `>= 1.6.0`    |
| DigitalOcean provider | `digitalocean/digitalocean` | `>= 2.34.0`   |
| DOKS Kubernetes       | target                      | `1.29.1-do.0` |
| Managed Redis         | target                      | `7`           |
| Region                | default                     | `blr1`        |

## Data Platform

| Area              | Technology            | Notes                                |
| ----------------- | --------------------- | ------------------------------------ |
| Database          | Supabase / PostgreSQL | Version not pinned in repo manifests |
| Schema management | SQL migrations        | 29 files in `supabase/migrations/`   |

### Additional Backend Dependencies (Priority 5)

| Area       | Module                         | Version                  |
| ---------- | ------------------------------ | ------------------------ |
| Redis      | `github.com/redis/go-redis/v9` | latest                   |
| Encore SQL | `encore.dev/storage/sqldb`     | via `encore.dev v1.52.1` |

### Additional Web Dependencies (Priority 5)

| Area  | Package   | Version |
| ----- | --------- | ------- |
| Redis | `ioredis` | latest  |

### Authorization Service Integration

| Area | Technology | Version |
| --- | --- | --- |
| Fine-grained auth engine | OpenFGA HTTP API | external service |
| Web adapter | `apps/web/src/lib/auth/openfga.ts` | in-repo adapter |

## Notes

1. Versions shown are declared ranges from package manifests, not resolved/installed versions. Exact installed versions are in `pnpm-lock.yaml`.
2. The `agno` AI framework is pinned at `agno==2.5.5` in `requirements.txt`.
3. `services/` (Go, Python) is outside the pnpm workspace but registered in Nx via `project.json` files with shell-based targets.
