<!--
  ┌─────────────────────────────────────────────────────────────────────┐
  │  SYNCHRONIZED FILE - This file is kept in sync with:               │
  │  • CLAUDE.md                                                        │
  │  • GEMINI.md                                                        │
  │  • AGENTS.md (master)                                               │
  │                                                                     │
  │  To sync all files, run: bun run sync-agents                        │
  │  Or edit AGENTS.md and run the sync script.                         │
  └─────────────────────────────────────────────────────────────────────┘
-->

# Khanect Omni Health

> **Multi-tenant Hospital Management SaaS Platform**  
> **Stack:** Next.js 16.1.6 | shadcn/ui | Supabase | TypeScript  
> **Package Manager:** Bun  
> **Database:** Mina Database (`bkqihlaqmgerkarmbqzm`)
> **Design:** Token-first Minimal UI with Runtime Color Themes

---

## Current Status

### ✅ Phase 1: Foundation Setup - COMPLETE

- Next.js 16.1.6 with Bun, TypeScript, Tailwind CSS v4
- shadcn/ui components (button, card, input, avatar, badge, label, select, dialog, skeleton, command, table, separator, sonner)
- **Minimal Design System** - Monochromatic grayscale palette
- Supabase client configured with Mina Database
- Project structure with route groups

### ✅ Phase 2: Multi-Tenancy Core - COMPLETE

Completed:

1. ✅ Applied migration: `001_tenants.sql` - Created tenants table
2. ✅ Applied migration: `002_profiles.sql` - Created profiles table with FK to tenants
3. ✅ Applied migration: `003_helper_functions.sql` - Created `get_my_tenant_id()` and `is_super_admin()`
4. ✅ Created TenantContext provider (`src/context/TenantContext.tsx`)

### ✅ Phase 3: Authentication & Authorization - COMPLETE

Completed:

1. ✅ Created proxy for session refresh and route protection
2. ✅ Created login page with email/password
3. ✅ Created signup page with tenant selector
4. ✅ Created auth callback route
5. ✅ Created profile auto-creation trigger
6. ✅ Dashboard layout with TenantProvider

### ✅ Phase 4: Command Center (Admin Persona) - COMPLETE

Completed:

1. ✅ Built AppShell layout with Sidebar navigation
2. ✅ Created GreetingHeader with dynamic time-based greeting
3. ✅ Created StatsCard reusable widget component
4. ✅ Built MiniCalendar with month navigation and appointment indicators
5. ✅ Built PatientList widget with **minimal priority indicators** (thin left border)
6. ✅ Integrated all widgets into dashboard page

### ✅ Phase 5: Provider (Clinical Persona) - COMPLETE

Completed:

1. ✅ Created ProviderSidebar with clinical-focused navigation and patient search
2. ✅ Created ProviderAppShell layout variant (208px sidebar)
3. ✅ Built PatientCard with vitals display, diagnosis badges, and quick actions
4. ✅ Built PatientCardStack with keyboard navigation (← →) and pagination
5. ✅ Created TaskStream with priority sorting and quick-complete checkboxes
6. ✅ Created SmartAlerts with dismissible notifications and critical pulsing
7. ✅ Integrated all widgets into provider dashboard (`/provider` route)

### ✅ Phase 6: UX Enhancements - COMPLETE

Completed:

1. ✅ Implemented global Command Palette (`Cmd+K`) for navigation and quick actions
2. ✅ Added fluid animations to dashboard cards and transitions
3. ✅ Implemented Skeleton loading states for better perceived performance
4. ✅ Refined theme toggle presence and footer layout

### ✅ Phase 7: Fulfillment (Service Persona) - COMPLETE

Completed:

1. ✅ Created FulfillmentSidebar with specialized navigation (Board, Queue, Inventory)
2. ✅ Implemented KanbanBoard with drag-and-drop workflow (Pending -> Processing -> Ready)
3. ✅ Built ServiceQueue widget for high-density order management
4. ✅ Created InventoryAlerts for stock warnings and reorder actions
5. ✅ Built Operational Alerts dashboard
6. ✅ Integrated all components into Fulfillment AppShell (`/fulfillment` route)

### ✅ Phase 8: Taskmaster (Facilities Persona) - COMPLETE

Completed:

1. ✅ Created FacilitiesSidebar with simplified navigation
2. ✅ Built JobCard with large-touch binary actions (Start/Done)
3. ✅ Implemented JobStream for prioritized task lists
4. ✅ Created PhotoProofUpload mock UI for job verification
5. ✅ Built PriorityAlert widget for urgent broadcast messages
6. ✅ Integrated into `/facilities` dashboard

### ✅ Phase 9: Analytics & Reporting - COMPLETE

Completed:

