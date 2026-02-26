# Khanect Omni Health

> Multi-tenant Hospital Management SaaS Platform
> Stack: Next.js + Supabase + Expo + TypeScript + Bun
> Positioning: India-first enterprise trust (DPDP + ABDM-aligned)

---

## Executive Architecture

```
┌──────────────────┬──────────────────┬──────────────────┐
│   Web (Next.js)  │ Patient Mobile   │  Staff Mobile    │
│ React 19.2.3     │ React 18.3.1     │  React 18.3.1    │
│ Tailwind v4.0.14 │ NativeWind v4    │  NativeWind v4   │
│ Next.js 16.2.0   │ Expo SDK 54      │  Expo SDK 54     │
│                  │ RN 0.81.0        │  RN 0.81.0       │
└────────┬─────────┴────────┬─────────┴────────┬─────────┘
         │                  │                  │
         └──────────────────┼──────────────────┘
                            │
              ┌─────────────▼──────────────┐
              │    @khanect/shared         │
              │   Zod 4.3.6 + Types        │
              └─────────────┬──────────────┘
                            │
         ┌──────────────────┼──────────────────┐
         │                  │                  │
   ┌─────▼─────┐    ┌──────▼──────┐   ┌──────▼──────┐
   │ Supabase  │    │  Next.js    │   │   ABDM      │
   │ Postgres  │    │    API      │   │  Adapter    │
   └───────────┘    └─────────────┘   └─────────────┘
```

### Core Principles
1. Single Source of Truth: Supabase Postgres shared across web/mobile
2. Universal Tenant Isolation: RLS on every tenant-scoped table
3. Role + Policy Enforcement: RBAC at API and DB boundaries
4. Consent-Aware Interop: ABDM-aligned integration layer
5. Offline-First Mobile: Delta sync + conflict-safe local cache
6. Audit by Default: Immutable mutation trails

### Application Topology
| Layer | Technology | Version | Location |
|-------|------------|---------|----------|
| **Web** | Next.js + React | 16.2.0 / 19.2.3 | `apps/web` |
| **Mobile Patient** | Expo + React Native | 54.0.0 / 0.82.0 | `apps/mobile-patient` |
| **Mobile Staff** | Expo + React Native | 54.0.0 / 0.82.0 | `apps/mobile-staff` |
| **Shared** | Zod + Types | 4.3.6 | `packages/shared` |
| **Database** | Supabase Postgres | Latest | Cloud-hosted |

### Key Technologies
| Category | Web | Mobile | Shared |
|----------|-----|--------|--------|
| **Framework** | Next.js 16.2.0 | Expo ~54.0.0 | - |
| **React** | 19.2.3 | 18.3.1 / RN 0.81.0 | - |
| **Styling** | Tailwind ^4.0.14 | NativeWind ^4.1.0 | - |
| **Validation** | Zod ^4.3.6 | - | Zod ^4.3.6 |
| **Database** | @supabase/ssr ^0.8.0 | @supabase/supabase-js ^2.97.0 | @supabase/supabase-js ^2.97.0 |
| **UI** | Base UI ^1.0.0 | Native components | - |
| **Animation** | Framer Motion ^12.20.4, GSAP ^3.14.2 | Reanimated ~4.0.0 | - |
| **State** | Server Actions | TanStack Query ^5.66.0 + Zustand ^5.0.3 | - |
| **Testing** | Vitest + RTL | - | Vitest |

> **Full details**: See `.planning/codebase/STACK.md` for complete dependency list with all version numbers.

---

## System Architecture

### Web App Structure (Next.js App Router)
```
app/
├── (auth)/login, /signup           # Auth routes
├── (dashboard)/                    # Admin persona
│   ├── dashboard, /patients, /schedule
│   ├── billing, /documents, /settings
│   └── analytics, /statistics
├── (provider)/                     # Clinical persona
├── (fulfillment)/                  # Service persona  
├── (facilities)/                   # Facilities persona
├── api/v1/                         # API routes
│   ├── abdm/*                      # ABDM compliance
│   └── mobile/*                    # Mobile APIs
└── super-admin/                    # Super admin
```

