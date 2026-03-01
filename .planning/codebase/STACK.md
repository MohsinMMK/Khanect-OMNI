# Technology Stack

**Analysis Date:** 2026-02-28

## Languages

**TypeScript (Primary - Frontend)**
- Version: 5.9.2
- Used in: `apps/web/` Next.js frontend, `apps/mobile-patient/`, `apps/mobile-staff/` React Native apps, `packages/shared/` shared types
- JSX/TSX for React components

**Go (Backend - Microservices)**
- Version: 1.22
- Used in: `services/backend/` with Encore.dev framework
- Modules: `auth/`, `appointments/`, `patients/`, `billing/`, `abdm/`, `inventory/`, `reports/`, `rbac/`, `tenant/`, `observability/`, `fhir/`, `security/`
- Key dependencies: `encore.dev v1.46.2`, `github.com/golang-jwt/jwt/v5 v5.2.0`, `github.com/jackc/pgx/v5 v5.5.5` (PostgreSQL driver)

**Python (AI Service)**
- Version: 3.8+ (not pinned)
- Used in: `projects/feature-stack-migration/services/ai/` - FastAPI-based AI service
- Framework: FastAPI 0.115.0 with Uvicorn 0.32.0 ASGI server
- ML/AI: OpenAI API client 1.52.0, Anthropic Claude 0.39.0

**SQL (Database)**
- PostgreSQL (via Supabase)
- Database migrations in `supabase/migrations/`
- Schema includes: patients, appointments, invoices, users, push_tokens, audit_logs, consent_records, wards, inventory, reports tables

## Runtime

**Environment:**
- Node.js (version compatible with Next.js 16+)
- Bun package manager and runtime (primary for monorepo)
- Go 1.22 runtime for backend services
- Python 3.8+ for AI service (Uvicorn ASGI)
- Kubernetes 1.29+ for production deployment

**Package Manager:**
- Bun (primary for monorepo workspace)
- npm/yarn compatible (Next.js, Mobile apps)
- go mod (Go backend)
- pip (Python AI service)

## Frameworks

**Core Web:**
- **Next.js** 16.1.6 (`apps/web/`) - React SSR with App Router, built-in API routes, middleware
- **React** 19.2.3 (web) / 18.3.1 (mobile) - UI library

**Core Mobile:**
- **React Native** 0.82.0 (`apps/mobile-patient/`, `apps/mobile-staff/`)
- **Expo** 54.0.0 - Build system, runtime, tooling for iOS/Android
- **Expo Router** 5.0.0 - Navigation for mobile

**Core Backend:**
- **Encore.dev** 1.46.2 - Go microservices framework with automatic API generation, infrastructure as code
- **FastAPI** 0.115.0 - Python async web framework (AI service)

**UI & Styling:**
- **Base UI** 1.2.0 + Base UI Components 1.0.0-rc.0 (`apps/web/`)
- **Radix UI** 1.4.3 - Headless component library
- **Tailwind CSS** 4.0.14 (web) / 3.4.0 (mobile)
- **Tailwind PostCSS** 4 - PostCSS plugin
- **NativeWind** 4.1.0 - Tailwind for React Native

**Form & Validation:**
- **Zod** 4.3.6 - TypeScript schema validation
- **Pydantic** 2.9.0 (Python AI service) - Data validation

**State Management:**
- **Zustand** 5.0.3 (`apps/mobile-patient/`, `apps/mobile-staff/`)
- **TanStack React Query** 5.66.0 (`apps/mobile-patient/`)

**Animation:**
- **Framer Motion** 12.20.4 (`apps/web/`)
- **GSAP** 3.14.2 (`apps/web/`)
- **React Native Reanimated** 4.0.0 (mobile)

**Data & Utilities:**
- **Recharts** 3.7.0 (charting, web)
- **date-fns** 4.1.0 (date utilities)
- **dnd-kit** 6.3.1 (drag-drop, web)

**Icon Libraries:**
- **lucide-react** 0.575.0 (web) / lucide-react-native 0.454.0 (mobile)
- **@tabler/icons-react** 3.37.1 (web)
- **@remixicon/react** 4.9.0 (web)

**Database & Auth:**
- **@supabase/supabase-js** 2.97.0 - Supabase client (web, mobile)
- **@supabase/ssr** 0.8.0 (`apps/web/`) - SSR utilities
- **github.com/golang-jwt/jwt** v5.2.0 - JWT for Go
- **python-jose** 3.3.0 - JWT for Python

**Mobile Native Features:**
- **@react-native-async-storage/async-storage** 2.1.0
- **@react-native-community/netinfo** 12.0.1 - Network status
- **expo-secure-store** 15.0.0 - Secure storage
- **expo-local-authentication** 16.0.0 - Biometric auth
- **expo-notifications** 0.30.0 - Push notifications
- **expo-barcode-scanner** 14.0.1 (`apps/mobile-staff/`)
- **expo-camera** 17.0.0 (`apps/mobile-staff/`)
- **react-native-screens** 4.24.0
- **react-native-safe-area-context** 5.0.0
- **react-native-svg** 15.15.3

