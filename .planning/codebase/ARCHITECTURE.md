# Architecture Overview

> Last updated: 2026-04-25
> Verified against: `CLAUDE.md`, `AGENTS.md`, source files in `apps/`, `packages/`, `services/`, `docs/`, `infra/`, `supabase/migrations/`

---

## High-Level Design

Khanect OMNI is a **multi-tenant hospital management platform** serving 5–10 hospitals in Hyderabad, India. It follows a **modular monolith** pattern on the backend and a **monorepo** pattern for the full stack.

The architecture separates concerns into three client surfaces (web, patient mobile, staff mobile), a Go backend with Encore.go, a PostgreSQL database with RLS-based tenant isolation, and an AI voice/chat service built on Genkit and LiveKit.

All patient data is hosted in India (DigitalOcean BLR1 region) to comply with the DPDP Act 2023.

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│                              Client Layer                                    │
│  ┌──────────────┐  ┌──────────────────┐  ┌──────────────────┐               │
│  │  Web (React) │  │  Patient Mobile  │  │   Staff Mobile   │               │
│  │ TanStack Start│  │   Expo / RN      │  │   Expo / RN      │               │
│  └──────┬───────┘  └────────┬─────────┘  └────────┬─────────┘               │
└─────────┼───────────────────┼─────────────────────┼─────────────────────────┘
          │                   │                     │
          ▼                   ▼                     ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           API / Boundary Layer                               │
│  ┌─────────────────────────────┐  ┌─────────────────────────────────────┐   │
│  │  Server Functions (TanStack │  │  tRPC / Encore API (mobile + agent) │   │
│  │  Start) — JWT interceptor   │  │  — JWT / bearer validation          │   │
│  │  + tenant context           │  │                                     │   │
│  └─────────────┬───────────────┘  └──────────────────┬──────────────────┘   │
└────────────────┼─────────────────────────────────────┼──────────────────────┘
                 │                                     │
                 ▼                                     ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                          Backend Services (Go Encore)                        │