### Layout Architecture

Each persona has its own AppShell with shared or specific sidebars:

| Persona | Left Sidebar | Right Sidebar | Notes |
|---------|-------------|---------------|-------|
| **Admin** (`AppShell`) | `Sidebar` | `RightSidebar` | Calendar + Timeline |
| **Provider** (`ProviderAppShell`) | `ProviderSidebar` | `ProviderRightSidebar` | Today's Schedule + Quick Stats |
| **Fulfillment** (`FulfillmentAppShell`) | `FulfillmentSidebar` | None | Focused on queue view |
| **Facilities** (`FacilitiesAppShell`) | `FacilitiesSidebar` | None | Job management focused |

**Right Sidebar Components:**
- `RightSidebar` (Admin) - Mini calendar, generic timeline
- `ProviderRightSidebar` (Provider) - Today's appointments, patient stats, alerts

### Mobile Structure (Expo Router)
```
mobile-patient/          mobile-staff/
├── (tabs)/               ├── (tabs)/
│   ├── index (home)      │   ├── index (rounds)
│   ├── appointments      │   ├── tasks
│   ├── records           │   ├── scan
│   └── profile           │   └── alerts
├── booking/[type]        └── patient/[id]
└── auth/                 └── auth/
```

### Feature Organization
```
features/                           # Feature-based modules
├── patients/                       # Patient feature
│   ├── components/                 # PatientCard, PatientList
│   ├── lib/                        # Patient utilities
│   └── types.ts
├── auth/lib/rbac.ts                # Role-based access
├── abdm/                           # ABDM compliance
└── mobile/                         # Mobile API handlers
```

> **Full architecture**: See `.planning/codebase/ARCHITECTURE.md` for detailed data flow, component hierarchy, and patterns.

---

## Database & API

### Core Tables (RLS Enabled)
| Table | Purpose |
|-------|---------|
| `tenants` | Multi-tenant isolation |
| `profiles` | Users with roles (admin, provider, etc.) |
| `patients`, `appointments`, `tasks`, `documents` | Domain data |
| `consent_artifacts` | ABDM consent records |
| `audit_logs` | Compliance audit trail |
| `sync_queue`, `push_tokens` | Mobile infrastructure |

### API Routes
| Prefix | Purpose |
|--------|---------|
| `/api/v1/*` | Web API (patients, appointments, tasks, documents) |
| `/api/v1/mobile/*` | Mobile API (sync, upload, push, scan) |
| `/api/v1/abdm/*` | ABDM compliance (consent, health-records, audit) |

---

## Integrations

| Service | Purpose | Config Location |
|---------|---------|-----------------|
| **Supabase** | DB, Auth, Realtime, Storage | Env vars: `SUPABASE_*` |
| **Sentry** | Error tracking | `SENTRY_DSN` |
| **Resend** | Email | `RESEND_API_KEY` |
| **WhatsApp** | Notifications | `WHATSAPP_*` |
| **ABDM** | Health exchange | `lib/abdm/` |

---

## Scripts

```bash
bun run dev                 # Web dev
bun run dev:mobile-patient  # Patient mobile
bun run dev:mobile-staff    # Staff mobile
bun run build               # Build all
bun run build:web           # Build web only
bun run test                # Tests (watch)
bun run test:run            # Tests (once)
bun run lint                # ESLint
bun run typecheck           # Type check
```

---

## Version Matrix

| Package | Web | Mobile | Shared | Notes |
|---------|-----|--------|--------|-------|
| React | 19.2.3 | 18.3.1 | - | Expo SDK 54 limitation |
| Tailwind | ^4.0.14 | ^3.4.0 | - | NativeWind requires v3 |
| Zod | ^4.3.6 | ^4.3.6 | ^4.3.6 | **Aligned** |
| Supabase JS | ^2.97.0 | ^2.97.0 | ^2.97.0 | Consistent |
| Expo | - | ~54.0.0 | - | Both mobile apps |

