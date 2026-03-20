# Technology Stack

> Comprehensive documentation of all technologies, frameworks, and tools used in Khanect OMNI.

## Overview

Khanect OMNI is a multi-tenant hospital management platform built with a modern polyglot stack. The architecture follows a monorepo pattern with TypeScript frontend/mobile clients and a Go-based backend.

---

## Languages

| Language | Version | Usage |
|----------|---------|-------|
| **TypeScript** | ^5.9.3 | Frontend (Next.js), mobile (Expo/React Native), shared packages |
| **Go** | 1.24+ | Backend services with Encore.go framework |
| **SQL** | PostgreSQL 16 | Database migrations and queries |
| **YAML** | - | Kubernetes manifests, CI/CD workflows, configuration |
| **CSS/Tailwind** | v4.2.1 | Styling with OKLCH semantic tokens |

---

## Runtime Environments

| Runtime | Version | Purpose |
|---------|---------|---------|
| **Node.js** | ^22 (via .nvmrc) | JavaScript/TypeScript execution for web and mobile builds |
| **Go** | 1.24.1+ | Backend service runtime |
| **Deno/Bun** | ❌ Not used | Project explicitly uses pnpm, never Bun |

### Node.js Version Management
- `.nvmrc` file specifies Node version
- Use `nvm use` to switch to correct version

---

## Package Management & Build Tools

### Package Manager
| Tool | Version | Configuration |
|------|---------|---------------|
| **pnpm** | Latest (via corepack) | `pnpm-workspace.yaml` |

**Key constraints:**
- ❌ **Never use Bun** - `bun.lock` is gitignored
- Workspace defined in `pnpm-workspace.yaml`: `apps/*`, `packages/*`

### Monorepo Orchestration
| Tool | Version | Purpose |
|------|---------|---------|
| **Nx** | ^22.5.4 | Build orchestration, caching, affected builds |

**Configuration:** `nx.json`
- Default base: `main`
- Cached targets: `build`, `lint`, `test`, `typecheck`
- Build dependency graph: `^build` (builds dependencies first)

### Build Tools
| Tool | Version | Usage |
|------|---------|-------|
| **Next.js** | 16.2.0 | Web app bundling and SSR |
| **Webpack** | (via Next.js) | Production builds (`--webpack` flag) |
| **Turbopack** | (via Next.js) | Development builds (`NEXT_TURBO=1`) |
| **tsc** | ^5.9.3 | TypeScript compilation for packages |
| **Encore CLI** | v1.52.1 | Go backend build and deployment |
| **Vite** | (via vitest) | Test runner and bundling |

---

## Frontend Stack

### Web Application (`apps/web/`)

| Technology | Version | Purpose |
|------------|---------|---------|
| **Next.js** | 16.2.0 | React framework with App Router |
| **React** | 19.2.4 | UI library |
| **React DOM** | 19.2.4 | DOM renderer |
| **TypeScript** | ^5.9.3 | Type safety |

### UI Component Stack
| Technology | Version | Purpose |
|------------|---------|---------|
| **Base UI** | ^1.2.0, 1.0.0-rc.0 | Headless UI primitives (foundation) |
| **shadcn/ui** | ^4.0.3 | Component registry and CLI |
| **Tailwind CSS** | ^4.2.1 | Utility-first styling |
| **tw-animate-css** | ^1.4.0 | Tailwind animations |
| **tailwind-merge** | ^3.5.0 | Class name merging |
| **class-variance-authority** | ^0.7.1 | Component variant management |
| **clsx** | ^2.1.1 | Conditional class names |

### Design System
| Technology | Version | Purpose |
|------------|---------|---------|
| **@fontsource-variable/dm-sans** | ^5.2.8 | Typography |
| **Phosphor Icons** | ^2.1.10 (`@phosphor-icons/react`) | Primary icon set |
| **Remix Icon** | ^4.9.0 (`@remixicon/react`) | Secondary icons |
| **Tabler Icons** | ^3.40.0 (`@tabler/icons-react`) | Tertiary icons |
| **Lucide React** | ^0.577.0 | Additional icons |
| **next-themes** | ^0.4.6 | Theme management |

