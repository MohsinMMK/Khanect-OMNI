# Technology Stack

> Last updated: 2026-04-30

## Overview

Khanect OMNI is a multi-tenant hospital management platform built as a TypeScript/Go monorepo. The stack is optimized for DPDP Act 2023 compliance (all patient data stays in India) with self-hosted infrastructure on DigitalOcean BLR1. The architecture follows a "thick backend, thin client" pattern: web and mobile clients call server functions (TanStack Start) or tRPC, while the Go Encore backend owns all domain logic, AI orchestration, and tenant isolation.

## Frontend

| Technology | Version | Purpose | Location |
|-----------|---------|---------|----------|
| React | 19.2.5 | UI library | `apps/web-vite/` |
| TanStack Start | 1.167.42 | Full-stack React framework (SSR + server functions) | `apps/web-vite/` |
| TanStack Router | 1.168.23 | File-based routing | `apps/web-vite/app/routes/` |
| TanStack Query | 5.99.2 | Server-state caching | `packages/data-layer/` |
| TanStack Form | 1.29.0 | Form state management | `apps/web-vite/` |
| TanStack Table | 8.21.3 | Data tables | `apps/web-vite/` |
| TanStack Virtual | 3.13.24 | Virtual scrolling | `apps/web-vite/` |
| Vite+ (VP) | 0.1.18 | Build tool (Vite alias via pnpm override, Rolldown bundler) | `apps/web-vite/vite.config.ts` |
| Tailwind CSS | 4.2.2 | Utility-first CSS | `apps/web-vite/postcss.config.mjs` |
| tw-animate-css | 1.4.0 | Tailwind animations | `apps/web-vite/` |
| shadcn/ui | 4.3.1 | Component system (Base UI / `base-mira` style) | `packages/ui/` |
| Phosphor Icons | 2.1.10 | Icon library (sole icon set; `lucide-react` and `@radix-ui/react-icons` removed) | `apps/web-vite/`, `packages/ui/` |
| Valibot | 1.3.1 | Runtime validation (data-layer) | `packages/data-layer/` |
| Zod | 4.3.6 | Schema validation (api-client) | `packages/api-client/` |
| next-themes | 0.4.6 | Theme switching (emerald/sky/teal, runtime switchable) | `apps/web-vite/`, `packages/ui/` |
| GSAP | 3.15.0 | Animation library | `apps/web-vite/` |
| Lenis | 1.3.23 | Smooth scrolling | `apps/web-vite/` |
| Embla Carousel | 8.6.0 | Carousels | `apps/web-vite/`, `packages/ui/` |
| Recharts | 3.8.1 | Charts | `apps/web-vite/`, `packages/ui/` |
| react-day-picker | 9.14.0 | Date picker | `apps/web-vite/`, `packages/ui/` |
| input-otp | 1.4.2 | OTP input | `apps/web-vite/`, `packages/ui/` |
| vaul | 1.1.2 | Drawers | `packages/ui/` |
| sonner | 2.0.7 | Toasts | `packages/ui/` |
| cmdk | 1.1.1 | Command palette | `packages/ui/` |
| react-resizable-panels | 4.10.0 | Resizable panels | `packages/ui/` |
| react-grid-layout | 2.2.3 | Grid layouts | `apps/web-vite/` |
| date-fns | 4.1.0 | Date formatting | `apps/web-vite/`, `packages/ui/`, `packages/data-layer/` |
| class-variance-authority | 0.7.1 | Component variants | `packages/ui/` |
| tailwind-merge | 3.5.0 | Tailwind class merging | `packages/ui/` |
| clsx | 2.1.1 | Conditional classes | `packages/ui/` |
| @fontsource-variable/inter | 5.2.8 | Font (package present; runtime import removed in v0.5 bundle optimization) | `apps/web-vite/` |
| @fontsource-variable/outfit | 5.2.8 | Font | `apps/web-vite/` |