---

## Security & Infrastructure

| Component | Location | Purpose |
|-----------|----------|---------|
| **Proxy** | `apps/web/src/proxy.ts` | Auth, tenant injection, role-based routing |
| **Error Boundary** | `app/error.tsx` | Root error handler |
| **Error Boundary** | `app/(dashboard)/error.tsx` | Dashboard error handler |
| **Error Boundary** | `app/global-error.tsx` | Global error handler |

**Protected Routes:** `/dashboard/*`, `/patients/*`, `/provider/*`, `/fulfillment/*`, `/facilities/*`

---

## Conventions

| Aspect | Pattern |
|--------|---------|
| **Components** | PascalCase, one per file |
| **Hooks** | camelCase with `use` prefix |
| **Utilities** | camelCase |
| **Styling** | Tailwind utilities, CVA for variants, `cn()` for conditionals |
| **State** | Web: Server Actions; Mobile: TanStack Query + Zustand |

---

## Documentation References

### Daily Development
| File | Contents |
|------|----------|
| `docs/IMPLEMENTATION_WORKFLOW.md` | **Start here** - Task-based guide |
| `docs/guides/TOKENS_QUICK_REFERENCE.md` | Design tokens cheat sheet |
| `docs/guides/INTEGRATION_EXAMPLES.md` | Copy-paste component patterns |
| `docs/REFACTOR_PHASES_HANDOFF.md` | Active refactoring work |

### Architecture & Codebase
| File | Contents |
|------|----------|
| `.planning/codebase/STACK.md` | Complete dependency versions |
| `.planning/codebase/ARCHITECTURE.md` | Component structure, data flow |
| `.planning/codebase/CONVENTIONS.md` | Coding patterns, file organization |
| `.planning/codebase/CONCERNS.md` | Technical debt, known issues |
| `.planning/codebase/STRUCTURE.md` | Full directory tree |
| `.planning/codebase/INTEGRATIONS.md` | External APIs, services |
| `.planning/codebase/TESTING.md` | Test setup, patterns |
| `.planning/FIXES.md` | Recent infrastructure fixes |

### Research & Reference (Deep Dive)
| Path | Contents |
|------|----------|
| `.planning/research/playbooks/` | Design theory (typography, spacing, animation) |
| `.planning/research/sajid-*.md` | Source research material |
| `.planning/phases/plans/` | Historical phase documentation (17-21) |
| `.planning/specs/` | UI specifications |

### GSD + Carl Workflow
| Path | Contents |
|------|----------|
| `.carl/skills/*/skill.yaml` | Skill definitions |
| `.carl/skills/*/workflows/*.yaml` | Workflow specifications |
| `.gsd/templates/*.md` | Phase gate checklists |
| `projects/_template/` | New project template |
| `projects/feature-*/` | Active feature work |

### Context7 Documentation Indexes
| Index | Source | Use Case |
|-------|--------|----------|
| `fhir-r4` | HL7 FHIR R4 Spec | superpowers skill - FHIR resources |
| `react-19` | React 19 Docs | frontend-design skill - Web components |
| `react-native-076` | React Native 0.76 | frontend-design skill - Mobile screens |
| `supabase-js` | Supabase Client | superpowers skill - Database/Auth |
| `nextjs-16` | Next.js 16 Docs | frontend-design skill - App Router |
| `tailwind-v4` | Tailwind v4 Docs | superdesign skill - Styling |
| `abdm-docs` | ABDM Sandbox | superpowers skill - India compliance |
| `project-docs` | Local .planning/ | All skills - Project context |

---

## Current Status

**All 21 Phases COMPLETE** (as of February 25, 2026)

