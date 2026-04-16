# Stack Overview

Khanect OMNI is a multi-tenant hospital management platform built as a pnpm monorepo. It combines a modern React web dashboard, two Expo/React Native mobile apps, a Go backend powered by Encore.go, and an AI voice service using Genkit and LiveKit.

---

## Languages & Runtimes

| Language | Runtime | Version | Usage |
|----------|---------|---------|-------|
| TypeScript | Node.js | >= 25.0.0 | Web frontend, mobile apps, shared packages, scripts |
| Go | Go runtime | 1.26.0 | Encore backend services (`services/backend/`) |
| YAML / JSON | — | — | K8s manifests, Terraform, CI/CD, config |
| SQL | PostgreSQL | 16 | Primary database (CloudNativePG on DOKS) |

- **Package Manager:** `pnpm@10.33.0` (enforced via `packageManager` field)
- **Node Engine:** `>=25.0.0` required across all workspace packages

---

## Frameworks & Libraries

### Web Dashboard — `apps/web-vite/`

| Category | Technology | Version |
|----------|------------|---------|
| Meta-framework | TanStack Start | 1.167.16 |
| Router | TanStack React Router | 1.168.10 |
| UI Framework | React | 19.2.4 |
| Bundler | Vite+ (`vite-plus`) | 0.1.16 |
| Styling | Tailwind CSS | 4.2.2 |
| UI Primitives | `@base-ui/react` | 1.3.0 |
| Component System | shadcn/ui (base-mira style) | 4.2.0 CLI |
| Icons | `@phosphor-icons/react` | 2.1.10 |
| Forms | `@tanstack/react-form` + Valibot adapter | 1.28.6 / 0.42.1 |
| Data Fetching | `@tanstack/react-query` | 5.90.21 |
| Tables | `@tanstack/react-table` | 8.21.3 |
| Virtualization | `@tanstack/react-virtual` | 3.13.23 |
| Charts | Recharts | 3.8.0 |
| State | `@tanstack/react-store` | 0.9.3 |
| Voice | `@livekit/components-react` + `livekit-client` | 2.9.20 / 2.18.1 |
| Auth Client | `@supabase/ssr` + `@supabase/supabase-js` | 0.9.0 / 2.102.1 |
| Authorization | `@openfga/sdk` | 0.9.4 |
| Carousel | `embla-carousel-react` | 8.6.0 |
| Date Picker | `react-day-picker` | 9.14.0 |
| OTP Input | `input-otp` | 1.4.2 |
| Toasts | `sonner` | 2.0.7 |
| Themes | `next-themes` | 0.4.6 |
| Sheets | `vaul` | 1.1.2 |
| Panels | `react-resizable-panels` | 4.9.0 |
| Layout | `react-grid-layout` | 2.2.3 |
| Fonts | `@fontsource-variable/inter` / `outfit` | 5.2.8 |

### Patient Mobile — `apps/mobile-patient/`

| Category | Technology | Version |
|----------|------------|---------|
| Framework | Expo SDK | 55.0.15 |
| Router | Expo Router | 55.0.12 |
| UI Framework | React Native | 0.85.0 |
| React | React | 19.2.4 |
| Styling | NativeWind v4 | 4.2.3 |
| Tailwind | Tailwind CSS | 3.4.19 |
| CSS Interop | `react-native-css-interop` | 0.2.2 |
| Animation | `react-native-reanimated` | 4.2.1 |
| Worklets | `react-native-worklets` | 0.7.4 |
| Safe Area | `react-native-safe-area-context` | 5.6.2 |
| Screens | `react-native-screens` | 4.23.0 |
| SVG | `react-native-svg` | 15.15.3 |
| Icons | `phosphor-react-native` | 3.0.4 |
| Offline DB | `@nozbe/watermelondb` | 0.28.0 |
| Observables | `@nozbe/with-observables` | 1.6.0 |
| Storage | `@react-native-async-storage/async-storage` | 2.2.0 |
| NetInfo | `@react-native-community/netinfo` | 11.5.2 |
| Voice | `@livekit/react-native` + `@livekit/react-native-webrtc` | 2.10.0 / 137.0.2 |
| Expo Plugin | `@livekit/react-native-expo-plugin` | 1.0.2 |
| LiveKit Client | `livekit-client` | 2.18.1 |
| Auth | `@supabase/supabase-js` | 2.102.1 |
| Query | `@tanstack/react-query` | 5.90.21 |
| tRPC | `@trpc/client` | 11.12.0 |
| State | `zustand` | 5.0.3 |
| Haptics | `expo-haptics` | 55.0.14 |
| Notifications | `expo-notifications` | 55.0.19 |
| Secure Store | `expo-secure-store` | 55.0.13 |
| Local Auth | `expo-local-authentication` | 55.0.13 |
| AV | `expo-av` | 15.0.2 |
| Asset | `expo-asset` | 55.0.15 |