### Animation & Interactions
| Technology | Version | Purpose |
|------------|---------|---------|
| **Framer Motion** | ^12.35.2 | React animations |
| **GSAP** | ^3.14.2 | Advanced animations |

### Form & Data Input
| Technology | Version | Purpose |
|------------|---------|---------|
| **cmdk** | ^1.1.1 | Command palette |
| **react-day-picker** | ^9.14.0 | Date picker |
| **date-fns** | ^4.1.0 | Date utilities |
| **@dnd-kit/core** | ^6.3.1 | Drag and drop |
| **@dnd-kit/sortable** | ^10.0.0 | Sortable lists |

### Data Visualization
| Technology | Version | Purpose |
|------------|---------|---------|
| **Recharts** | ^3.8.0 | Charts and graphs |

### State Management & Data Fetching
| Technology | Version | Purpose |
|------------|---------|---------|
| **TanStack Query** | ^5.90.21 | Server state management |
| **tRPC Client** | ^11.12.0 | Type-safe API client |
| **tRPC React Query** | ^11.12.0 | tRPC + TanStack Query integration |
| **Zod** | ^4.3.6 | Schema validation |

### AI Integration (Web)
| Technology | Version | Purpose |
|------------|---------|---------|
| **AI SDK (OpenAI Compatible)** | ^2.0.35 | AI provider abstraction |
| **AI SDK React** | ^3.0.118 | React hooks for AI |
| **ai** | ^6.0.116 | Vercel AI SDK core |

### Compiler & Optimization
| Technology | Version | Purpose |
|------------|---------|---------|
| **babel-plugin-react-compiler** | 19.0.0-beta-af1b7da-20250417 | React compiler for optimization |

---

## Mobile Stack

### Patient App (`apps/mobile-patient/`)

| Technology | Version | Purpose |
|------------|---------|---------|
| **Expo** | ~55.0.5 | React Native framework |
| **React Native** | 0.83.2 | Native mobile UI |
| **React** | 19.2.4 | UI library |
| **Expo Router** | ~55.0.4 | File-based routing |

### Staff App (`apps/mobile-staff/`)
Same core stack as patient app with additional scanner capabilities.

### Mobile-Specific Dependencies
| Technology | Version | Purpose |
|------------|---------|---------|
| **NativeWind** | ^4.1.0 | Tailwind for React Native |
| **Zustand** | ^5.0.3 | State management |
| **TanStack Query** | ^5.66.0 | Server state |
| **WatermelonDB** | ^0.28.0 | Local database |
| **LiveKit React Native** | ^2.9.6 | Voice/WebRTC |
| **LiveKit WebRTC** | ^137.0.2 | Native WebRTC |
| **livekit-client** | ^2.17.3 | LiveKit client SDK |
| **Expo Secure Store** | ~55.0.8 | Secure storage |
| **Expo Local Authentication** | ~55.0.8 | Biometric auth |
| **Expo Notifications** | ~55.0.11 | Push notifications |
| **Expo AV** | ~15.0.2 | Audio/video |
| **React Native Reanimated** | 4.2.2 | Animations |
| **Expo Camera** | ~55.0.9 | Camera/scanning |
| **Expo Barcode Scanner** | ~14.0.1 | QR/barcode scanning |

---

## Backend Stack

### Core Framework (`services/backend/`)

| Technology | Version | Purpose |
|------------|---------|---------|
| **Go** | 1.24+ | Language |
| **Encore.go** | v1.52.1 | Go framework for microservices |
| **encore.dev** | v1.52.1 | Encore SDK |

### Database & Storage
| Technology | Version | Purpose |
|------------|---------|---------|
| **pgx** | v5.7.6 | PostgreSQL driver |
| **CloudNativePG** | PG 16 | Kubernetes PostgreSQL operator |

### Caching
| Technology | Version | Purpose |
|------------|---------|---------|
| **go-redis** | v9.18.0 | Redis client |
| **Redis** | 7.4 | In-cluster cache |

### Voice & WebRTC
| Technology | Version | Purpose |
|------------|---------|---------|
| **LiveKit Server SDK** | v2.16.0 | LiveKit SFU integration |
| **LiveKit Protocol** | v1.45.0 | LiveKit protocol definitions |
| **Pion WebRTC** | v4.2.6 | WebRTC implementation |
| **Pion Opus** | latest | Audio codec |
| **Gorilla WebSocket** | v1.5.4 | WebSocket client |