| # | Phase | # | Phase |
|---|-------|---|-------|
| 1 | Foundation Setup | 12 | Settings & Documents |
| 2 | Multi-Tenancy Core | 13 | Minimal Monochromatic Redesign |
| 3 | Authentication | 14 | Design Token Normalization |
| 4 | Command Center (Admin) | 15 | Security Hardening |
| 5 | Provider (Clinical) | 16 | Observability |
| 6 | UX Enhancements | 17 | Mobile Monorepo |
| 7 | Fulfillment (Service) | 18 | Patient Mobile |
| 8 | Taskmaster (Facilities) | 19 | Staff Mobile |
| 9 | Analytics | 20 | Mobile API Hardening |
| 10 | Launch & Handoff | 21 | ABDM Compliance |
| 11 | Intelly Redesign | | |

### Planned Phases

---

## Recent Phase Summary

| Phase | Date | Goal | Key Deliverables |
|-------|------|------|------------------|
| **15** | Feb 21 | Security Hardening | RLS policies, RBAC system, audit logs |
| **16** | Feb 21 | Observability | Background jobs, Sentry integration |
| **17** | Feb 23 | Mobile Platform | Monorepo structure, shared packages |
| **18** | Feb 23 | Patient Mobile | Booking, secure storage, notifications |
| **19** | Feb 23 | Staff Mobile | Barcode scanning, task management |
| **20** | Feb 23 | Mobile APIs | Delta sync, chunked upload, push notifications |
| **21** | Feb 23 | ABDM Compliance | Consent management, FHIR integration, audit trails |

### Recent Work (Post-Phase 21)

| Date | Work | Details |
|------|------|---------|
| Feb 24 | Base UI Migration | Removed Radix UI, standardized on `@base-ui-components/react` |
| Feb 24 | TypeScript Fixes | Fixed Zod 4 API changes (errors → issues), test setup |
| Feb 24 | Coss UI Migration | Added `@coss/command`, `@coss/colors-neutral` for Cal.com design system |
| Feb 24 | Command Palette Update | Migrated to coss command with Base UI Dialog + Autocomplete |
| Feb 24 | Provider RightSidebar | Added persona-specific sidebar with today's schedule & quick stats |
| Feb 24 | CSS Isolation | Added Base UI required isolation (`isolate` wrapper) for portal components |
| Feb 24 | Calendar Migration | Replaced hand-rolled calendars with `@coss/calendar` (react-day-picker) + week numbers in both sidebars |
| Feb 24 | Bento Cards Overhaul | Patient Census (semi-circle gauge), OPD/IPD Flow (hourly stacked bars), Patient Acuity (triage + bed occupancy), Staff Activity (coverage + weekly trend) |
| Feb 24 | Layout Tightening | Removed bottom buttons from sidebars, reduced main content padding, removed "Show all" from greeting |
| Feb 24 | Sidebar Modernization | Replaced Tabler icons with Remix Icons (line/fill active states), removed Settings+SignOut card, consolidated into My Account menu, moved profile avatar from navbar to sidebar, fixed Base UI hydration mismatch |
| Feb 25 | Unified Phase Verification Refresh | Updated phases 09-21 to detailed verification complete, all production-ready |
| Feb 25 | Live DB Hardening Migration | Applied `20260225140140_harden_service_role_policies` with verified service-role-enforced write paths |
| Feb 25 | Mobile API Rate Limiting Hardening | Implemented distributed-first limiter with controlled in-memory fallback and deploy/runtime preflight checks |
| Feb 25 | Conformance Test Expansion | Added FHIR mapper conformance tests and mobile rate-limit unit tests |
| Feb 25 | Web Env Resolution Hardening | Added hybrid env loading (`apps/web` + root fallback), fail-fast proxy env wiring, startup/preflight wrappers, and committed `.env.example` templates |
| Feb 26 | Schedule UX Action Wiring | Implemented functional schedule controls across admin/provider/fulfillment/facilities routes: refresh, date picker, today/week/month views, event selection/actions, and API-backed add/edit/status flows with retry/error feedback |
| Feb 26 | Schedule Calendar Grid Views | Redesigned Week and Month schedule views with professional calendar grid layout: ISO week numbering, equal-width day columns, current week highlighting (W9), event positioning by time, and proper month-date isolation |
| Feb 26 | Schedule Page Overhaul | Simplified main header to greeting + action buttons only; moved all navigation to view-specific sub-headers; unified Day/Week/Month grid layouts with card-style navigation (◀ Week 9 ▶ / ◀ February 2026 ▶ / ◀ Thursday, Feb 26 ▶); removed duplicate date pickers and view tabs; added DayTimelineView component for single-day grid view |
| Feb 27 | Schedule Header Styling | Added curved header with border and shadow; reduced overall padding; unified layout spacing across all views |
| Feb 27 | Schedule Grid Refinements | 24-hour timeline coverage (00:00-23:30) with 30-minute slots; 72px slot height for generous spacing; 96px time column width; 24-hour time format (HH:MM); centered time labels with muted background badges |
| Feb 27 | Schedule Current Time Indicator | Red current time line across all day columns in Week/Month/Day views; precise positioning based on actual time; sticky headers with scrollable time grid |