### Staff Mobile — `apps/mobile-staff/`

Same core stack as `mobile-patient` with these differences:

- **Scanner:** `expo-barcode-scanner` ~14.0.1, `expo-camera` ~55.0.15
- **Document Picker:** `expo-document-picker` ~55.0.8
- **No LiveKit** installed

### Shared Packages

| Package | Purpose | Key Dependencies |
|---------|---------|------------------|
| `packages/api-client/` | tRPC schemas & client | `@trpc/client` ^11.12.0, `@trpc/server` ^11.12.0, `zod` ^4.3.6 |
| `packages/data-layer/` | Query hooks & Valibot contracts | `@tanstack/react-query` ^5.90.21, `valibot` ^1.3.1 |
| `packages/shared/` | Utilities, types, validators, Supabase helpers | `@supabase/supabase-js` ^2.102.1, `react` 19.2.4, `react-native` 0.85.0, `valibot` ^1.3.1, `zod` ^4.3.6 |
| `packages/ui/` | shadcn/ui primitives & components | `@base-ui/react` ^1.3.0, `@phosphor-icons/react` ^2.1.10, `class-variance-authority`, `recharts` 3.8.0, etc. |

### Backend — `services/backend/`

| Category | Technology | Version / Source |
|----------|------------|------------------|
| Framework | Encore.go | `encore.dev` v1.52.1 |
| Language | Go | 1.26.0 |
| AI Orchestration | Firebase Genkit | `github.com/firebase/genkit/go` v1.4.0 |
| LLM — Anthropic | Claude SDK | `github.com/anthropics/anthropic-sdk-go` v1.19.0 |
| Auth / JWT | `golang-jwt/jwt/v5` | v5.2.0 |
| Database Driver | `jackc/pgx/v5` | v5.7.6 |
| Excel Export | `xuri/excelize/v2` | v2.10.1 |
| Rate Limiting / Cache | `redis/go-redis/v9` | v9.18.0 |
| Circuit Breaker | `sony/gobreaker` | v1.0.0 |
| WebRTC | `pion/webrtc/v4` | v4.2.6 |
| Opus | `pion/opus` | indirect |
| LiveKit Server SDK | `livekit/server-sdk-go/v2` | v2.16.0 |
| LiveKit Protocol | `livekit/protocol` | v1.45.0 |
| LiveKit Media SDK | `livekit/media-sdk` | indirect |
| Observability | Prometheus client, Sentry | `prometheus/client_golang` v1.23.2, `sentry-go` v0.43.0 |
| UUID | `google/uuid` | v1.6.0 |
| Crypto | `golang.org/x/crypto` | v0.48.0 |
| WebSockets | `gorilla/websocket` | v1.5.4-0.20250319132907-e064f32e3674 |

### Backend Services (Encore packages)

| Service | Files | Purpose |
|---------|-------|---------|
| `agent` | 73 | AI voice/chat orchestration with Genkit |
| `auth` | 14 | Bearer token validation, JWT, session context |
| `abdm` | 16 | ABDM integration (HIP/HIU callbacks) |
| `billing` | 11 | Billing, invoices, payments, GST |
| `appointments` | 6 | Scheduling & slots |
| `patients` | 6 | Patient records |
| `inpatient` | 9 | Inpatient charts & wards |
| `inventory` | 4 | Inventory management |
| `jobs` | 9 | Background jobs & cron |
| `reports` | 7 | Reporting engine |
| `mobile` | 5 | Mobile sync endpoints |
| `auditlog` | 3 | DPDP-compliant audit logging |
| `rbac` | 5 | Role-based access helpers |
| `tenant` | 5 | Tenant isolation utilities |
| `security` | 5 | JWT validation, replay protection |
| `observability` | 8 | Metrics, alerts, structured logging |
| `idempotency` | 7 | Idempotency key handling |
| `test` | 2 | Test utilities |

