# Codebase Structure

**Analysis Date:** 2026-02-10

## Directory Layout

```
khanect-omni/
├── .planning/                      # Component docs & codebase analysis
│   ├── specs/                      # Component & page design specs
│   │   ├── CONNECTED_MASTER_DETAIL.md
│   │   ├── DOCUMENTS_PAGE.md
│   │   ├── LEFT_SIDEBAR.md
│   │   ├── PATIENT_DETAIL_PAGE.md
│   │   ├── RIGHT_SIDEBAR.md
│   │   ├── SCHEDULE_PAGE.md
│   │   ├── SETTINGS_PAGE.md
│   │   └── STATISTICS_PAGE.md
│   └── codebase/                   # This directory (codebase mapping)
├── public/                         # Static assets
├── scripts/
│   └── sync-agents.js              # Agent docs sync script
├── src/
│   ├── app/                        # Next.js App Router pages
│   │   ├── (auth)/                 # Auth route group
│   │   ├── (dashboard)/            # Admin persona route group
│   │   ├── (facilities)/           # Facilities persona route group
│   │   ├── (fulfillment)/          # Service persona route group
│   │   ├── (provider)/             # Clinical persona route group
│   │   ├── auth/callback/          # OAuth callback handler
│   │   ├── globals.css             # Design tokens & global styles
│   │   ├── layout.tsx              # Root layout (fonts, Toaster)
│   │   └── page.tsx                # Landing page
│   ├── components/
│   │   ├── dashboard/              # Admin dashboard widgets
│   │   │   ├── analytics/          # Analytics charts & tools
│   │   │   ├── facilities/         # Facilities job cards
│   │   │   ├── patients/           # Patient detail views
│   │   │   │   ├── clinical/       # Clinical data components
│   │   │   │   ├── sidebar/        # Patient sidebar cards
│   │   │   │   └── visit/          # Visit summary components
│   │   │   └── StatsCards/         # Intelly-style stat cards
│   │   ├── documents/              # Document management page
│   │   ├── fulfillment/            # Kanban, queue, inventory
│   │   ├── layout/                 # AppShell & Sidebar variants
│   │   ├── provider/               # Provider dashboard widgets
│   │   ├── schedule/               # Schedule page (weekly calendar)
│   │   ├── settings/               # Settings page (tabbed: Profile, Notifications, Security, Appearance, System)
│   │   ├── statistics/             # Statistics & Reports page (Overview, Clinical, Financial, Operations tabs)
│   │   └── ui/                     # shadcn/ui primitives
│   ├── context/
│   │   └── TenantContext.tsx        # Multi-tenant React context
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts           # Browser Supabase client
│   │   │   └── server.ts           # Server Supabase client
│   │   └── utils.ts                # cn() class merge utility
│   └── proxy.ts                    # Middleware (session + route protection)
├── AGENTS.md                       # Master documentation
├── CLAUDE.md                       # Synced agent instructions
├── GEMINI.md                       # Synced agent instructions
├── next.config.ts                  # Next.js config
├── tsconfig.json                   # TypeScript config
├── eslint.config.mjs               # ESLint flat config
├── package.json                    # Dependencies & scripts
└── bun.lock                        # Dependency lockfile
```

## Directory Purposes

**src/app/ (Route Groups):**
- Purpose: Next.js App Router page definitions
- Contains: `page.tsx` files and `layout.tsx` per route group
- Key groups: `(auth)` login/signup, `(dashboard)` admin, `(provider)` clinical, `(fulfillment)` service, `(facilities)` taskmaster
- Each group has its own layout wrapping the persona-specific AppShell

**src/components/dashboard/:**
- Purpose: Admin Command Center widgets
- Contains: GreetingHeader, PatientList, Timeline, RightSidebar, TopHeader, StatsCards, MiniCalendar
- Subdirectories: `analytics/` (charts), `facilities/` (job cards), `patients/` (detail views), `StatsCards/` (Intelly cards)
- Key files: `PatientList.tsx`, `RightSidebar.tsx`, `Timeline.tsx`, `StatsBentoCards.tsx`

**src/components/layout/:**
- Purpose: Persona-specific page shells and navigation
- Contains: AppShell variants + Sidebar variants (one pair per persona)
- Key files: `AppShell.tsx` + `Sidebar.tsx` (admin), `ProviderAppShell.tsx` + `ProviderSidebar.tsx`, etc.
- Also: `PageTransition.tsx` (Framer Motion wrapper), `AnalyticsLayout.tsx`

**src/components/ui/:**
- Purpose: shadcn/ui primitive components
- Contains: ~16 Radix-based components (button, card, dialog, input, badge, etc.)
- Generated via `npx shadcn@latest add <component>`

**src/components/provider/:**
- Purpose: Clinical persona widgets
- Contains: PatientCard, PatientCardStack, TaskStream, SmartAlerts
- Key files: `PatientCard.tsx` (swipeable cards), `TaskStream.tsx` (prioritized tasks)