1. ✅ Created `/analytics` route with dedicated AnalyticsLayout
2. ✅ Built reusable Recharts wrappers (TrendLine, StackedBar, Pie)
3. ✅ Implemented MetricCard with trend sparklines
4. ✅ Created DateRangeFilter and ExportTools components
5. ✅ Integrated data generators for realistic demo visualizations

### ✅ Phase 10: Launch & Handoff - COMPLETE

Completed:

1. ✅ Verified successful production build (`bun run build`)
2. ✅ Performed linting and code quality checks
3. ✅ Resolved routing conflicts in `src/app` structure
4. ✅ Created comprehensive `README.md`
5. ✅ Finalized all roadmap phases to Complete

### ✅ Phase 11: Intelly Dashboard Redesign - COMPLETE

Completed:

1. ✅ Redesigned Sidebar with "Omni" text logo, sectioned navigation (General/Tools), bottom logout, GSAP animations
2. ✅ Created TopHeader with search bar and filter tabs (Patients, Education, Prescriptions, Test results)
3. ✅ Built 4 Intelly-style StatsCards with decorative shapes:
   - **PatientsCard** (yellow): Age group stats (pers), bar chart, circle decorations
   - **VisitsSummaryCard** (pink): Avg/Min/Max times, line chart with dot, heart decoration
   - **ConditionCard** (sage green): Stable/Fair/Critical counts, circle decorations
   - **SessionsCard** (sky blue): In Clinic/Video/Chat times, star decorations
4. ✅ Created RightSidebar with calendar (week numbers, pink current day highlight) and Timeline
5. ✅ Built VisitDetails panel for selected patient info (conditions, prescriptions, observations)
6. ✅ Updated PatientList with colored avatars, visit types, time badges, and selection state
7. ✅ Updated GreetingHeader with welcome message and patient count summary
8. ✅ Updated AppShell to support right sidebar layout
9. ✅ Integrated all components into new dashboard layout
10. ✅ Refined layout: Floating sidebar (16px margins), increased card gaps (20px), and perfectly symmetric visual spacing (48px left/right)

### ✅ Phase 12: Settings & Documents Pages - COMPLETE

Completed:

1. ✅ Created `/settings` route with tabbed interface (Profile, Notifications, Security, Appearance, System)
2. ✅ Built SettingsHeader with title and Save Changes button
3. ✅ Built SettingsTabs with lucide icons and token-based active state
4. ✅ Built ProfileTab with avatar, personal info form (name, email, role, phone, department, employee ID, bio)
5. ✅ Built NotificationsTab with communication and activity toggle switches
6. ✅ Built SecurityTab with password change, 2FA toggle, and active sessions list
7. ✅ Built AppearanceTab with theme selector (Light/Dark/System), color theme selector, font size, compact mode
8. ✅ Built SystemTab with organization info, localization, data export, and API access
9. ✅ Created `/documents` route with document management interface
10. ✅ Built DocumentsPage with search, category filters (All/Reports/Forms/Policies/Templates), and 9 mock documents in responsive card grid
11. ✅ Updated AppShell to hide RightSidebar on `/settings` and `/documents` routes

### ✅ Phase 13: Minimal Monochromatic Redesign - COMPLETE

Completed:

1. ✅ **New Color Palette** - Pure monochromatic grayscale:
   - Background: `#fafafa` (soft white)
   - Text: `#18181b` (near black)
   - Muted: `#71717a` (medium gray)
   - Borders: `#e4e4e7` (light gray)
   - Sidebar: `#09090b` (near black)
   - Single accent: `#64748b` (slate gray)
2. ✅ **Patient Cards Redesign**:
   - Thin left border priority indicator (not colored glow)
   - Only grayscale + one red for critical
   - Clean white cards with subtle borders
3. ✅ **Visit Details Panel** - Minimal white card with zinc borders
4. ✅ **Stats Cards** - Light zinc gradients, grayscale charts
5. ✅ **Filter Tabs** - Dark zinc-900 active state (no colors)
6. ✅ **Removed all bright colors** - No pink, blue, yellow accents
7. ✅ **Subtle glassmorphism** - 5% opacity frosted glass effect
8. ✅ **Typography** - Clean Inter font with tight tracking
9. ✅ **Spacing** - Maximum whitespace, generous padding
10. ✅ **Semantic Tokens Enforced** - All components use design token classes (`bg-muted`, `text-foreground`, `border-border`, `text-destructive`) instead of hardcoded colors. Patient detail sidebar components (AllergiesCard, PatientAllergiesCard, PatientHistoryCard) converted from hardcoded hex/zinc values to semantic tokens.
11. ✅ **Unified Patient List + Visit Details** - Both panels wrapped in a single shared card (`bg-card rounded-3xl border-border p-10`). Fixed height container (`h-[485px]`) fits 6 visible patient cards; remaining patients accessible via hidden-scrollbar scroll. All selected cards use unified `bg-zinc-700/80 backdrop-blur-xl` glassmorphism matching the Visit Details panel. Visit Details uses light-on-dark text (white/zinc-200/zinc-400). Concave inverted corners (16px) at connection points: first patient = bottom only, middle = both, last = top only. Visit Details left-side rounding is dynamic based on selected patient position. 8 mock patients total.

