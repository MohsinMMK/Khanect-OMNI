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

---

## Current Status

### ✅ Phase 1: Foundation Setup - COMPLETE

- Next.js 16.1.6 with Bun, TypeScript, Tailwind CSS v4
- shadcn/ui components (button, card, input, avatar, badge, label, select, dialog, skeleton, command, table, separator, sonner)
- Custom design tokens (cream, accent colors, dark sidebar)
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
5. ✅ Built PatientList widget with status badges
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
3. ✅ Built SettingsTabs with lucide icons and accent-pink active state
4. ✅ Built ProfileTab with avatar, personal info form (name, email, role, phone, department, employee ID, bio)
5. ✅ Built NotificationsTab with communication and activity toggle switches
6. ✅ Built SecurityTab with password change, 2FA toggle, and active sessions list
7. ✅ Built AppearanceTab with theme selector (Light/Dark/System), accent color picker, font size, compact mode
8. ✅ Built SystemTab with organization info, localization, data export, and API access
9. ✅ Created `/documents` route with document management interface
10. ✅ Built DocumentsPage with search, category filters (All/Reports/Forms/Policies/Templates), and 9 mock documents in responsive card grid
11. ✅ Updated AppShell to hide RightSidebar on `/settings` and `/documents` routes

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

### Color Palette

| Token           | Hex       | Usage                |
| --------------- | --------- | -------------------- |
| `cream`         | `#F5F3EE` | Page background      |
| `cream-dark`    | `#EDE9E0` | Hover states         |
| `sidebar`       | `#1C1C1C` | Dark sidebar         |
| `accent-yellow` | `#F5D867` | Patients, warnings   |
| `accent-pink`   | `#F5B8DB` | Sessions, highlights |
| `accent-sage`   | `#9AAB63` | Success, payments    |
| `accent-sky`    | `#B6CAEB` | Info, diagnostics    |

### Typography

- **Font:** Inter (Google Fonts)
- **Headings:** 600 weight, 24-32px
- **Body:** 400 weight, 14-16px

### Border Radius

| Component                                         | Class          | Size           |
| ------------------------------------------------- | -------------- | -------------- |
| **Card** (base)                                   | `rounded-2xl`  | 16px (1rem)    |
| **BentoGrid cards**                               | `rounded-2xl`  | 16px (1rem)    |
| **Timeline event cards**                          | `rounded-xl`   | 12px (0.75rem) |
| **PatientCardStack**                              | `rounded-2xl`  | 16px (1rem)    |
| **Sidebar buttons (Add Event, View All Details)** | `rounded-full` | Pill shape     |
| **Month selector (Feb 2026)**                     | `rounded-full` | Pill shape     |
| **Badges**                                        | `rounded-full` | Pill shape     |
| **Buttons (default)**                             | `rounded-md`   | 6px (0.375rem) |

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
│   │   ├── globals.css             # Design tokens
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
│   │   │   ├── PatientList.tsx
│   │   │   ├── CommandPalette.tsx
│   │   │   ├── TopHeader.tsx       # Search bar + filter tabs
│   │   │   ├── RightSidebar.tsx    # Calendar + Timeline (see .planning/specs/RIGHT_SIDEBAR.md)
│   │   │   ├── Timeline.tsx        # Today's events timeline (see .planning/specs/RIGHT_SIDEBAR.md)
│   │   │   ├── VisitDetails.tsx    # Selected patient details
│   │   │   ├── StatsCards/         # Intelly-style stat cards
│   │   │   │   ├── PatientsCard.tsx
│   │   │   │   ├── VisitsSummaryCard.tsx
│   │   │   │   ├── ConditionCard.tsx
│   │   │   │   └── SessionsCard.tsx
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
│   ├── lib/supabase/
│   │   ├── client.ts               # Browser client
│   │   └── server.ts               # Server client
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
    brand_color TEXT DEFAULT '#F5B8DB',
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

---

## Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=https://bkqihlaqmgerkarmbqzm.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## Application Routes

| Route          | Persona    | Description                 |
| -------------- | ---------- | --------------------------- |
| `/`            | -          | Landing page                |
| `/login`       | -          | Authentication              |
| `/signup`      | -          | Registration with tenant    |
| `/dashboard`   | Admin      | Command Center              |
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