### AI & LLM (Go)
| Technology | Version | Purpose |
|------------|---------|---------|
| **Genkit Go** | v1.4.0 | AI pipelines and orchestration |
| **Anthropic SDK (Genkit)** | latest | Claude integration |
| **Google AI (Genkit)** | latest | Gemini integration |

### Authentication & Security
| Technology | Version | Purpose |
|------------|---------|---------|
| **golang-jwt** | v5.2.0 | JWT handling |
| **google/uuid** | v1.6.0 | UUID generation |

### Observability
| Technology | Version | Purpose |
|------------|---------|---------|
| **Prometheus Client** | v1.23.2 | Metrics collection |

### Circuit Breaker & Resilience
| Technology | Version | Purpose |
|------------|---------|---------|
| **Sony Gobreaker** | v1.0.0 | Circuit breaker pattern |

---

## Shared Packages

### API Client (`packages/api-client/`)
| Technology | Version | Purpose |
|------------|---------|---------|
| **tRPC Client** | ^11.12.0 | Type-safe client |
| **tRPC Server** | ^11.12.0 | Router types |
| **Zod** | ^4.3.6 | Schema validation |

### Shared (`packages/shared/`)
| Technology | Version | Purpose |
|------------|---------|---------|
| **Supabase JS** | ^2.99.0 | Database types and helpers |
| **Zod** | ^4.3.6 | Validators |

---

## Testing Stack

| Tool | Version | Usage |
|------|---------|-------|
| **Vitest** | ^4.0.18 | Unit testing (all packages) |
| **jsdom** | ^26.0.0 | DOM environment for tests |
| **@testing-library/react** | ^16.0.0 | React component testing |
| **@testing-library/jest-dom** | ^6.6.0 | DOM assertions |
| **@vitejs/plugin-react** | ^4.3.0 | Vite React plugin |
| **Playwright** | ^1.58.2 | E2E testing |
| **Go Test** | built-in | Go unit testing |

**Configuration:** `vitest.config.ts`
- Environment: `jsdom`
- Globals enabled
- Coverage: v8 provider

---

## Linting & Code Quality

| Tool | Version | Configuration |
|------|---------|---------------|
| **ESLint** | ^10.0.3 / ^9 | `eslint.config.*` |
| **eslint-config-next** | 16.2.0 | Next.js rules |
| **TypeScript** | ^5.9.3 | `tsconfig.base.json` |

---

## Key Configuration Files

| File | Purpose |
|------|---------|
| `package.json` | Root package scripts and dev dependencies |
| `pnpm-workspace.yaml` | Workspace configuration |
| `nx.json` | Nx monorepo configuration |
| `tsconfig.base.json` | Shared TypeScript paths |
| `vitest.config.ts` | Test runner configuration |
| `.nvmrc` | Node version specification |
| `vercel.json` | Vercel deployment config |
| `services/backend/encore.app` | Encore app configuration |
| `services/backend/go.mod` | Go dependencies |

---

## Version Summary

### Critical Versions (Locked)
| Package | Version | Notes |
|---------|---------|-------|
| next | 16.2.0 | Locked for stability |
| react | 19.2.4 | Latest stable |
| react-dom | 19.2.4 | Matches React |
| expo | ~55.0.5 | Expo SDK 55 |
| react-native | 0.83.2 | Matches Expo |
| go | 1.24+ | Go version |
| encore.dev | v1.52.1 | Backend framework |

### Update Strategy
- **Patch versions:** Auto-update via lockfile
- **Minor versions:** Monthly review
- **Major versions:** Planned migrations with testing
- **Never:** Use Bun instead of pnpm

---

## External Tooling Requirements

### Development
- Node.js 22+ (use nvm)
- pnpm (via corepack)
- Go 1.24+
- Encore CLI v1.52.1

### Infrastructure
- kubectl
- Docker
- Terraform (for DOKS)

### CI/CD
- GitHub Actions (self-hosted runners on Hostinger VPS)
- DigitalOcean Container Registry
- DigitalOcean Kubernetes (DOKS)