### ✅ Phase 14: Design Token Normalization - COMPLETE

Completed:

1. ✅ Dashboard spacing normalization batch completed:
   - `src/app/(dashboard)/dashboard/page.tsx`
   - `src/components/dashboard/VisitDetails.tsx`
   - `src/components/dashboard/bento/BentoMediaCard.tsx`
   - `src/components/dashboard/bento/DevicesDonutCard.tsx`
2. ✅ Billing + Provider spacing normalization batch completed:
   - `src/components/billing/BillingStatCard.tsx`
   - `src/components/billing/InvoiceTable.tsx`
   - `src/components/billing/LatestTransactions.tsx`
   - `src/components/billing/RevenueDonut.tsx`
   - `src/components/provider/PatientCard.tsx`
   - `src/components/provider/PatientCardStack.tsx`
   - `src/components/provider/SmartAlerts.tsx`
   - `src/components/provider/TaskStream.tsx`
3. ✅ Schedule + Documents spacing normalization batch completed:
   - `src/components/documents/DocumentsPage.tsx`
   - `src/components/schedule/WeekColumnHeaders.tsx`
   - `src/components/schedule/CurrentTimeIndicator.tsx`
   - `src/components/schedule/ScheduleHeader.tsx`
   - `src/components/schedule/ScheduleEventCard.tsx`
4. ✅ Applied spacing scale guidance from:
   - `docs/START_HERE.md`
   - `docs/IMPLEMENTATION_WORKFLOW.md`
   - `docs/guides/TOKENS_QUICK_REFERENCE.md`
5. ✅ Added runtime color theme system:
   - 5 color themes in `src/app/globals.css`: `slate`, `warm`, `cool`, `sage`, `rose`
   - Theme runtime hook: `src/hooks/useColorTheme.ts`
   - Theme initialization + event sync: `src/components/providers/ThemeProvider.tsx`
   - Appearance UI integration: `src/components/settings/appearance/AppearanceTab.tsx`
6. ✅ Continued semantic token cleanup across dashboard, auth, provider, facilities, documents, schedule, and analytics/statistics surfaces
7. ✅ Verification completed:
   - Targeted spacing scans on touched scope are clean for fractional/non-token spacing utilities in this pass
   - Targeted lint on touched files passes with warnings only (no errors)
   - Current hardcoded-color backlog reduced to 34 matches on this branch

---

## 🚀 SaaS Scaling Roadmap (Next Phases)

### 🚧 Phase 15: Enterprise Security & Multi-Tenant Hardening - PLANNED

**Priority: CRITICAL** | **Goal: Enterprise-grade tenant isolation & RBAC**

Based on SaaS best practices, this phase focuses on the #1 credibility factor for enterprise customers: **hard tenant isolation**.

Planned:

1. 🔄 **Production RLS Policies** - Implement proper Row Level Security on ALL tables
   - Pattern: `tenant_id = auth.jwt()->>'tenant_id'`
   - Mandatory `tenant_id UUID NOT NULL` on every table
   - Prevent data leaks between tenants

2. 🔄 **RBAC System** - Granular role-based access control beyond `is_super_admin`
   - Roles table: `admin`, `provider`, `nurse`, `staff`, `readonly`
   - Permissions matrix (resource × action × role)
   - Role assignment UI in settings

3. 🔄 **API Security Layer** - Dedicated backend validation
   - Input sanitization middleware
   - Rate limiting per tenant
   - API key management for external integrations

4. 🔄 **Audit Logging** - Track all data mutations
   - `audit_logs` table with user, timestamp, action, old/new values
   - Immutable log storage
   - Audit trail viewer in admin dashboard

5. 🔄 **Session Management** - Enhanced auth security
   - Refresh token rotation
   - Session invalidation on role change
   - Multi-device session tracking

**Deliverables:**
- `004_rls_policies.sql` - Production RLS for all existing tables
- `005_rbac_system.sql` - Roles & permissions schema
- `006_audit_logs.sql` - Audit trail tables
- `src/lib/auth/rbac.ts` - RBAC helper functions
- `src/middleware/audit.ts` - Audit logging middleware

---

### 🚧 Phase 16: Background Jobs & Observability - PLANNED