**Observability:**
- **@sentry/nextjs** 10.39.0 (`apps/web/`) - Error tracking
- **structlog** 24.4.0 (Python AI service) - Structured logging

**Testing:**
- **vitest** 3.0.0 - Test runner (web, staff app)
- **@testing-library/react** 16.0.0
- **@testing-library/jest-dom** 6.6.0
- **jsdom** 26.0.0
- **pytest** 8.3.0 (Python)
- **pytest-asyncio** 0.24.0
- **pytest-cov** 5.0.0

**Build & Dev:**
- **TypeScript** 5.9.2 - Type checking
- **ESLint** 9 - Linting
- **eslint-config-next** 16.1.6
- **@vitejs/plugin-react** 4.3.0
- **@tailwindcss/postcss** 4

**Python Dev Tools:**
- **python-dotenv** 1.0.0 - Environment variables
- **black** 24.10.0 - Code formatter
- **ruff** 0.7.0 - Linter
- **mypy** 1.13.0 - Type checker

## Key Dependencies

**Critical (Deployment Blocking):**
- `@supabase/supabase-js` 2.97.0 - Database and auth
- `next` 16.1.6 - Web framework
- `react` 19.2.3, 18.3.1 - UI rendering
- `encore.dev` 1.46.2 - Go backend runtime
- `fastapi` 0.115.0 - AI service

**Infrastructure:**
- `github.com/jackc/pgx/v5` v5.5.5 - PostgreSQL driver (Go)
- `uvicorn[standard]` 0.32.0 - ASGI server (Python)
- `@sentry/nextjs` 10.39.0 - Error tracking

**AI/ML:**
- `openai` 1.52.0 - OpenAI integration
- `anthropic` 0.39.0 - Claude integration

**Integration Services:**
- Resend - Email delivery
- WhatsApp Business API - Messaging
- Upstash Redis - Caching and rate limiting

## Configuration

**Environment Variables:**

*Web Runtime (Critical):*
- `NEXT_PUBLIC_SUPABASE_URL` - Supabase endpoint
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Public auth key

*Web Runtime (Server/Deploy):*
- `SUPABASE_SERVICE_ROLE_KEY` - Server database access
- `UPSTASH_REDIS_REST_URL` - Redis endpoint
- `UPSTASH_REDIS_REST_TOKEN` - Redis auth

*Integrations (Optional):*
- `SENTRY_DSN` - Error tracking
- `RESEND_API_KEY` - Email service
- `RESEND_FROM_EMAIL` - Sender address
- `WHATSAPP_TOKEN` - WhatsApp API
- `WHATSAPP_PHONE_NUMBER_ID` - WhatsApp sender ID
- `JOB_FAILURE_WEBHOOK_URL` - Job failure webhook

*Mobile Runtime:*
- `EXPO_PUBLIC_SUPABASE_URL` - Supabase endpoint
- `EXPO_PUBLIC_SUPABASE_ANON_KEY` - Public auth key
- `EXPO_PUBLIC_API_URL` - Mobile API endpoint

*Python AI Service:*
- `JWT_SECRET` - Supabase JWT secret
- `OPENAI_API_KEY` - OpenAI key
- `ANTHROPIC_API_KEY` - Anthropic key
- `LOG_LEVEL` - Logging level
- Additional rate limiting, CORS, and safety config

**Build Configuration:**
- TypeScript: `tsconfig.json` in each app
- Tailwind: Tailwind 4 with PostCSS
- Next.js: Configured with Sentry (conditional)
- Bun: Monorepo with workspaces
- Encore: `encore.app` config file in `services/backend/`
- FastAPI: Standard uvicorn/Python setup

**Web Runtime Preflight:**
- Custom script: `scripts/run-web-command.mjs`
- Verifies runtime before build/deploy

## Platform Requirements

**Development:**
- Bun or Node.js + npm
- Go 1.22+ (backend)
- Python 3.8+ (AI service)
- TypeScript 5.9.2
- Docker (optional)
- Terraform (infrastructure)

**Production:**

*Compute:*
- DigitalOcean Kubernetes Service (DOKS) 1.29+
- Multiple node pools (system, app, data)
- Staging: 2-4 nodes (s-2vcpu-4gb)
- Production: 3-10 nodes (s-4vcpu-8gb), HA control plane
- Region: Bangalore (blr1) for India compliance

*Data & Storage:*
- Supabase (PostgreSQL managed)
- DigitalOcean Spaces or Supabase Storage
- Upstash Redis (serverless)

*Infrastructure:*
- Terraform 1.6.0+ (DigitalOcean 2.34.0+, Kubernetes 2.24.0+)
- nginx-ingress for routing
- cert-manager for TLS
- DigitalOcean DNS

*CI/CD:*
- GitHub Actions (implied by contract tests)
- Container registry for deployments

---

*Stack analysis: 2026-02-28*