│  ┌─────────┬─────────┬─────────┬─────────┬─────────┬─────────┬─────────┐    │
│  │  auth   │ tenant  │ patients│appoint- │ billing │inventory│  abdm   │    │
│  │         │         │         │ ments   │         │         │         │    │
│  └─────────┴─────────┴─────────┴─────────┴─────────┴─────────┴─────────┘    │
│  ┌─────────┬─────────┬─────────┬─────────┬─────────┬─────────┬─────────┐    │
│  │  agent  │inpatient│ referrals│reports │  jobs   │  rbac   │  mobile │    │
│  │(AI/voice│         │         │         │         │         │         │    │
│  └─────────┴─────────┴─────────┴─────────┴─────────┴─────────┴─────────┘    │
│  ┌─────────┬─────────┬───────────────────────────────────────────────────┐   │
│  │auditlog │security │ observability (auth + agent metrics/logging)      │   │
│  │         │  jwt    │                                                   │   │
│  └─────────┴─────────┴───────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                              Data Layer                                      │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │  PostgreSQL 16 (CloudNativePG) — multi-tenant with RLS policies     │    │
│  │  ├─ auth schema (Supabase Auth)                                     │    │
│  │  └─ public schema (app data: tenants, patients, appointments, ...)  │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│  ┌─────────────────────────┐  ┌─────────────────────────────────────────┐   │
│  │  Redis 7.4 (StatefulSet)│  │  Supabase Services (GoTrue, PostgREST,  │   │
│  │  — rate limiting, JWT   │  │  Realtime, Kong) self-hosted on DOKS    │   │
│  │    replay cache         │  │                                         │   │
│  └─────────────────────────┘  └─────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## System Components

| Component | Technology | Purpose | Key Files |
|-----------|------------|---------|-----------|
| **Web Dashboard** | TanStack Start + Vite+ (`vp`) + React 19 | Primary web surface for admin, provider, staff, facilities, fulfillment, and platform personas | `apps/web-vite/app/routes/`, `apps/web-vite/app/components/`, `apps/web-vite/app/lib/server-fns/` |
| **Patient Mobile** | Expo SDK 55 + React Native 0.83.0 | Patient-facing app: appointments, records, billing, voice AI, emergency | `apps/mobile-patient/src/app/`, `apps/mobile-patient/src/components/` |
| **Staff Mobile** | Expo SDK 55 + React Native 0.83.0 | Staff-facing app: ward rounds, tasks, barcode scanning, alerts, clinical notes | `apps/mobile-staff/src/app/`, `apps/mobile-staff/src/components/` |
| **Backend API** | Go 1.26 + Encore.go v1.52.1 | Modular monolith exposing REST APIs per service with Encore codegen | `services/backend/`, `services/backend/*/api.go`, `services/backend/*/service.go` |
| **AI / Voice Service** | Genkit v1.6.1 + LiveKit (server-sdk-go/v2) | STT → LLM → TTS pipeline, voice gateway, chat/query agent, triage, booking | `services/backend/agent/`, `services/backend/agent/livekit_agent.go`, `services/backend/agent/api.go` |
| **Database** | PostgreSQL 16 (CloudNativePG) | Primary relational store with per-service databases for Encore + shared public schema for Supabase | `supabase/migrations/`, `services/backend/*/migrations/` |
| **Auth Service** | Supabase Auth (GoTrue) + custom JWT validation | JWT issuance, session management, role claims | `services/backend/auth/`, `apps/web-vite/app/lib/auth/`, `apps/mobile-*/src/lib/auth/` |
| **Authorization** | OpenFGA | Fine-grained relation-based authorization (24 types); shadow mode in production | `config/openfga/authorization-model.fga`, `apps/web-vite/app/lib/auth/check.ts` |
| **Cache** | Redis 7.4 (DOKS StatefulSet) | Rate limiting, JWT replay protection, auth circuit breaker caching | `services/backend/security/redis_client.go`, `apps/web-vite/app/lib/auth/cache.ts` |
| **Data Layer** | TanStack Query + Valibot contracts | Shared hooks, query options, and runtime contracts used by web and mobile | `packages/data-layer/src/` |
| **API Client** | tRPC (Zod schemas) | Type-safe API client types and mobile contracts | `packages/api-client/src/` |
| **UI Primitives** | shadcn/ui + Base UI + Tailwind CSS v4 | Shared React component library for web | `packages/ui/src/components/` |
| **Shared Utils** | TypeScript | Validators, env loaders, constants, navigation, Supabase helpers, mobile UI tokens | `packages/shared/src/` |

---

## Data Flow

### Web Request Flow

1. **Browser** loads `omni.khanect.com` → TanStack Start SSR/hydration via `app/client.tsx`.
2. **Route Guard** (`_authenticated.tsx`, `_platform.tsx`, persona layouts) checks session via `getBrowserTenantSession()`.
3. **Server Function Call** (`createServerFn`) triggers `jwtInterceptorMiddleware` (client-side) to inject Supabase JWT into `Authorization` header.
4. **Server-side Middleware** `tenantFunctionMiddleware` validates JWT via Supabase `getUser()`, resolves `profiles` row for `tenantId` + `role`, and builds `TenantFunctionContext`.
5. **Authorization** (optional) `authorizationCheckMiddleware` calls OpenFGA check in `shadow` mode (logs but does not block).
6. **Data Access** Server function queries Supabase (server-side client with cookie header) or calls backend Encore APIs.
7. **Database** RLS policies automatically filter by `tenant_id` using `current_setting('app.current_tenant')`.
8. **Audit** `auditMutationMiddleware` logs `data_write` events to `audit_logs` table.
9. **Response** Serialized JSON returned to browser; TanStack Query caches result.

### Mobile Request Flow

1. **App** uses Expo Router file-based routing.
2. **Auth** Supabase session stored in `expo-secure-store`; token refreshed automatically.
3. **Data Fetching** tRPC client (`packages/api-client`) or TanStack Query hooks (`packages/data-layer`) call backend.
4. **Offline** WatermelonDB persists data locally; `sync/worker.ts` replays pending changes when online.
5. **Voice** (patient app) connects to LiveKit room via token from backend `agent/livekit_token.go`.

### Backend Request Flow

1. **Encore Router** receives HTTP request; `encore.gen.go` handles routing.
2. **Auth Middleware** (`auth/middleware.go`) validates bearer token, extracts claims, builds `UserContext`.
3. **Tenant Middleware** (`tenant/middleware.go`) injects `TenantContext` into Go context.
4. **RBAC Middleware** (`rbac/middleware.go`) checks coarse-grained role permissions.
5. **Service Handler** executes business logic with tenant-scoped database queries.
6. **Audit Logger** (`auditlog/auditlog.go`) writes structured audit events.
7. **Response** JSON serialized via Encore.

---

## Communication Patterns

| Pattern | Used Between | Protocol/Method |
|---------|--------------|-----------------|
| Server Functions | Web ↔ Supabase / Backend | TanStack Start `createServerFn` over HTTP POST/GET with JWT in `Authorization` header |
| tRPC | Mobile ↔ Backend | tRPC over HTTP with bearer token |
| REST APIs | External / AI endpoints ↔ Backend | Encore-generated REST (`encore:api`) with JSON payloads |
| Raw HTTP | AI Agent queries | `encore:api public raw` for streaming/WS compatibility in `services/backend/agent/api.go` |
| WebSocket | Voice clients ↔ LiveKit | LiveKit SDK (WebRTC + signaling) |
| Database Queries | Backend ↔ PostgreSQL | Encore `sqldb.Database` with pgx/v5 |
| Direct DB | Web server functions ↔ Supabase | `@supabase/supabase-js` server client with cookie auth |
| Offline Sync | Mobile ↔ Local DB | WatermelonDB (SQLite) with sync queue replay |
| Push Notifications | Backend ↔ Mobile | Expo Push via `expo-notifications` |
| Cache | Backend ↔ Redis | `go-redis/v9` for rate limiting, replay cache |

---

## Deployment Architecture

| Environment | Platform | Notes |
|-------------|----------|-------|
| **Production Web** | DOKS BLR1 — `apps-production` namespace | 2 replicas, Node.js HTTP wrapper (`infra/docker/web-vite-start.mjs`), health/readiness probes at `/api/health` |
| **Production Backend** | DOKS BLR1 — same cluster | Encore Docker build → DOCR → K8s CronJobs + Deployments; manual deploy via `workflow_dispatch` |
| **Production AI/Voice** | DOKS BLR1 — `voice` namespace | LiveKit server 2 replicas, dedicated TURN LB (`turn.voice.khanect.com`, `209.38.127.32`) |
| **Production Database** | DOKS BLR1 — `supabase` namespace | CloudNativePG (PG 16), 10 databases, self-hosted Supabase stack (GoTrue, PostgREST, Realtime, Kong) |
| **Production AuthZ** | DOKS BLR1 — `auth` namespace | OpenFGA server 2 replicas, store `01KMAFXRDVDKGQAP3VQT11STQD`, model published, `shadow` mode |
| **Production Redis** | DOKS BLR1 — `data` namespace | Redis 7.4 StatefulSet for rate limiting and replay cache |
| **DNS / Domain** | Hostinger | `omni.khanect.com`, `db.khanect.com`, `voice.khanect.com`, `turn.voice.khanect.com` |
| **CI/CD Runners** | Hostinger VPS (`194.164.149.3`) | 2× self-hosted runners, 3GB RAM each; NX affected builds; Playwright E2E (12 specs) |
| **Staging** | **Removed** | All staging namespaces, DOCR tags, DNS records deleted in v0.5 |

---

## Security Architecture

| Layer | Mechanism | Implementation |
|-------|-----------|----------------|
| **Transport** | TLS 1.3 | DO LoadBalancer + Ingress NGINX termination |
| **Authentication** | Supabase Auth JWT (ECDSA) | `services/backend/auth/verifier.go`, `services/backend/security/jwt/validator.go` |
| **Cross-Origin Auth** | JWT Interceptor + Bearer header | `apps/web-vite/app/lib/server-fns/middleware/jwt-interceptor.ts` |
| **Session Replay Protection** | Redis-backed JTI cache | `services/backend/security/jwt/replay.go` |
| **Tenant Isolation** | RLS policies + app-level enforcement | `supabase/migrations/004_rls_policies.sql`, `docs/10-system/auth-and-security.md` |
| **Authorization** | OpenFGA relation model (24 types) | `config/openfga/authorization-model.fga`, `apps/web-vite/app/lib/auth/check.ts` |
| **Canary Enforcement** | Per-tenant enforce override | `OPENFGA_ENFORCE_CANARY_TENANTS` env var |
| **Rate Limiting** | Redis sliding window + fallback | Backend tRPC rate limiting, auth circuit breaker |
| **Audit Logging** | Structured JSON to `audit_logs` table | `services/backend/auditlog/auditlog.go`, DPDP Act 2023 compliant |
| **Secret Management** | K8s Secrets + GitHub Secrets | `web-vite-env` K8s secret; never committed to git |
| **Network Policies** | K8s NetworkPolicy | `infra/k8s/base/network-policies.yaml`, `allow-ingress-nginx` allows port 3000 |
| **Emergency Access** | Break-glass flow | `services/backend/auth/emergency.go` |
| **PII Masking** | SHA-256 user masking in logs | `services/backend/observability/auth/logging.go` |

---

## Scalability & Performance

| Aspect | Strategy | Implementation |
|--------|----------|----------------|
| **Frontend Bundle** | Code splitting + vendor chunks | Rolldown groups for `livekit` and `ui` in `apps/web-vite/vite.config.ts` |
| **Compression** | Brotli + Gzip | `vite-plugin-compression2` in production build |
| **Source Maps** | Disabled in production | `sourcemap: false` unless `SOURCEMAP=true` |
| **Query Caching** | TanStack Query with reduced gcTime | `gcTime: 5min` (down from 30min) in `apps/web-vite/app/lib/query-client.ts` |
| **Prefetching** | Viewport-based prefetch | `defaultPreload: "intent"` (upgraded to `viewport` per `CLAUDE.md`) |
| **Lazy Loading** | Suspense + dynamic imports | `VideoCallDialog`, router devtools, landing effects lazy-loaded |
| **Font Loading** | `font-display: swap` | Eliminates FOIT |
| **Backend Caching** | Redis for JWT replay + rate limits | `services/backend/security/redis_client.go` |
| **DB Connection Pooling** | pgx/v5 via Encore | Per-service database connections |
| **Test Sharding** | 4 parallel shards | `VITEST_SHARD` / `VITEST_SHARD_TOTAL` in CI and local |
| **CI Optimization** | NX affected builds | Only builds/tests changed projects |

---

## Architecture Decisions

| Decision | Context | Consequences |
|----------|---------|--------------|
| **Encore.go for backend** | Wanted structured Go services with codegen, DB migrations, and observability out of the box | Fast service scaffolding; `encore.gen.go` files auto-generated; tied to Encore's conventions |
| **TanStack Start instead of Next.js** | Previous Next.js+tRPC surface removed; needed SPA-like behavior with SSR option | File-based routing in `app/routes/`; server functions replace API routes; no `pages/` directory |
| **Supabase self-hosted on DOKS** | DPDP Act 2023 requires data residency in India | Full control over PG 16 + Auth + Realtime; operational overhead vs managed Supabase |
| **OpenFGA in shadow mode** | Fine-grained authorization is complex; need operator review before enforce | All checks logged but not blocking; canary tenants can be enforced individually |
| **JWT Interceptor pattern** | Web app on `localhost:3000` / `omni.khanect.com`, Supabase Auth on `db.khanect.com` — cross-origin cookies don't work | Client middleware injects JWT into every server function request; server middleware validates it |
| **Database-per-service (Encore) + shared public schema (Supabase)** | Backend services need isolation; web server functions need direct Supabase access | 8+ Encore databases + 1 Supabase web DB; migrations split between `services/backend/*/migrations/` and `supabase/migrations/` |
| **WatermelonDB on mobile** | Staff need offline ward rounds; patients need offline records | SQLite-backed offline-first with sync queue replay; adds native dependency complexity |
| **LiveKit for voice** | Needed real-time voice AI with low latency in India | Dedicated TURN LB; STT (Sarvam) → LLM (Genkit/Anthropic/Google) → TTS (Sarvam) pipeline |
| **Monorepo with pnpm workspaces + Nx** | Three apps + four packages sharing types and UI | `workspace:*` dependencies; NX affected caching; unified toolchain via `vp` (Vite+) |
| **Phosphor icons only** | Previously had Lucide + Radix + Phosphor | Reduced bundle size; unified icon factory in `apps/web-vite/app/components/icons/phosphor.tsx` |
| **Removed staging environment** | Cost optimization + reduced operational surface | ~$19/mo savings; production-only deploys with canary ingress |

---

## [UNVERIFIED] Areas

- The exact number of Encore databases (stated as "8 Encore databases + 1 Supabase web database" in `CLAUDE.md`) was not independently counted from `encore.app` or infra configs.
- The full list of 24 OpenFGA types is truncated in `config/openfga/authorization-model.fga` (only ~12 types visible in the first 80 lines); the complete model is in `config/openfga/model.json`.
- Some backend services (`jobs`, `reports`, `fulfillment`) have limited public API documentation; their exact endpoint surfaces were not exhaustively enumerated.
- The mobile EAS build workflow store submission status is blocked pending Apple/Google Developer accounts.
- ABDM callback verification is blocked pending sandbox credentials.