**Priority: HIGH** | **Goal: Async processing infrastructure & monitoring**

SaaS applications require background processing for scalability. This phase adds the critical infrastructure for async workflows.

Planned:

1. 🔄 **Background Job System** - Queue-based async processing
   - **Choice:** Trigger.dev or Upstash QStash (recommended for SaaS)
   - Job types: Email sending, WhatsApp automation, AI processing, webhooks
   - Job scheduling (recurring tasks, follow-ups)
   - Dead letter queue for failed jobs

2. 🔄 **Email Infrastructure** - Transactional email system
   - **Provider:** Resend or SendGrid
   - Email templates (invite, notification, report)
   - Email delivery tracking

3. 🔄 **Error Tracking** - Production error monitoring
   - **Choice:** Sentry integration
   - Source map uploads for production builds
   - Error alerting (Slack/email notifications)

4. 🔄 **Product Analytics** - User behavior tracking
   - **Choice:** PostHog or Plausible
   - Event tracking (page views, feature usage)
   - Funnel analysis for onboarding

5. 🔄 **Health Checks & Monitoring**
   - `/health` endpoint for uptime monitoring
   - Database connection pooling (pgBouncer)
   - Performance metrics dashboard

**Deliverables:**
- `src/lib/jobs/trigger.ts` - Job queue configuration
- `src/lib/jobs/handlers/` - Job handler functions
- `src/lib/email/` - Email service & templates
- Sentry configuration in `next.config.ts`
- PostHog integration in `src/lib/analytics/`

---

### 🚧 Phase 17: Backend API Service & Advanced Features - PLANNED

**Priority: MEDIUM** | **Goal: Dedicated API layer & enterprise features**

Phase 3 separates the backend for true scalability. This prepares Khanect Omni for high-volume enterprise deployments.

Planned:

1. 🔄 **Dedicated API Service** - Separate backend from frontend
   - **Choice A (MVP):** Next.js Route Handlers expansion
   - **Choice B (Scale):** Rust Axum microservice
   - GraphQL or tRPC API layer
   - API versioning strategy

2. 🔄 **Real-time Features** - Live data synchronization
   - Supabase Realtime for critical updates
   - WebSocket connections for notifications
   - Live dashboard updates

3. 🔄 **Advanced Multi-tenancy**
   - Per-tenant database option (isolation tier)
   - Tenant-level custom fields
   - White-label domain support (CNAME)

4. 🔄 **Data Export & Compliance**
   - GDPR data export (right to portability)
   - Automated backups per tenant
   - Data retention policies

5. 🔄 **Performance Optimizations**
   - Edge caching (Vercel Edge Config / Cloudflare)
   - CDN for static assets
   - Database query optimization & indexes

**Deliverables:**
- `/api/v2/` route handlers or Rust service
- Realtime subscription hooks
- Data export workers
- Performance monitoring dashboard

---

## Quick Start

```bash
bun install          # Install dependencies
bun dev              # Start dev server (http://localhost:3000)
bun run build        # Production build
bun run sync-agents  # Sync AGENTS.md, CLAUDE.md, GEMINI.md
```

---

## Project Overview

### Architecture: "Deel Concept"

Highly segmented, role-specific interfaces sharing a single backend. Solves cognitive overload in hospital systems.

### Multi-Tenancy: 90/10 Split

- **90% Core Product:** React components, layouts, Supabase integration (hardcoded)
- **10% Custom Layer:** Hospital branding, feature toggles, custom fields (database-driven)

---

## Design System

### Color System - Minimal Base + Theme Variants

Default theme (`slate`) token values:

| Token             | Hex       | Usage                         |
| ----------------- | --------- | ----------------------------- |
| `background`      | `#fafafa` | Page background (soft white)  |
| `foreground`      | `#18181b` | Primary text (near black)     |
| `muted`           | `#f4f4f5` | Secondary backgrounds          |
| `muted-foreground`| `#71717a` | Secondary text (medium gray)  |
| `border`          | `#e4e4e7` | Borders (light gray)          |
| `sidebar`         | `#09090b` | Dark sidebar (near black)     |
| `accent`          | `#64748b` | Accent (slate)                |
| `destructive`     | `#ef4444` | Critical/errors only          |

Runtime color themes:
- `slate` (default)
- `warm`
- `cool`
- `sage`
- `rose`

Theme persistence:
- `localStorage['app-color-theme']`
- `data-color-theme` attribute on `document.documentElement`

### Design Principles

