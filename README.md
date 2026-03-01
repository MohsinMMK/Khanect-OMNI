# Khanect Omni Health

**Multi-tenant Hospital Management SaaS Platform**

Khanect Omni Health is a role-based, multi-tenant operating system for hospitals. It segments the hospital experience into four distinct personas to reduce cognitive load and improve operational efficiency.

## Key Features

### 1. Command Center (Admin Persona)
- **Goal**: "See business health in 3 seconds"
- Occupancy charts, financial metrics, staff heatmaps, global oversight
- **Route**: `/dashboard`

### 2. Provider (Clinical Persona)
- **Goal**: "Reduce clicks, get to patient context immediately"
- Swipeable patient cards, prioritized task streams, smart clinical alerts
- **Route**: `/provider`

### 3. Fulfillment (Service Persona)
- **Goal**: "Process ticket, move to next"
- Kanban boards for Pharmacy/Lab, inventory warnings, high-density queues
- **Route**: `/fulfillment`

### 4. Taskmaster (Facilities Persona)
- **Goal**: "Job Open -> Job Done"
- Binary job completion, simple mobile-first UI for housekeeping/maintenance
- **Route**: `/facilities`

### 5. Analytics Engine
- Recharts-based visualization of occupancy, revenue, and efficiency trends
- **Route**: `/analytics`

### 6. Mobile Apps
- **Patient app** — appointments, health records, messages, profile
- **Staff app** — tasks, alerts, barcode scanning, schedule

### 7. AI Agents
- Triage, booking, billing, clinical decision support, and compliance agents
- FastAPI service with safety guardrails

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Web** | [Next.js 16.1.6](https://nextjs.org/) (App Router), React 19, [Tailwind CSS 4](https://tailwindcss.com/), [Base UI](https://base-ui.com/) |
| **Mobile** | [Expo SDK 55](https://expo.dev/), React Native 0.83, NativeWind |
| **Backend** | Go 1.24, [Encore.go](https://encore.dev/) v1.52.1 |
| **AI** | Python, [FastAPI](https://fastapi.tiangolo.com/) 0.135.0 |
| **API** | [tRPC](https://trpc.io/) v11 (single `/api/trpc` endpoint) |
| **Database** | PostgreSQL via [Supabase](https://supabase.com/), RLS tenant isolation |
| **Auth** | Supabase Auth (JWT) |
| **Workspace** | [pnpm](https://pnpm.io/) + [Nx](https://nx.dev/) |
| **Testing** | Vitest (TS), Go stdlib (Go), pytest (Python) |
| **Infra** | DigitalOcean (Terraform), Kubernetes (Kustomize), Docker |

---

## Getting Started

### Prerequisites

- Node.js 18+ and pnpm 10+
- Go 1.24+ (for backend)
- Python 3.12+ (for AI service)
- Supabase account

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/khanect/omni-health.git
   cd omni-health
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Environment Setup**

   Create `.env.local` in `apps/web/`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
   ```

4. **Run Development Server**
   ```bash
   pnpm nx run web:dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

5. **Run Backend** (optional)
   ```bash
   cd services/backend
   encore run
   ```

6. **Run AI Service** (optional)
   ```bash
   cd services/ai
   pip install -r requirements.txt
   uvicorn app.main:app --reload
   ```

---

## Build & Test

```bash
# Build all workspaces
pnpm nx run-many -t build --all

# Full verification gate (lint + typecheck + test + build)
pnpm nx run-many -t lint,typecheck,test,build --all

# Web only
pnpm nx run web:build

# Go backend tests
cd services/backend && go test ./...

# AI service tests
cd services/ai && pytest
```

---

## Project Structure

```
apps/
  web/                    Next.js hospital dashboard
  mobile-patient/         Expo patient app
  mobile-staff/           Expo staff app
packages/
  api-client/             tRPC client factory + Zod input schemas
  shared/                 Shared types, validators, Supabase client
services/
  backend/                Go backend (12 service packages)
  ai/                     Python AI service (5 agents)
infra/
  docker/                 Dockerfiles + docker-compose
  k8s/                    Kubernetes manifests
  terraform/              DigitalOcean IaC
supabase/
  migrations/             29 PostgreSQL migration files
```

## For AI Assistants

| File | Purpose |
|------|---------|
| `CLAUDE.md` | Claude Code project instructions — architecture, conventions, commands |
| `.planning/codebase/` | Detailed codebase documentation (ARCHITECTURE, STACK, STRUCTURE, CONVENTIONS, CONCERNS, INTEGRATIONS, TESTING) |
| `FIXES_NEEDED.md` | Known gaps and priority tracking |

---

## License

Proprietary software developed by Khanect AI Automation Agency.
