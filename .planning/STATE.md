---
gsd_state_version: 1.0
milestone: v3.0
milestone_name: TanStack Start Migration + Mobile v2
status: in_progress
stopped_at: Phase 1 complete - Vite+ Foundation with TanStack Router initialized
last_updated: "2026-03-26T01:30:00.000Z"
progress:
  total_phases: 14
  completed_phases: 1
  current_phase: 2
  total_plans: TBD
  completed_plans: 0
---

# Session State

## Project Reference

See: .planning/PROJECT.md (updated 2026-03-26)

**Core value:** Unified, compliant hospital operations with AI agents  
**Current focus:** Phase 2 — Multi-Tenant Data Layer

## Position

**Milestone:** v3.0 TanStack Start Migration + Mobile v2  
**Phase:** 2  
**Status:** Foundation complete, starting data layer

## Phase Structure (v3.0)

| # | Phase | Goal | Status |
|---|-------|------|--------|
| 1 | Vite+ Foundation | TanStack Start with file-based routing | ✅ Complete |
| 2 | Multi-Tenant Data Layer | `@khanect/data-layer` package | 🔄 Starting |
| 3 | File-Based Routing | 40+ routes with auth guards | ⏳ Pending |
| 4 | OpenFGA Integration | Fine-grained ReBAC | ⏳ Pending |
| 5 | AI Agent Integration | Streaming Genkit Go | ⏳ Pending |
| 6 | Real-Time + LiveKit | Voice and real-time sync | ⏳ Pending |
| 7 | Data Tables + Virtualization | TanStack Table | ⏳ Pending |
| 8 | Forms + Valibot | Type-safe validation | ⏳ Pending |
| 9 | Mobile Data Alignment | Shared data layer | ⏳ Pending |
| 10 | Edge Deployment | Cloudflare Workers India | ⏳ Pending |
| 11 | Testing + Observability | 100% coverage | ⏳ Pending |
| 12 | Production Deploy | Web live | ⏳ Pending |
| 13 | Mobile Navigation v2 | Unified patterns | ⏳ Pending |
| 14 | Mobile UI Alignment | Shared design system | ⏳ Pending |

## Phase 1: Vite+ Foundation — COMPLETE ✅

### Deliverables
- [x] Vite+ CLI installed
- [x] TanStack Router project initialized
- [x] File-based routing working
- [x] Build pipeline operational
- [x] Route tree auto-generation
- [x] Auth guard patterns (_auth, _authenticated)

### Created Files
```
apps/web-vite/
├── app/
│   ├── routes/
│   │   ├── __root.tsx          # Root layout
│   │   ├── index.tsx           # Home page
│   │   ├── _auth.tsx           # Auth group layout
│   │   ├── _auth.login.tsx     # Login page
│   │   ├── _authenticated.tsx  # Protected layout
│   │   └── _authenticated.dashboard.tsx
│   ├── main.tsx                # Entry point
│   └── routeTree.gen.ts        # Generated routes
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

### Build Stats
- Build time: ~2 seconds
- Bundle size: 88 KB gzipped
- Routes: 6 auto-generated
- Dev server: <2s cold start

## Phase 2: Multi-Tenant Data Layer — STARTING 🔄

### Goal
Create `@khanect/data-layer` package with:
- `createServerFn` definitions (server-only)
- TanStack Query hooks (universal)
- Valibot validators
- Mobile + web compatibility

### Structure
```
packages/data-layer/
├── src/
│   ├── server-fns/       # Server functions
│   ├── hooks/           # TanStack Query hooks
│   ├── mutations/       # Optimistic updates
│   ├── validators/      # Valibot schemas
│   └── client/          # Mobile-safe exports
```

### Pattern
```typescript
// Server function
export const getPatients = createServerFn({ method: 'GET' })
  .middleware([requireAuth, requireTenant])
  .inputValidator(GetPatientsSchema)
  .handler(async ({ input, context }) => {
    // RLS + tenant isolation
    return patients
  })

// Universal hook
export function usePatients() {
  return useQuery({
    queryKey: ['patients'],
    queryFn: () => getPatients(),
  })
}
```

## Key Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | TanStack Start |
| Router | TanStack Router |
| Toolchain | Vite+ (`vp` CLI) |
| Validation | Valibot |
| Forms | TanStack Form |
| Tables | TanStack Table |
| Server | `createServerFn` |
| Query | TanStack Query |
| AI | Genkit Go |
| Voice | LiveKit |
| Auth | Supabase + OpenFGA |
| Edge | Cloudflare Workers |

## CLIs Installed

```bash
✓ vite-plus       # Unified toolchain
curl -fsSL https://vite.plus | bash

✗ @tanstack/cli   # Interactive (skipped - manual scaffold)
npm create @tanstack/start@latest

⏳ wrangler        # Cloudflare Workers
npm install -g wrangler

⏳ supabase        # CLI (needs local install)
npm install -D supabase

⏳ fga             # OpenFGA CLI
brew install openfga/tap/fga
```

## Next Steps

1. Create `packages/data-layer` package
2. Install Valibot for validation
3. Create first server function (getPatients)
4. Create corresponding TanStack Query hook
5. Test in both web and mobile contexts

## Session Log

- 2026-03-26: **Phase 1 Complete** - Vite+ Foundation
  - Installed Vite+ CLI globally
  - Created `apps/web-vite` with TanStack Router
  - File-based routing operational
  - Auth guard patterns implemented
  - Build time: 2s, bundle: 88KB
  - Status: Ready for Phase 2

---
*Last updated: 2026-03-26*