1. **Minimal first** - Neutral grayscale baseline with optional subtle color theme variants
2. **Minimal** - No decorative elements, pure function
3. **Whitespace** - Generous spacing, breathing room
4. **Subtle** - 5% opacity glass effects, barely visible gradients
5. **Clean** - Sharp edges, consistent 12px border radius
6. **Semantic Tokens** - Always use design token classes (`bg-muted`, `text-foreground`, `border-border`, `text-destructive`, etc.) instead of hardcoded color values (`bg-zinc-100`, `text-red-500`, `bg-[#hex]`). This ensures global theme changes propagate everywhere.

### Token Class Reference

| Instead of (hardcoded)       | Use (semantic)           | CSS Variable        |
| ---------------------------- | ------------------------ | ------------------- |
| `bg-white`, `bg-zinc-50`    | `bg-card`                | `--card`            |
| `bg-zinc-100`, `bg-zinc-50` | `bg-muted`               | `--muted`           |
| `bg-zinc-200`               | `bg-secondary`           | `--secondary`       |
| `border-zinc-200`           | `border-border`          | `--border`          |
| `text-zinc-900`             | `text-foreground`        | `--foreground`      |
| `text-zinc-500`             | `text-muted-foreground`  | `--muted-foreground` |
| `text-red-500`              | `text-destructive`       | `--destructive`     |
| `bg-[#fafafa]`              | `bg-background`          | `--background`      |

### Typography

- **Font:** Inter (Google Fonts)
- **Headings:** 600 weight, tight tracking (-0.02em)
- **Body:** 400 weight, 14-16px
- **Muted:** 500 weight, zinc-500 color

### Border Radius

| Component              | Class         | Size |
| ---------------------- | ------------- | ---- |
| Cards                  | `rounded-xl`  | 12px |
| Buttons                | `rounded-lg`  | 8px  |
| Badges                 | `rounded-full`| Pill |
| Inputs                 | `rounded-lg`  | 8px  |

### Priority Indicators (Patient Cards)

| Priority  | Visual Indicator                    |
| --------- | ----------------------------------- |
| Critical  | Red left border (`border-red-400`)  |
| High      | Gray left border (`border-zinc-400`)|
| Medium    | Light border (`border-zinc-300`)    |
| Low       | Subtle border (`border-zinc-200`)   |

---

## Project Structure

