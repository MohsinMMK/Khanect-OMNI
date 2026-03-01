# Khanect Omni Health
Last Updated: 2026-02-26


**Multi-tenant Hospital Management SaaS Platform**

Khanect Omni Health is a role-based, multi-tenant operating system for hospitals. It segments the hospital experience into four distinct personas to reduce cognitive load and improve operational efficiency.

## Latest Update (February 25, 2026)

- **Completed Phase 21** - All 21 project phases finished
- **Mobile Apps** - Patient & Staff mobile apps (Expo SDK 54, React Native 0.82.0)
- **ABDM Compliance** - India health data compliance integration
- **Base UI Migration** - Migrated from Radix UI to Base UI (native `render` prop pattern)
- **TypeScript Fixes** - All pre-existing errors resolved (Zod 4 API, test setup)
- **Context7 Integration** - Documentation context API integrated
- **Carl + GSD Workflow** - Hybrid AI workflow system implemented
- **Phase Verification Refresh** - Phases 01-21 verification artifacts updated under `.phaseverify/`
- **Deploy Preflight Validation** - `preflight:web-runtime:deploy` and `build:web:deploy` validated with required env vars
- Added runtime color theme system with 5 palettes: `slate`, `warm`, `cool`, `sage`, `rose`
- Theme persistence via `localStorage`
- Semantic token cleanup across all components

## Key Features

### 1. Command Center (Admin Persona)

- **Goal**: "See business health in 3 seconds"
- **Features**: Occupancy charts, financial metrics, staff heatmaps, global oversight.
- **Route**: `/super-admin` / `/dashboard`

### 2. Provider (Clinical Persona)

- **Goal**: "Reduce clicks, get to patient context immediately"
- **Features**: Swipeable patient cards, prioritized task streams, smart clinical alerts.
- **Route**: `/provider`

### 3. Fulfillment (Service Persona)

- **Goal**: "Process ticket, move to next"
- **Features**: Kanban boards for Pharmacy/Lab, inventory warnings, high-density queues.
- **Route**: `/fulfillment`

### 4. Taskmaster (Facilities Persona)

- **Goal**: "Job Open â†’ Job Done"
- **Features**: Binary job completion, simple mobile-first UI for housekeeping/maintenance.
- **Route**: `/facilities`

### 5. Analytics Engine

- **Features**: Recharts-based visualization of occupancy, revenue, and efficiency trends.
- **Route**: `/analytics`

---

## Tech Stack

- **Framework**: [Next.js 16.2.0](https://nextjs.org/) (App Router)
- **Mobile**: [Expo SDK 54](https://expo.dev/) + React Native 0.82.0
- **Language**: [TypeScript 5.9.2](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS v4.0.14](https://tailwindcss.com/)
- **UI Components**: [Base UI](https://base-ui.com/)
- **Database**: [Supabase](https://supabase.com/) (PostgreSQL)
- **Auth**: Supabase Auth
- **Package Manager**: [pnpm](https://pnpm.io/) + [Nx](https://nx.dev/)

---

## Getting Started

### Prerequisites

- Node.js 18+ and pnpm 10+
- Supabase Account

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
   Create a `.env.local` file:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
   UPSTASH_REDIS_REST_URL=your_upstash_redis_rest_url
   UPSTASH_REDIS_REST_TOKEN=your_upstash_redis_rest_token
   ```

4. **Run Development Server**
   ```bash
   pnpm nx run web:dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Build & Deploy

To create a production build:

```bash
pnpm nx run-many -t build --all
```

For web deploy pipelines with strict runtime env preflight:

```bash
pnpm nx run web:build-deploy
```

To run the production build locally:

```bash
pnpm nx run web:start
```

## For AI Assistants

This repository contains agent-specific documentation:

| File | Purpose |
|------|---------|
| `AGENTS.md` | **Primary agent guide** â€” architecture, stack, conventions, phases |
| `CLAUDE.md` | Claude-specific context and phase tracking |
| `GEMINI.md` | Gemini-specific context and phase tracking |
| `.planning/codebase/CONCERNS.md` | Dependency version tracking and technical debt |
| `.planning/codebase/` | Detailed codebase documentation (STACK, ARCHITECTURE, CONVENTIONS) |

> **Start here:** `AGENTS.md` contains the comprehensive project overview.

---

## License

Proprietary software developed by Khanect AI Automation Agency.