**Current Focus:** All 21 phases are complete and production-ready; track remaining non-blocking advisories in `.phaseverify/phases/STATUS.md`.

---

## UI Component System

### Component Inventory

**Coss UI Components** (`@coss/*`):
- `command.tsx` - Command palette with Base UI Dialog + Autocomplete
- `autocomplete.tsx` - Autocomplete primitive wrapper
- `scroll-area.tsx` - Scroll area component

**Base UI Components** (`@base-ui-components/react`):
- `avatar.tsx`, `dialog.tsx`, `select.tsx`, `separator.tsx`, `tabs.tsx`, `tooltip.tsx`

**Custom Components** (Pure React/Tailwind):
- `button.tsx`, `card.tsx`, `input.tsx`, `label.tsx`, `badge.tsx`, `table.tsx`, `skeleton.tsx`

**Custom Utilities**:
- `slot.tsx` - Custom Slot implementation for `asChild` pattern

**Color System** (`@coss/colors-neutral`):
- Opaque borders with `--alpha()`
- Extended semantic colors (`--info`, `--success`, `--warning`)
- Light/dark mode optimized

### Migration Notes (Feb 24, 2026)

#### Base UI Migration

| Component | Previous | Current | Pattern |
|-----------|----------|---------|---------|
| `tooltip.tsx` | `radix-ui` | `@base-ui-components/react` | Native `render` prop |
| `breadcrumb.tsx` | `radix-ui` Slot | Native `render` prop | Base UI pattern |
| `command.tsx` | `cmdk` | `@coss/command` (Base UI) | Autocomplete pattern |

**Key Changes**:
- ✅ Using Base UI's native `render` prop (not `asChild` wrapper)
- ✅ `Positioner` + `Popup` pattern for tooltips
- ✅ No custom compatibility layers - pure Base UI

**API Changes**:
```tsx
// Before (Radix pattern):
<TooltipTrigger asChild><Link>Home</Link></TooltipTrigger>

// After (Base UI pattern):
<TooltipTrigger render={<Link>Home</Link>} />
```

#### Coss Command Migration

```tsx
// Before (cmdk):
<CommandDialog>
  <CommandInput />
  <CommandList>
    <CommandGroup heading="Navigation">
      <CommandItem onSelect={...}>Dashboard</CommandItem>
    </CommandGroup>
  </CommandList>
</CommandDialog>

// After (@coss/command):
<CommandDialog>
  <CommandDialogPopup>
    <Command items={items}>
      <CommandInput />
      <CommandPanel>
        <CommandList>
          {(group) => (
            <CommandGroup items={group.items}>
              <CommandGroupLabel>{group.label}</CommandGroupLabel>
              <CommandCollection>
                {(item) => <CommandItem onClick={...}>{item.label}</CommandItem>}
              </CommandCollection>
            </CommandGroup>
          )}
        </CommandList>
      </CommandPanel>
      <CommandFooter />
    </Command>
  </CommandDialogPopup>
</CommandDialog>
```