```
khanect-omni/
├── .planning/                      # Component documentation
│   ├── specs/                      # Component & page design specs
│   │   ├── LEFT_SIDEBAR.md         # Sidebar component specs (GSAP animations)
│   │   ├── RIGHT_SIDEBAR.md        # RightSidebar + Timeline specs
│   │   └── ...                     # 8 spec files total
│   └── codebase/                   # System-level docs (stack, architecture, etc.)
├── .superdesign/                   # Superdesign agent context
│   └── init/                       # UI context for design iterations
│       ├── components.md           # Shared UI primitives
│       ├── layouts.md              # Layout components
│       ├── routes.md               # Route mappings
│       ├── theme.md                # Design tokens
│       └── pages.md                # Page dependencies
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/              # Login page
│   │   │   └── signup/             # Signup page with tenant selector
│   │   ├── (dashboard)/
│   │   │   ├── dashboard/          # Admin Command Center
│   │   │   ├── analytics/          # Analytics & Reporting
│   │   │   ├── settings/           # Settings page (tabbed)
│   │   │   └── documents/          # Documents Base
│   │   ├── (provider)/
│   │   │   └── provider/           # Clinical Provider dashboard
│   │   ├── (fulfillment)/
│   │   │   ├── fulfillment/        # Kanban board (main)
│   │   │   ├── fulfillment/schedule/ # Fulfillment schedule
│   │   │   ├── fulfillment/settings/ # Fulfillment settings
│   │   │   ├── queue/              # Service queue
│   │   │   ├── inventory/          # Inventory management
│   │   │   └── alerts/             # Operational alerts
│   │   ├── (facilities)/
│   │   │   ├── facilities/         # Taskmaster dashboard
│   │   │   ├── facilities/map/     # Location map (placeholder)
│   │   │   ├── facilities/history/ # Job history log
│   │   │   ├── facilities/alerts/  # Priority alerts
│   │   │   └── facilities/settings/ # Facilities settings
│   │   ├── globals.css             # Design tokens (MINIMAL MONOCHROMATIC)
│   │   ├── layout.tsx              # Root layout (Inter font)
│   │   └── page.tsx                # Landing page
│   ├── components/
│   │   ├── layout/                 # AppShell variants, Sidebars
│   │   │   ├── AppShell.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   ├── ProviderAppShell.tsx
│   │   │   ├── ProviderSidebar.tsx
│   │   │   ├── FulfillmentAppShell.tsx
│   │   │   ├── FulfillmentSidebar.tsx
│   │   │   ├── FacilitiesAppShell.tsx
│   │   │   ├── FacilitiesSidebar.tsx
│   │   │   ├── AnalyticsLayout.tsx
│   │   │   └── PageTransition.tsx
│   │   ├── dashboard/              # Dashboard widgets
│   │   │   ├── GreetingHeader.tsx
│   │   │   ├── StatsCard.tsx
│   │   │   ├── MiniCalendar.tsx
│   │   │   ├── PatientList.tsx     # MINIMAL: Priority border indicators
│   │   │   ├── CommandPalette.tsx
│   │   │   ├── TopHeader.tsx       # MINIMAL: Dark zinc active tabs
│   │   │   ├── RightSidebar.tsx    # MINIMAL: Clean calendar
│   │   │   ├── Timeline.tsx
│   │   │   ├── VisitDetails.tsx    # MINIMAL: White card, zinc borders
│   │   │   ├── StatsBentoCards.tsx # MINIMAL: Grayscale charts
│   │   │   ├── InvertedCorner.tsx
│   │   │   ├── analytics/          # Analytics components
│   │   │   └── facilities/         # Facilities components
│   │   ├── provider/               # Provider-specific widgets
│   │   │   ├── PatientCard.tsx
│   │   │   ├── PatientCardStack.tsx
│   │   │   ├── TaskStream.tsx
│   │   │   └── SmartAlerts.tsx
│   │   ├── settings/               # Settings page components
│   │   │   ├── SettingsHeader.tsx
│   │   │   ├── SettingsTabs.tsx
│   │   │   ├── profile/
│   │   │   │   └── ProfileTab.tsx
│   │   │   ├── notifications/
│   │   │   │   └── NotificationsTab.tsx
│   │   │   ├── security/
│   │   │   │   └── SecurityTab.tsx
│   │   │   ├── appearance/
│   │   │   │   └── AppearanceTab.tsx
│   │   │   └── system/
│   │   │       └── SystemTab.tsx
│   │   ├── documents/              # Documents Base components
│   │   │   └── DocumentsPage.tsx
│   │   ├── fulfillment/            # Fulfillment-specific widgets
│   │   │   ├── KanbanBoard.tsx
│   │   │   ├── KanbanColumn.tsx
│   │   │   ├── KanbanCard.tsx
│   │   │   ├── ServiceQueue.tsx
│   │   │   └── InventoryAlerts.tsx
│   │   └── ui/                     # shadcn components
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts           # Browser client
│   │   │   └── server.ts           # Server client
│   │   ├── auth/                   # RBAC helpers (Phase 15)
│   │   ├── jobs/                   # Background jobs (Phase 16)
│   │   ├── email/                  # Email service (Phase 16)
│   │   └── analytics/              # Analytics tracking (Phase 16)
│   └── context/                    # TenantContext
├── public/
├── scripts/
│   └── sync-agents.js              # Agent docs sync script
├── AGENTS.md                       # Master documentation
├── CLAUDE.md                       # Synced
├── GEMINI.md                       # Synced
├── .env.local                      # Supabase credentials
└── package.json
```

---

## Personas (Role-Based Interfaces)

### 1. Command Center (Admin)

- **Users:** Administrative, Accounts, IT, Supervisors
- **Goal:** Observability - "See business health in 3 seconds"
- **Features:** Metrics bar, occupancy chart, financial triage, staff heatmap

### 2. Provider (Clinical)

- **Users:** Medical, Nursing, Emergency, Dietician
- **Goal:** Flow - "Reduce clicks, get to patient context immediately"
- **Features:** Swipeable patient cards, task stream, smart alerts

### 3. Fulfillment (Service)

- **Users:** Diagnostic, Pharmacy
- **Goal:** Throughput - "Process ticket, move to next"
- **Features:** Kanban board, inventory warnings, batch actions

### 4. Taskmaster (Facilities)

- **Users:** Housekeeping, Maintenance, Security, Ambulance
- **Goal:** Binary simplicity - "Job Open → Job Done"
- **Features:** Single job card, photo proof, priority alerts

---

## Database Schema

### Core Tables