---

## Build Tools & Bundlers

| Tool | Version | Purpose | Config File |
|------|---------|---------|-------------|
| **Vite+** (`vite-plus`) | 0.1.16 | Web bundler & dev server for `apps/web-vite` | `apps/web-vite/vite.config.mjs` |
| **Vite+ Test** (`vitest`) | 0.1.16 | Unit testing (via pnpm override) | `apps/web-vite/vitest.config.mjs` |
| **Encore** | 1.52.1 | Go backend framework & deployment | `services/backend/encore.app` |
| **Nx** | 22.6.4 | Monorepo task orchestration & caching | `nx.json` |
| **pnpm** | 10.33.0 | Package manager & workspace linker | `pnpm-workspace.yaml` |
| **Tailwind CSS** | 4.2.2 (web), 3.4.19 (mobile) | Utility-first styling | `apps/web-vite/postcss.config.mjs`, mobile `tailwind.config.js` |
| **PostCSS** | — | Tailwind v4 plugin pipeline | `apps/web-vite/postcss.config.mjs` |
| **TypeScript** | 6.0.2 | Type checking across all TS packages | `tsconfig.json` (per package) |
| **ESLint** | 10.0.3 | Linting | root `package.json` |
| **Playwright** | 1.58.2 | E2E testing | `apps/web-vite/package.json` |
| **Docker** | — | Local services & image builds | `infra/docker/docker-compose.local.yaml` |
| **Terraform** | >= 1.6.0 | DO infrastructure provisioning | `infra/terraform/*.tf` |

### Vite+ Custom Configuration

- **`apps/web-vite/vite.config.mjs`**
  - Uses `@tanstack/react-start/plugin/vite` for TanStack Start
  - `vite-plugin-compression2` for gzip + brotli in production
  - `rollup-plugin-visualizer` for bundle analysis (`--mode analyze`)
  - Custom manual chunk splitting for `livekit` and `ui` runtime modules
  - Aliases: `@/*` → `src/`, `@khanect/ui` → `packages/ui/src`, `@khanect/data-layer` → `packages/data-layer/src`

### Metro Configuration (Mobile)

- **`apps/mobile-patient/metro.config.js`**
- **`apps/mobile-staff/metro.config.js`**
  - Base: `expo/metro-config`
  - Wrapped with `nativewind/metro`
  - Monorepo resolver from `scripts/metro-monorepo-resolver`
  - Web empty modules configured for `better-sqlite3` (and `@livekit/react-native` on patient)

---

## Package Management

- **Workspace tool:** pnpm workspaces
- **Workspace definition:** `pnpm-workspace.yaml`
  ```yaml
  packages:
    - apps/*
    - packages/*
  ```
- **Overrides** (in `pnpm-workspace.yaml`):
  - `vite` → `npm:@voidzero-dev/vite-plus-core@0.1.16`
  - `vitest` → `npm:@voidzero-dev/vite-plus-test@0.1.16`
- **Trusted dependencies:** `nx`, `sharp`, `unrs-resolver`
- **Ignored scripts:** `sharp`, `unrs-resolver`

---

## Configuration Files (with paths)

### Root / Monorepo

| File | Purpose |
|------|---------|
| `package.json` | Root scripts, dev dependencies, engines, packageManager |
| `pnpm-workspace.yaml` | Workspace globs, pnpm overrides, package extensions |
| `nx.json` | Nx caching, target defaults, named inputs |
| `.env.example` | Canonical reference for all environment variables |
| `.env.local` | Local secrets (gitignored) |

### Web

| File | Purpose |
|------|---------|
| `apps/web-vite/package.json` | Web app dependencies & scripts |
| `apps/web-vite/vite.config.mjs` | Vite+ build, aliases, chunk splitting, compression |
| `apps/web-vite/vitest.config.mjs` | Test configuration |
| `apps/web-vite/tsconfig.json` | TypeScript paths, bundler resolution, strict mode |
| `apps/web-vite/tanstack-router.config.ts` | File-based routing config |
| `apps/web-vite/postcss.config.mjs` | Tailwind CSS v4 PostCSS plugin |
| `apps/web-vite/components.json` | shadcn/ui CLI config (base-mira style) |