#### CSS Isolation for Base UI

Required for portal components (Dialog, Popover, Select):

```tsx
// layout.tsx
<body className="relative">
  <div className="isolate relative flex min-h-svh flex-col">
    {children}
  </div>
</body>
```

---

## Security Non-Negotiables

| # | Rule |
|---|------|
| 1 | Never ship service-role keys in mobile apps |
| 2 | Always enforce tenant and role checks server-side |
| 3 | Always validate payloads with schema validation |
| 4 | Always mask PHI/PII in logs and observability tools |
| 5 | Prefer soft delete with auditable trail for sensitive entities |
| 6 | Treat policy denials and unusual access as security events |

---

## Environment Variables

| Variable | Service |
|----------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase (Web) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase (Web) |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase (Server) |
| `EXPO_PUBLIC_SUPABASE_URL` | Supabase (Mobile) |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Supabase (Mobile) |
| `SENTRY_DSN` | Error Tracking |
| `RESEND_API_KEY` | Email |
| `WHATSAPP_TOKEN` | WhatsApp Notifications |
| `WHATSAPP_PHONE_NUMBER_ID` | WhatsApp Notifications |

**Web env loading precedence (runtime tooling):**
1. Existing shell/CI env (`process.env`)
2. `apps/web/.env.local`, then `apps/web/.env`
3. `/.env.local`, then `/.env`

---

## Success Metrics

| Metric | Target |
|--------|--------|
| Cross-tenant data leaks | Zero |
| Sensitive mutation logging | 100% with actor/timestamp |
| Core workflow API uptime | 99.9% |
| Bedside workflow completion | Reduced time |
| Patient mobile engagement | Higher conversion/retention |

---

All-in-one becomes best-in-class only if security, reliability, and clinical workflow speed stay strong together.
Feature count alone is not the differentiator; trust + execution quality is.

---

## Carl + GSD Hybrid Workflow

> **Context Isolation for Healthcare Compliance**

This project uses a hybrid architecture combining **Carl's Product OS** (skill-based execution) with **GSD** (phase-gated project management).

### Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        GSD (Conductor)                           │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐             │
│  │ Discuss │─▶│  Plan   │─▶│ Execute │─▶│ Verify  │             │
│  │  Human  │  │  Human  │  │  Carl   │  │  Human  │             │
│  │Approval │  │Approval │  │  Skill  │  │Approval │             │
│  └────┬────┘  └────┬────┘  └────┬────┘  └────┬────┘             │
│       │            │            │            │                   │
│       ▼            ▼            ▼            ▼                   │
│   requirements  architecture  worktrees   security              │
│   compliance    worktrees     execution   testing               │
│                 security      checkpoints sign-off              │
└─────────────────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
   ┌────▼────┐          ┌────▼────┐          ┌────▼────┐
   │superpowers│         │superdesign│         │frontend-│
   │ (backend) │         │(design system)│      │ design  │
   │           │         │           │         │(mobile/ │
   │FHIR, API, │         │tokens,    │         │ web)    │
   │audit, RLS │         │components,│         │         │
   │           │         │a11y       │         │screens, │
   └───────────┘         └───────────┘         │forms    │
                                               └─────────┘
```

### Directory Structure

```
.carl/                      # Carl Skills Registry
├── skills/
│   ├── superpowers/       # Backend/FHIR/API
│   │   ├── skill.yaml
│   │   └── workflows/
│   ├── superdesign/       # Design system
│   │   ├── skill.yaml
│   │   └── workflows/
│   └── frontend-design/   # Mobile/Web UI
│       ├── skill.yaml
│       └── workflows/
└── contexts/              # Git worktrees (isolated)
    ├── backend/           # Only backend code
    ├── shared-ui/         # Only design system
    ├── mobile-app/        # Only mobile apps
    └── web-app/           # Only web app