```sql
-- 001_tenants.sql
CREATE TABLE public.tenants (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    brand_color TEXT DEFAULT '#64748b',  -- Updated to slate gray
    logo_url TEXT,
    features_enabled JSONB DEFAULT '{}',
    subscription_status TEXT DEFAULT 'active',
    created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_tenants_slug ON public.tenants(slug);

-- 002_profiles.sql
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    tenant_id UUID REFERENCES public.tenants(id) NOT NULL,
    full_name TEXT,
    role TEXT DEFAULT 'staff',
    is_super_admin BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_profiles_tenant ON public.profiles(tenant_id);

-- 003_helper_functions.sql
CREATE OR REPLACE FUNCTION get_my_tenant_id()
RETURNS UUID AS $$
BEGIN
    RETURN (SELECT tenant_id FROM public.profiles WHERE id = auth.uid());
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### Row Level Security (RLS)

Every table follows this pattern:

```sql
CREATE POLICY "Tenant Isolation"
ON public.table_name FOR ALL
USING (tenant_id = get_my_tenant_id() OR is_super_admin())
WITH CHECK (tenant_id = get_my_tenant_id());
```

---

## Key Dependencies

```json
{
  "next": "16.1.6",
  "react": "19.2.3",
  "react-dom": "19.2.3",
  "@supabase/supabase-js": "^2.93.3",
  "@supabase/ssr": "^0.8.0",
  "@dnd-kit/core": "^6.3.1",
  "@dnd-kit/sortable": "^10.0.0",
  "framer-motion": "^12.29.2",
  "gsap": "^3.14.2",
  "next-themes": "^0.4.6",
  "lucide-react": "^0.563.0",
  "cmdk": "^1.1.1",
  "recharts": "^3.7.0",
  "sonner": "^2.0.7",
  "tailwindcss": "^4"
}
```

### Phase 15+ Additional Dependencies (Planned)

```json
{
  "@trigger.dev/sdk": "^3.x",
  "@sentry/nextjs": "^9.x",
  "posthog-js": "^1.x",
  "resend": "^4.x"
}
```

---

## Environment Variables

### Current

```env
NEXT_PUBLIC_SUPABASE_URL=https://bkqihlaqmgerkarmbqzm.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Phase 15+ Additions (Planned)

```env
# Background Jobs (Trigger.dev)
TRIGGER_API_KEY=tr_dev_...
TRIGGER_API_URL=https://api.trigger.dev

# Error Tracking (Sentry)
SENTRY_DSN=https://...@sentry.io/...
SENTRY_AUTH_TOKEN=sntrys_...

# Analytics (PostHog)
NEXT_PUBLIC_POSTHOG_KEY=phc_...
NEXT_PUBLIC_POSTHOG_HOST=https://app.posthog.com

# Email (Resend)
RESEND_API_KEY=re_...
```

---

## Application Routes

| Route          | Persona    | Description                 |
| -------------- | ---------- | --------------------------- |
| `/`            | -          | Landing page                |
| `/login`       | -          | Authentication              |
| `/signup`      | -          | Registration with tenant    |
| `/dashboard`   | Admin      | Command Center (MINIMAL)    |
| `/analytics`   | Admin      | Analytics & Reporting       |
| `/provider`    | Clinical   | Patient cards & task stream |
| `/fulfillment` | Service    | Kanban board                |
| `/fulfillment/schedule` | Service | Fulfillment schedule     |
| `/fulfillment/settings` | Service | Fulfillment settings     |
| `/queue`       | Service    | Service queue               |
| `/inventory`   | Service    | Inventory management        |
| `/alerts`      | Service    | Operational alerts          |
| `/facilities`  | Facilities | Taskmaster job stream       |
| `/facilities/map` | Facilities | Location map (placeholder) |
| `/facilities/history` | Facilities | Job history log        |
| `/facilities/alerts` | Facilities | Priority alerts         |
| `/facilities/settings` | Facilities | Facilities settings   |
| `/settings`    | Admin      | Account & app settings      |
| `/documents`   | Admin      | Document management         |

---

## Component Documentation

Detailed component specifications are stored in `.planning/specs/` for reference when making modifications.

| Document                                  | Components                | Key Details                                                                                                      |
| ----------------------------------------- | ------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `.planning/specs/BENTO_GRID.md`              | StatsBentoCards           | Bento grid architecture, layout, component contracts, responsive behavior, StatsBentoCards composition layer     |
| `.planning/specs/LEFT_SIDEBAR.md`            | Sidebar                   | Collapsible navigation, GSAP animations (circ.out easing), toggle button specs, nav items                        |
| `.planning/specs/RIGHT_SIDEBAR.md`           | RightSidebar, Timeline    | Calendar grid layout, timeline slot heights (88px), card positioning logic, event data structure, color mappings |
| `.planning/specs/CONNECTED_MASTER_DETAIL.md` | PatientList, VisitDetails | Specs for the Connected Master-Detail Card pattern, overlapping layout, and GSAP animations                      |
| `.planning/specs/STATISTICS_PAGE.md`         | Statistics & Reports page | Full page architecture, tab content specs, color mappings, mock data generators, design rules                    |
| `.planning/specs/SETTINGS_PAGE.md`           | Settings page             | Tabbed settings (Profile, Notifications, Security, Appearance, System), form layouts, toggle patterns            |
| `.planning/specs/DOCUMENTS_PAGE.md`          | Documents Base page       | Document grid, category filters, type color mappings, search, hover actions                                      |
| `.planning/specs/SCHEDULE_PAGE.md`           | Schedule page             | Weekly calendar grid, color-coded event cards, overlap/position calculators, time gutter                         |
| `.planning/specs/PATIENT_DETAIL_PAGE.md`     | Patient detail page       | Patient profile view at `/patients/[id]`, medical records, visit history                                         |