### Mobile

| File | Purpose |
|------|---------|
| `apps/mobile-patient/package.json` | Patient app dependencies |
| `apps/mobile-patient/tailwind.config.js` | NativeWind v4 + custom colors |
| `apps/mobile-patient/metro.config.js` | Metro + NativeWind + monorepo resolver |
| `apps/mobile-staff/package.json` | Staff app dependencies |
| `apps/mobile-staff/tailwind.config.js` | NativeWind v4 + custom colors |
| `apps/mobile-staff/metro.config.js` | Metro + NativeWind + monorepo resolver |

### Shared Packages

| File | Purpose |
|------|---------|
| `packages/ui/package.json` | UI primitives exports (barrel + sub-path) |
| `packages/ui/components.json` | shadcn/ui monorepo component config |
| `packages/ui/src/index.ts` | Barrel exports |
| `packages/api-client/package.json` | tRPC/Zod client package |
| `packages/data-layer/package.json` | React Query + Valibot contracts |
| `packages/shared/package.json` | Multi-entry shared utilities |

### Backend

| File | Purpose |
|------|---------|
| `services/backend/go.mod` | Go module definition |
| `services/backend/encore.app` | Encore app ID (`khanect-backend-66p2`) |

### Infrastructure

| File | Purpose |
|------|---------|
| `infra/terraform/main.tf` | DO provider, VPC, registry, firewall |
| `infra/terraform/doks.tf` | DOKS cluster & node pools |
| `infra/terraform/database.tf` | CloudNativePG / managed PG (commented) |
| `infra/terraform/redis.tf` | Managed Valkey (commented) |
| `infra/k8s/supabase/cloudnative-pg.yaml` | PostgreSQL 16 cluster manifest |
| `infra/k8s/base/redis.yaml` | In-cluster Redis StatefulSet |
| `infra/livekit/values.staging.yaml` | LiveKit Helm values (staging) |
| `infra/livekit/values.production.yaml` | LiveKit Helm values (production) |
| `infra/docker/docker-compose.local.yaml` | Local backend + Redis |

---

## Key Dependencies Table

| Dependency | Version | Where Used |
|------------|---------|------------|
| `react` | 19.2.4 | Web, mobile, `packages/ui`, `packages/shared` |
| `react-dom` | 19.2.4 | Web |
| `react-native` | 0.85.0 | Mobile apps, `packages/shared` |
| `expo` | ~55.0.15 | Mobile apps |
| `expo-router` | ~55.0.12 | Mobile apps |
| `tanstack/react-start` | 1.167.16 | Web |
| `tanstack/react-router` | 1.168.10 | Web |
| `tanstack/react-query` | 5.90.21 | Web, mobile |
| `tanstack/react-form` | 1.28.6 | Web |
| `@base-ui/react` | 1.3.0 | Web, `packages/ui` |
| `tailwindcss` | 4.2.2 (web) / 3.4.19 (mobile) | All surfaces |
| `nativewind` | 4.2.3 | Mobile apps |
| `valibot` | 1.3.1 | Web, `packages/data-layer`, `packages/shared` |
| `zod` | 4.3.6 | `packages/api-client`, `packages/shared` |
| `@trpc/client` / `@trpc/server` | 11.12.0 | `packages/api-client`, mobile apps |
| `@supabase/supabase-js` | 2.102.1 | Web, mobile, backend |
| `@supabase/ssr` | 0.9.0 | Web |
| `@livekit/components-react` | 2.9.20 | Web |
| `@livekit/react-native` | 2.10.0 | Mobile patient |
| `livekit-client` | 2.18.1 | Web, mobile patient |
| `@openfga/sdk` | 0.9.4 | Web |
| `@phosphor-icons/react` | 2.1.10 | Web, `packages/ui` |
| `phosphor-react-native` | 3.0.4 | Mobile apps |
| `recharts` | 3.8.0 | Web, `packages/ui` |
| `@nozbe/watermelondb` | 0.28.0 | Mobile apps |
| `encore.dev` | 1.52.1 | Backend |
| `genkit` (Go) | 1.4.0 | Backend `agent/` |
| `vite-plus` | 0.1.16 | Web build/dev |
| `nx` | 22.6.4 | Monorepo tasks |
| `pnpm` | 10.33.0 | Package management |
