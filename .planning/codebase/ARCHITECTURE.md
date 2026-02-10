# Architecture

**Analysis Date:** 2026-02-10

## Pattern Overview

**Overall:** Multi-persona SaaS monolith with route-group segmentation ("Deel Concept")

**Key Characteristics:**
- Role-specific interfaces (personas) sharing a single backend
- Route groups isolate each persona's UI
- AppShell layout variants per persona
- Client-side rendering with Supabase direct access
- All dashboard data currently hardcoded (no real queries)

## Layers

**Route Layer:**
- Purpose: URL routing and page composition
- Contains: Next.js App Router pages, route group layouts
- Location: `src/app/` with groups `(auth)`, `(dashboard)`, `(provider)`, `(fulfillment)`, `(facilities)`
- Admin persona pages: dashboard, analytics, settings, documents, schedule, patients, statistics
- Depends on: Layout layer, component layer
- Used by: Browser navigation

**Layout Layer:**
- Purpose: Persona-specific page shells (sidebar + main area + optional right sidebar)
- Contains: AppShell variants, Sidebar variants, AnalyticsLayout
- Location: `src/components/layout/`
- Depends on: Context layer (TenantContext), UI components
- Used by: Route group layouts

**Component Layer:**
- Purpose: Domain-specific widgets and UI elements
- Contains: Dashboard widgets, provider cards, fulfillment boards, facility job streams, statistics, schedule, settings, documents
- Location: `src/components/dashboard/`, `src/components/provider/`, `src/components/fulfillment/`, `src/components/statistics/`, `src/components/schedule/`, `src/components/settings/`, `src/components/documents/`
- Depends on: UI layer, utility layer
- Used by: Route pages

**UI Layer:**
- Purpose: Reusable primitive components (shadcn/ui)
- Contains: Button, Card, Dialog, Badge, Input, Select, etc.
- Location: `src/components/ui/`
- Depends on: Radix UI primitives, `cn()` utility
- Used by: All component and layout layers

**Context Layer:**
- Purpose: Shared state (tenant info, auth)
- Contains: TenantContext provider, Supabase client helpers
- Location: `src/context/`, `src/lib/supabase/`
- Depends on: Supabase SDK
- Used by: Layout and component layers

## Data Flow

**Page Load:**

1. Browser requests route (e.g., `/dashboard`)
2. `src/proxy.ts` intercepts: refreshes Supabase session, redirects if unauthenticated
3. Route group layout renders AppShell variant with TenantProvider
4. AppShell renders Sidebar + main content + optional RightSidebar
5. Page component renders widgets with hardcoded mock data
6. Client-side interactions (animations, drag-and-drop) handled locally

**Authentication Flow:**

1. User submits email/password on `/login` or `/signup`
2. Supabase Auth handles credential verification
3. `src/app/auth/callback/route.ts` exchanges auth code for session
4. Session stored as httpOnly cookie via `@supabase/ssr`
5. `src/proxy.ts` validates session on subsequent requests
6. TenantContext loads profile + tenant data from Supabase

**State Management:**
- TenantContext (React Context) - tenant info and profile
- Component-local `useState` - UI state, form state, selection
- No global state manager (Redux, Zustand, etc.)
- No server state cache (TanStack Query, SWR, etc.)

## Key Abstractions

**AppShell:**
- Purpose: Persona-specific page layout wrapper
- Examples: `AppShell.tsx` (admin), `ProviderAppShell.tsx`, `FulfillmentAppShell.tsx`, `FacilitiesAppShell.tsx`
- Pattern: Composition - each variant composes its own Sidebar + content area

**Sidebar:**
- Purpose: Navigation for each persona
- Examples: `Sidebar.tsx` (admin), `ProviderSidebar.tsx`, `FulfillmentSidebar.tsx`, `FacilitiesSidebar.tsx`
- Pattern: GSAP-animated collapsible navigation with persona-specific links

**StatsCard / Widget:**
- Purpose: Data display units within dashboards
- Examples: `PatientsCard.tsx`, `VisitsSummaryCard.tsx`, `ConditionCard.tsx`, `SessionsCard.tsx`
- Pattern: Self-contained components with inline mock data and decorative elements

**Supabase Client:**
- Purpose: Database and auth access
- Examples: `src/lib/supabase/client.ts` (browser), `src/lib/supabase/server.ts` (server)
- Pattern: Factory functions creating typed Supabase clients

## Entry Points

**Root Layout:**
- Location: `src/app/layout.tsx`
- Triggers: Every page load
- Responsibilities: Font loading (Inter), Toaster provider, global styles

**Proxy (Middleware):**
- Location: `src/proxy.ts`
- Triggers: Every server request
- Responsibilities: Session refresh, route protection (redirect unauthenticated users)

**Auth Callback:**
- Location: `src/app/auth/callback/route.ts`
- Triggers: OAuth redirect after login/signup
- Responsibilities: Exchange auth code for session, redirect to dashboard

## Error Handling

**Strategy:** Minimal - console.error logging with no user-facing error states

**Patterns:**
- `try/catch` in auth flows with `console.error`
- No React error boundaries
- No global error handling middleware
- Supabase errors checked via `if (error)` pattern

## Cross-Cutting Concerns

**Logging:**
- `console.error` for errors (no structured logging)
- No logging framework

**Validation:**
- Supabase RLS on tenants/profiles tables
- No client-side form validation library
- Basic `if` checks in auth handlers

**Authentication:**
- Supabase Auth with cookie-based sessions
- `src/proxy.ts` protects dashboard routes
- TenantContext provides profile/role data

**Theming:**
- `next-themes` for dark/light mode
- Custom CSS variables in `globals.css` for design tokens
- `cn()` utility for conditional Tailwind classes

**Animation:**
- GSAP for sidebar toggle animations (`useLayoutEffect`)
- Framer Motion for page transitions and component enter/exit
- Tailwind CSS animations for micro-interactions

---

*Architecture analysis: 2026-02-10*
*Update when major patterns change*