### Shell / Layout System

The web app uses a persona-based shell architecture:

| Element | Detail |
|---------|--------|
| `TopNav.tsx` | Top navigation bar replacing the legacy `MobileHeader` |
| `AdminSidebar` | Persona-driven sidebar with dropdown groups for admin |
| Sidebar expanded width | 240px (`w-60`) |
| Sidebar collapsed width | 64px (`w-16`) |
| Right sidebar | Drawer-only pattern (480px drawer); rail removed |
| Icon sizing | Nav icons 20px (`size-5`), body text 16px (`text-base`), sidebar labels 14px (`text-sm`) |
| Padding | 16px (`p-4`) enforced by layout components |
| Spacing | `gap-*` utilities (no `space-y-*` or `space-x-*`) |
| Dropdown groups | Engagement, Compliance, AI & Tools (admin persona) |

### Bundle Optimizations (v0.5+)

| Optimization | Impact |
|--------------|--------|
| Production source maps disabled | -88% source map size |
| `@fontsource-variable/inter` import removed | -200KB JS/CSS |
| `gcTime` reduced 30min -> 5min | Lower memory pressure |
| Router prefetch upgraded `intent` -> `viewport` | Faster perceived load |
| `font-display: swap` added | Eliminates FOIT |
| `VideoCallDialog` lazy-loaded with `React.lazy` + `Suspense` | LiveKit only loads on demand |
| Rolldown code-splitting groups | `livekit` and `ui` vendor chunks |
| `@source` path in `globals.css` fixed | Correct Tailwind v4 package scanning |

## Backend

| Technology | Version | Purpose | Location |
|-----------|---------|---------|----------|
| Go | 1.26.0 | Backend language | `services/backend/` |
| Encore.go | v1.52.1 | Go framework (API routing, infra, DB) | `services/backend/go.mod` |
| Genkit | v1.6.1 | AI orchestration framework | `services/backend/agent/` |
| golang-jwt/jwt/v5 | v5.3.1 | JWT validation | `services/backend/security/jwt/` |
| pgx/v5 | v5.9.2 | PostgreSQL driver | `services/backend/go.mod` (indirect) |
| go-redis/v9 | v9.18.0 | Redis client | `services/backend/` |
| LiveKit server-sdk-go/v2 | v2.16.2 | LiveKit server integration | `services/backend/agent/` |
| LiveKit media-sdk | 2026-04-09 | Media processing | `services/backend/agent/` |
| LiveKit protocol | v1.45.3 | LiveKit protocol definitions | `services/backend/agent/` |
| pion/webrtc/v4 | v4.2.11 | WebRTC | `services/backend/agent/` |
| pion/opus | 2026-04-15 | Opus codec | `services/backend/agent/` |
| Sentry Go | v0.45.1 | Error tracking | `services/backend/` |
| Prometheus client_golang | v1.23.2 | Metrics | `services/backend/` |
| excelize/v2 | v2.10.1 | Excel export | `services/backend/billing/` |
| sony/gobreaker | v1.0.0 | Circuit breaker | `services/backend/agent/` |
| gorilla/websocket | v1.5.4 | WebSocket | `services/backend/` |
| google/uuid | v1.6.0 | UUID generation | `services/backend/` |
| golang.org/x/crypto | v0.50.0 | Crypto utilities | `services/backend/` |
| Google GenAI SDK | v1.54.0 | Gemini API | `services/backend/agent/` (indirect) |
| Anthropic SDK (Go) | v1.37.0 | Claude API | `services/backend/agent/` (indirect) |

## Mobile