### Timeline Component Quick Reference

```
Slot Height: 88px (h-22)
Time Column: w-12 (48px)
Card Gap: 6px
Card Height: slots × 88px - 6px

Time Slots: 07:00, 07:30, 08:00, 08:30, 09:00, 09:30, 10:00
```

---

## Design Resources

### Implementation Layer (Practical Guides)
Quick-start documentation for developers. Keep these open while coding:

| Document | Purpose | When to Use |
|----------|---------|-------------|
| **`docs/IMPLEMENTATION_WORKFLOW.md`** | **🚀 START HERE** — Task-based guide showing exactly what to read for each task (spacing, components, tokens, etc.) | **New developers start here!** |
| `docs/guides/TOKENS_QUICK_REFERENCE.md` | **One-page cheat sheet** — All common tokens at a glance | **Keep this open while coding** |
| `docs/guides/INTEGRATION_EXAMPLES.md` | **Practical patterns** — Complete component examples showing how all design systems work together | Building new components, copy/paste templates |
| `docs/guides/IMPLEMENTATION_CHECKLIST.md` | **Prioritized tasks** — P0/P1/P2 action items for design system compliance | Sprint planning, code reviews, tracking progress |
| `docs/guides/DESIGN_TOKENS_REFERENCE.md` | **Master token values** — Single source of truth for all spacing, color, typography, animation, and layout tokens | Setting up tokens.ts, resolving inconsistencies |
| `docs/guides/TOKENS_QUICK_REFERENCE.md` | **One-page cheat sheet** — All common tokens at a glance | **Keep this open while coding** |
| `docs/guides/INTEGRATION_EXAMPLES.md` | **Practical patterns** — Complete component examples showing how all design systems work together | Building new components, copy/paste templates |
| `docs/guides/IMPLEMENTATION_CHECKLIST.md` | **Prioritized tasks** — P0/P1/P2 action items for design system compliance | Sprint planning, code reviews, tracking progress |
| `docs/guides/IMPLEMENTATION_LAYER_GUIDE.md` | **How to use these docs** — Overview and workflow guide | Onboarding, understanding documentation structure |

### Design Playbooks (Reference Material)
Comprehensive theory and research (1000+ lines each):

| Document | Topic |
|----------|-------|
| `docs/playbooks/TYPOGRAPHY_PLAYBOOK.md` | Typography system (311 lines) |
| `docs/playbooks/SPACING_SYSTEMS_PLAYBOOK.md` | 8pt grid methodology (1174 lines) |
| `docs/playbooks/ANIMATIONS_PLAYBOOK.md` | Animation principles (1641 lines) |
| `docs/playbooks/COLOR_THEORY_PLAYBOOK.md` | Color theory and usage |
| `docs/playbooks/LAYOUTS_AND_GRID_SYSTEMS_PLAYBOOK.md` | Grid system |
| `docs/playbooks/COMPONENT_DESIGN_PLAYBOOK.md` | Component architecture (1999+ lines) |
| `docs/playbooks/CSS_TIPS_TECHNIQUES_PLAYBOOK.md` | CSS best practices (1564 lines) |
| `docs/playbooks/DESIGN_WORKFLOW_PLAYBOOK.md` | Design process |
| `docs/playbooks/VISUAL_HIERARCHY_PLAYBOOK.md` | Hierarchy principles (886 lines) |

> **Tip:** Use **Implementation Layer** docs for day-to-day coding. Reference **Playbooks** for deep-dive theory and research.

### Superdesign Project
- **Project ID:** `87070ccd-99fa-4411-941f-c676edc68b15`
- **URL:** https://app.superdesign.dev/teams/efcf05f3-1b17-4965-aea2-c07338bb33fb/projects/87070ccd-99fa-4411-941f-c676edc68b15

### Design Iterations
- Initial: Intelly Healthcare Design (warm colors)
- Iteration 1: Glassmorphism with priority colors
- Iteration 2: Minimal Monochromatic baseline (grayscale, subtle, clean)
- **Current: Runtime Color Theme Variants** (`slate`, `warm`, `cool`, `sage`, `rose`)

---

## Useful Commands

```bash
# Development
bun dev                      # Start dev server
bun run build                # Production build
bun run lint                 # Run ESLint

# Documentation
bun run sync-agents          # Sync agent documentation files
```

---

## Contact

**Agency:** Khanect AI Automation Agency  
**Project:** Khanect Omni Health