**src/components/fulfillment/:**
- Purpose: Service persona widgets
- Contains: KanbanBoard, KanbanColumn, KanbanCard, ServiceQueue, InventoryAlerts
- Key files: `KanbanBoard.tsx` (drag-and-drop workflow)

**src/components/statistics/:**
- Purpose: Statistics & Reports page components
- Contains: StatisticsHeader, StatisticsTabs, DepartmentFilter, tab content folders (overview/, clinical/, financial/, operations/)
- Key files: `StatisticsTabs.tsx`, `mock-data.ts`

**src/components/schedule/:**
- Purpose: Schedule page with weekly calendar grid
- Contains: SchedulePage, mockScheduleData, scheduleTypes
- Key files: `SchedulePage.tsx`, `mockScheduleData.ts`

**src/components/settings/:**
- Purpose: Settings page with tabbed interface
- Contains: SettingsHeader, SettingsTabs, tab folders (profile/, notifications/, security/, appearance/, system/)
- Key files: `SettingsTabs.tsx`, `ProfileTab.tsx`

**src/components/documents/:**
- Purpose: Document management page
- Contains: DocumentsPage with search, category filters, document card grid
- Key files: `DocumentsPage.tsx`

## Key File Locations

**Entry Points:**
- `src/app/layout.tsx` - Root layout (Inter font, Toaster, global providers)
- `src/proxy.ts` - Middleware for auth session refresh and route protection
- `src/app/auth/callback/route.ts` - OAuth callback handler

**Configuration:**
- `tsconfig.json` - TypeScript strict mode, `@/*` path alias
- `next.config.ts` - Unsplash image remote patterns
- `eslint.config.mjs` - ESLint v9 flat config
- `.env.local` - Supabase URL and anon key (not committed)
- `src/app/globals.css` - Design tokens (colors, spacing, typography)

**Core Logic:**
- `src/lib/supabase/client.ts` - Browser Supabase client factory
- `src/lib/supabase/server.ts` - Server Supabase client with cookie handling
- `src/context/TenantContext.tsx` - Tenant/profile state provider
- `src/lib/utils.ts` - `cn()` class merge utility

**Documentation:**
- `CLAUDE.md` / `GEMINI.md` / `AGENTS.md` - Agent instructions (synced)
- `.planning/` - Component specs and codebase analysis

## Naming Conventions

**Files:**
- PascalCase for React components (`PatientCard.tsx`, `AppShell.tsx`)
- camelCase for utilities and libraries (`utils.ts`, `client.ts`)
- kebab-case for shadcn/ui components (`bento-grid.tsx`, `simple-tabs-with-underline-and-bold-font.tsx`)
- `index.ts` for barrel exports (used sparingly)

**Directories:**
- kebab-case for all directories (`dashboard/`, `provider/`, `ui/`)
- PascalCase exception for `StatsCards/` subdirectory
- Parenthesized names for Next.js route groups: `(auth)`, `(dashboard)`, etc.

**Special Patterns:**
- `page.tsx` - Next.js page component (one per route)
- `layout.tsx` - Next.js layout component (wraps child pages)
- `route.ts` - Next.js API route handler
- `mock-data.ts` - Mock data files for components

## Where to Add New Code

**New Persona/Dashboard:**
- Route: `src/app/({persona-name})/` with `layout.tsx` + `{name}/page.tsx`
- Layout: `src/components/layout/{Name}AppShell.tsx` + `{Name}Sidebar.tsx`
- Widgets: `src/components/{persona-name}/`

**New Dashboard Widget:**
- Component: `src/components/dashboard/{WidgetName}.tsx`
- Integration: Import in `src/app/(dashboard)/dashboard/page.tsx`

**New Patient Detail Section:**
- Component: `src/components/dashboard/patients/{area}/{ComponentName}.tsx`
- Areas: `clinical/`, `sidebar/`, `visit/`

**New UI Primitive:**
- Generate: `npx shadcn@latest add {component}`
- Location: `src/components/ui/{component}.tsx`

**New API Route:**
- Location: `src/app/api/{endpoint}/route.ts`
- Currently none exist (all data is client-side mock)

**Utilities:**
- Shared helpers: `src/lib/{name}.ts`
- Supabase utilities: `src/lib/supabase/`

## Special Directories

**.next/:**
- Purpose: Next.js build output
- Source: Auto-generated by `next build` / `next dev`
- Committed: No (gitignored)

**node_modules/:**
- Purpose: Installed dependencies
- Source: `bun install`
- Committed: No (gitignored)

**.planning/:**
- Purpose: Design specs and codebase analysis documentation
- Structure: `specs/` (component & page specs), `codebase/` (system-level docs)
- Source: Manually created during development
- Committed: Yes

---

*Structure analysis: 2026-02-10*
*Update when directory structure changes*