.context7/                  # Documentation Context
├── config.json            # Indexed documentation sources
├── indexes/               # Vector indexes
│   ├── fhir-r4/           # HL7 FHIR R4 specs
│   ├── react-19/          # React documentation
│   ├── react-native-076/  # React Native docs
│   ├── supabase-js/       # Supabase client docs
│   ├── nextjs-16/         # Next.js documentation
│   ├── tailwind-v4/       # Tailwind CSS docs
│   ├── abdm-docs/         # ABDM documentation
│   └── project-docs/      # Local .planning/ docs
└── README.md              # Context7 integration guide

.gsd/                       # GSD Phase Gates
├── phases/
│   ├── 01-discuss/        # Requirements, compliance
│   ├── 02-plan/           # Architecture, security
│   ├── 03-execute/        # Implementation (Carl)
│   └── 04-verify/         # Testing, sign-off
└── templates/
    ├── hipaa-checklist.md
    ├── accessibility-checklist.md
    ├── backend-execution.md
    ├── frontend-execution.md
    └── design-execution.md

projects/                   # Active GSD Projects
├── _template/             # Copy for new features
└── feature-*/             # Per-feature folders
    ├── 01-discuss/
    ├── 02-plan/
    ├── 03-execute/
    └── 04-verify/
```

### Skills Reference

| Skill | Worktree | Handles | Phase Alignment |
|-------|----------|---------|-----------------|
| **superpowers** | `backend/` | FHIR, API, DB, audit, RLS | 1-3, 15-16, 20-21 |
| **superdesign** | `shared-ui/` | Tokens, components, a11y | 11, 13-14 |
| **frontend-design** | `mobile-app/`, `web-app/` | Screens, forms, state | 4-9, 12, 17-19 |

### Workflow: Adding a Feature

**1. GSD Discuss Phase** (Human)
```bash
# Create project from template
Last Updated: 2026-02-26

cp -r projects/_template projects/feature-[name]

# Fill in:
# - 01-discuss/requirements.md
# - 01-discuss/compliance-review.md
# - Get approvals
```

**2. GSD Plan Phase** (Human + Carl)
```bash
# Carl analyzes which skills needed
# Carl initializes worktrees
carl init-worktrees --project feature-[name]

# Fill in:
# - 02-plan/architecture.md
# - 02-plan/worktree-config.md
# - Get security approval
```

**3. GSD Execute Phase** (Carl + Human Checkpoints)
```bash
# Carl runs skill workflows in isolated worktrees
carl run --skill superpowers --workflow fhir-patient-create
carl run --skill frontend-design --workflow mobile-screen

# Daily checkpoint updates in 03-execute/
```

**4. GSD Verify Phase** (Human)
```bash
# Security scan
# Compliance sign-off
# Merge worktrees to main
```

### Example: Patient Consent Feature

See full example: `projects/feature-patient-consent/`

| Phase | Files | Status |
|-------|-------|--------|
| Discuss | `requirements.md`, `compliance-review.md` | ✅ Done |
| Plan | `architecture.md`, `data-flow.md` | ⏳ Active |
| Execute | `backend-progress.md`, `frontend-progress.md` | ⬜ Pending |
| Verify | `security-scan.md`, `audit.log` | ⬜ Pending |

### Context Isolation Benefits

| Metric | Full Codebase | Worktree Isolation |
|--------|--------------|-------------------|
| Context tokens | ~50,000 | ~8,000 per worktree |
| PHI exposure | All code visible | Only relevant code |
| Compliance risk | High | Low (isolated) |
| Parallel work | Conflicts | Independent |

### Quick Commands

```bash
# List available skills
carl skills list

# Initialize worktrees for a project
carl worktrees init --project feature-[name]