| Technology | Version | Purpose | Location |
|-----------|---------|---------|----------|
| Expo SDK | 55.0.15 | Mobile framework | `apps/mobile-patient/`, `apps/mobile-staff/` |
| React Native | 0.83.0 | Native UI | `apps/mobile-patient/`, `apps/mobile-staff/` |
| Expo Router | 55.0.12 | File-based routing | `apps/mobile-patient/`, `apps/mobile-staff/` |
| NativeWind | 4.2.3 | Tailwind for RN | `apps/mobile-patient/`, `apps/mobile-staff/` |
| Tailwind CSS (mobile) | 3.4.19 | Utility CSS | `apps/mobile-patient/`, `apps/mobile-staff/` |
| WatermelonDB | 0.28.0 | Offline-first database | `apps/mobile-patient/`, `apps/mobile-staff/` |
| Zustand | 5.0.3 | State management | `apps/mobile-patient/`, `apps/mobile-staff/` |
| Phosphor React Native | 3.0.4 | Icons | `apps/mobile-patient/`, `apps/mobile-staff/` |
| LiveKit React Native | 2.10.0 | Video calls | `apps/mobile-patient/` |
| LiveKit React Native WebRTC | 144.0.0 | WebRTC for RN | `apps/mobile-patient/` |
| @config-plugins/react-native-webrtc | 14.0.0 | Expo plugin for WebRTC | `apps/mobile-patient/` |
| react-native-reanimated | 4.3.0 | Animations | `apps/mobile-patient/`, `apps/mobile-staff/` |
| react-native-safe-area-context | 5.7.0 | Safe areas | `apps/mobile-patient/`, `apps/mobile-staff/` |
| react-native-screens | 4.24.0 | Screen optimization | `apps/mobile-patient/`, `apps/mobile-staff/` |
| react-native-svg | 15.15.4 | SVG rendering | `apps/mobile-patient/`, `apps/mobile-staff/` |
| react-native-worklets | 0.8.1 | Worklet runtime | `apps/mobile-patient/`, `apps/mobile-staff/` |
| expo-secure-store | 55.0.13 | Secure storage | `apps/mobile-patient/`, `apps/mobile-staff/` |
| expo-notifications | 55.0.19 | Push notifications | `apps/mobile-patient/`, `apps/mobile-staff/` |
| expo-camera | 55.0.15 | Camera (staff app) | `apps/mobile-staff/` |
| expo-document-picker | 55.0.8 | File picker (staff app) | `apps/mobile-staff/` |
| expo-local-authentication | 55.0.13 | Biometric auth (patient app) | `apps/mobile-patient/` |
| expo-font | 55.0.4 | Font loading | `apps/mobile-patient/`, `apps/mobile-staff/` |
| expo-asset | 55.0.15 | Asset management | `apps/mobile-patient/`, `apps/mobile-staff/` |
| expo-haptics | 55.0.14 | Haptic feedback | `apps/mobile-patient/`, `apps/mobile-staff/` |
| expo-linking | 55.0.13 | Deep linking | `apps/mobile-patient/`, `apps/mobile-staff/` |
| expo-status-bar | 55.0.4 | Status bar control | `apps/mobile-patient/`, `apps/mobile-staff/` |
| expo-constants | 55.0.14 | Constants | `apps/mobile-patient/`, `apps/mobile-staff/` |
| @react-native-async-storage/async-storage | 3.0.2 | Async storage | `apps/mobile-patient/`, `apps/mobile-staff/` |
| @react-native-community/netinfo | 12.0.1 | Network info | `apps/mobile-patient/`, `apps/mobile-staff/` |

## Database & Storage

| Technology | Version | Purpose | Location |
|-----------|---------|---------|----------|
| PostgreSQL | 16.8 | Primary database | `infra/k8s/supabase/cloudnative-pg.yaml` |
| CloudNativePG | 1.25.1 | PG operator (K8s) | `infra/k8s/supabase/cloudnative-pg.yaml` |
| Redis | 7.4.7-alpine | Cache / sessions / rate limiting | `infra/k8s/base/redis.yaml` |
| Supabase Storage | [UNVERIFIED] | Object storage (documents, PDFs) | `apps/web-vite/app/lib/server/storage/` |
| WatermelonDB | 0.28.0 | Mobile offline sync | `apps/mobile-patient/`, `apps/mobile-staff/` |
| Gotenberg | 8 [UNVERIFIED] | HTML-to-PDF conversion | `.env.example` |