# Run a skill workflow
carl run --skill [name] --workflow [workflow]

# Check project status
ls projects/feature-*/README.md

# View GSD templates
cat .gsd/templates/hipaa-checklist.md
```

### Documentation References

| File | Purpose |
|------|---------|
| `.carl/skills/*/skill.yaml` | Skill definitions |
| `.carl/skills/*/workflows/*.yaml` | Workflow specifications |
| `.gsd/templates/*.md` | Phase gate checklists |
| `projects/_template/` | New project template |
| `projects/feature-*/` | Active feature work |

---

**Start a new feature**: Copy `projects/_template/` and follow GSD phases.
**Carl skills**: Defined in `.carl/skills/` with isolated worktrees.
**Compliance**: HIPAA/ABDM checklists in `.gsd/templates/`.

---

## Phase Verification (Updated Feb 25, 2026)

Project verification artifacts are maintained under `.phaseverify/`.

### Latest Status Sources

- Master index: `.phaseverify/INDEX.md`
- Unified phases status: `.phaseverify/phases/STATUS.md`
- Latest summary report: `.phaseverify/reports/all-phases-summary.md`

### Verification Coverage (01-21)

- Phases 01-21: Detailed verification complete (2026-02-25; phase 17 evidence retained from 2026-02-24 report).

### Detailed Summary (01-21)

| Phase | Name | Status | Score | Production Ready |
|-------|------|--------|-------|------------------|
| 01 | Foundation Setup | Complete | 100% | Yes |
| 02 | Multi-Tenancy Core | Complete | 100% | Yes |
| 03 | Authentication | Complete | 100% | Yes |
| 04 | Command Center (Admin) | Complete | 100% | Yes |
| 05 | Provider (Clinical) | Complete | 100% | Yes |
| 06 | UX Enhancements | Complete | 89% | Yes |
| 07 | Fulfillment (Service) | Complete | 100% | Yes |
| 08 | Taskmaster (Facilities) | Complete | 100% | Yes |
| 09 | Analytics | Complete | 93% | Yes |
| 10 | Launch and Handoff | Complete | 99% | Yes |
| 11 | Intelly Redesign | Complete | 94% | Yes |
| 12 | Settings and Documents | Complete | 95% | Yes |
| 13 | Minimal Monochromatic Redesign | Complete | 91% | Yes |
| 14 | Design Token Normalization | Complete | 93% | Yes |
| 15 | Security Hardening | Complete | 94% | Yes |
| 16 | Observability | Complete | 92% | Yes |
| 17 | Mobile Monorepo | Complete | 100% | Yes |
| 18 | Patient Mobile | Complete | 97% | Yes |
| 19 | Staff Mobile | Complete | 94% | Yes |
| 20 | Mobile API Hardening | Complete | 94% | Yes |
| 21 | ABDM Compliance | Complete | 92% | Yes |

### Current Validation Snapshot (Feb 25, 2026)

1. `bun run --filter @khanect/shared typecheck`: PASS
2. `bun run --filter @khanect/web typecheck`: PASS
3. `bun run --filter @khanect/web test:run`: PASS (27 tests)
4. `bun run --filter @khanect/mobile-patient typecheck`: PASS
5. `bun run --filter @khanect/mobile-staff typecheck`: PASS
6. `bun run --filter @khanect/web build`: PASS
7. `bun run build:web:deploy` (with required deploy vars present): PASS

### Remaining Advisories (Non-Blocking)

| Priority | Advisory | Scope | Recommended Action |
|----------|----------|-------|--------------------|
| Medium | Mutable SQL function `search_path` advisories | DB security posture | Set explicit `search_path` on security-sensitive functions and re-run advisors |
| Medium | Leaked password protection disabled | Auth posture | Enable leaked-password protection in Supabase Auth settings |
| Low | Live distributed limiter smoke test with real Upstash credentials was not executed in this shell | Ops validation | Run post-deploy multi-instance 429 test |