## Infrastructure & DevOps

| Technology | Version | Purpose | Location |
|-----------|---------|---------|----------|
| DigitalOcean Kubernetes (DOKS) | [UNVERIFIED] | K8s cluster BLR1 | `infra/terraform/doks.tf` |
| Terraform | >= 1.6.0 | IaC | `infra/terraform/` |
| DigitalOcean provider | >= 2.34.0 | Terraform provider | `infra/terraform/main.tf` |
| Helm | [UNVERIFIED] | LiveKit deployment | `infra/livekit/values.production.yaml` |
| Kustomize | [UNVERIFIED] | K8s manifest management | `infra/k8s/` |
| kubectl | [UNVERIFIED] | K8s CLI | `.github/workflows/deploy-production.yaml` |
| ingress-nginx | [UNVERIFIED] | Ingress controller | `infra/k8s/base/ingress.yaml` |
| cert-manager | [UNVERIFIED] | TLS (Let's Encrypt) | `infra/k8s/base/ingress.yaml` |
| Docker | [UNVERIFIED] | Containerization | `infra/docker/` |
| DigitalOcean Container Registry | [UNVERIFIED] | Image registry | `infra/terraform/main.tf` |
| GitHub Actions | [UNVERIFIED] | CI/CD | `.github/workflows/` |
| Self-hosted runners | [UNVERIFIED] | CI runners on Hostinger VPS | `.github/workflows/ci.yaml` |
| Nx | 22.6.5 | Monorepo task runner | `package.json` |
| pnpm | 10.33.0 | Package manager / workspaces | `package.json`, `pnpm-workspace.yaml` |
| Node.js | >= 25.0.0 | Runtime | `package.json` |
| TypeScript | 6.0.3 | Type system | `package.json` |

### LiveKit Infrastructure

| Component | Detail |
|-----------|--------|
| LiveKit server | Self-hosted on DOKS BLR1 (`voice` namespace) |
| TURN LB | `livekit-turn-blr1` at `209.38.127.32` |
| TURN DNS | `turn.voice.khanect.com` |
| Backend URL | Internal K8s service: `livekit-livekit-server.voice.svc.cluster.local:80` |
| Ports | UDP 50000-60000 required for media |

### OpenFGA Infrastructure

| Component | Detail |
|-----------|--------|
| Server | 2 replicas in `auth` namespace on DOKS BLR1 |
| Production Store ID | `01KMAFXRDVDKGQAP3VQT11STQD` (name: `khanect-omni`) |
| Production Model ID | `01KMAFYH20WW80C93MFG644649` |
| Model | v1.1, 24 types |
| Mode | `shadow` (logging, not enforcing) |
| Canary | `OPENFGA_ENFORCE_CANARY_TENANTS` env var for per-tenant enforce |
| Transformer | `scripts/openfga/transform-model.mjs` (`@openfga/syntax-transformer`) |
| Tuple sync | `scripts/openfga/sync-tuples.mjs` (all 24 types) |

## Key Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| @openfga/sdk | 0.9.5 | OpenFGA client (web) |
| @openfga/syntax-transformer | 0.2.1 | OpenFGA model transformer |
| @supabase/supabase-js | 2.104.0 | Supabase client |
| @supabase/ssr | 0.10.2 | Supabase SSR helpers |
| @trpc/client | 11.16.0 | tRPC client |
| @trpc/server | 11.16.0 | tRPC server |
| @livekit/components-react | 2.9.20 | LiveKit React components (web) |
| livekit-client | 2.18.4 | LiveKit client SDK (web + mobile) |
| @tanstack/valibot-form-adapter | 0.42.1 | Form validation adapter |
| @tanstack/react-store | 0.11.0 | Reactive store |
| msw | 2.13.4 | Mock Service Worker (tests) |
| happy-dom | 20.9.0 | DOM environment (tests) |
| @testing-library/react | 16.3.2 | React testing utilities |
| @testing-library/jest-dom | 6.9.1 | DOM matchers (tests) |
| @testing-library/user-event | 14.6.1 | User event simulation (tests) |
| @axe-core/playwright | 4.11.2 | Accessibility testing |
| @playwright/test | 1.59.1 | E2E testing |
| rollup-plugin-visualizer | 7.0.1 | Bundle analysis |
| vite-plugin-compression2 | 2.5.3 | gzip/brotli compression |

## Build & Development Tools

| Tool | Version | Purpose |
|------|---------|---------|
| vp (vite-plus) | 0.1.18 | Unified Vite+ CLI (`fmt`, `lint`, `test`, `build`, `staged`, `analyze`) |
| @voidzero-dev/vite-plus-core | 0.1.18 | Vite core override (Rolldown bundler) |
| @voidzero-dev/vite-plus-test | 0.1.18 | Vitest override |
| @vitejs/plugin-react | 6.0.1 | React Vite plugin |
| @tanstack/router-plugin | 1.167.22 | Router codegen |
| @tanstack/react-router-devtools | 1.166.13 | Router devtools |
| shadcn | 4.3.1 | Component CLI |
| nx | 22.6.5 | Monorepo orchestration |
| @tanstack/cli | 0.64.1 | TanStack CLI |
| playwright | 1.59.1 | Browser automation |
| vitest | 0.1.18 (via VP) | Unit testing |
| @babel/core | 7.29.0 | Mobile transpilation |

## Environment Requirements

| Requirement | Version | Notes |
|-------------|---------|-------|
| Node.js | >= 25.0.0 | Required by all packages |
| pnpm | >= 10.0.0 | Package manager; workspace enabled |
| Go | 1.26.0 | Backend development |
| Encore CLI | [UNVERIFIED] | Backend framework CLI |
| Docker | [UNVERIFIED] | Required for Encore tests |
| kubectl | [UNVERIFIED] | K8s deployment |
| Terraform | >= 1.6.0 | Infrastructure provisioning |
| Python | [UNVERIFIED] | Some scripts (`scripts/`) use `.mjs` / `.sh` |

## Backend Services (Encore)

The Go backend is organized into 20+ service packages (72 `*_test.go` files across 21 packages):

| Service | Purpose | Test Files |
|---------|---------|------------|
| `agent` | AI voice/chat, Genkit, LiveKit integration | 10+ |
| `auth` | JWT, token refresh, emergency access | 4+ |
| `tenant` | Multi-tenant isolation | 2+ |
| `rbac` | Role-based permissions | 2+ |
| `patients` | Patient CRUD | 2+ |
| `appointments` | Scheduling | 3+ |
| `billing` | Invoices, claims, payments | 4+ |
| `inventory` | Hospital inventory | 2+ |
| `reports` | Medical reports | 2+ |
| `abdm` | Ayushman Bharat Digital Mission | 4+ |
| `jobs` | Background jobs | 2+ |
| `security` | JWT validation, audit | 3+ |
| `observability` | Metrics, logging | 2+ |
| `inpatient` | Wards, beds, admissions | 3+ |
| `mobile` | Mobile API surface | 2+ |
| `referrals` | Cross-hospital referrals | 2+ |
| `fulfillment` | Lab/radiology fulfillment | 2+ |
| `auditlog` | Audit logging | 1+ |
| `idempotency` | Idempotency keys | 1+ |

---

> **Note:** Items marked `[UNVERIFIED]` could not be precisely confirmed from the codebase at scan time. Verify against running infrastructure, package lockfiles, or documentation before making architectural decisions.
