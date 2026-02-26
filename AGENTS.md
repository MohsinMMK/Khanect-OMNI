# Khanect Omni Health

> Multi-tenant Hospital Management SaaS Platform
> Stack: Next.js + Supabase + Expo + TypeScript + Bun
> Positioning: India-first enterprise trust (DPDP + ABDM-aligned)

---

## Executive Architecture

```
Ã¢â€Å’Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Â¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Â¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Â
Ã¢â€â€š   Web (Next.js)  Ã¢â€â€š Patient Mobile   Ã¢â€â€š  Staff Mobile    Ã¢â€â€š
Ã¢â€â€š React 19.2.3     Ã¢â€â€š React 18.3.1     Ã¢â€â€š  React 18.3.1    Ã¢â€â€š
Ã¢â€â€š Tailwind v4.0.14 Ã¢â€â€š NativeWind v4    Ã¢â€â€š  NativeWind v4   Ã¢â€â€š
Ã¢â€â€š Next.js 16.2.0   Ã¢â€â€š Expo SDK 54      Ã¢â€â€š  Expo SDK 54     Ã¢â€â€š
Ã¢â€â€š                  Ã¢â€â€š RN 0.81.0        Ã¢â€â€š  RN 0.81.0       Ã¢â€â€š
Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Â¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Â´Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Â¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Â´Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Â¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Ëœ
         Ã¢â€â€š                  Ã¢â€â€š                  Ã¢â€â€š
         Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Â¼Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Ëœ
                            Ã¢â€â€š
              Ã¢â€Å’Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€“Â¼Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Â
              Ã¢â€â€š    @khanect/shared         Ã¢â€â€š
              Ã¢â€â€š   Zod 4.3.6 + Types        Ã¢â€â€š
              Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Â¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Ëœ
                            Ã¢â€â€š
         Ã¢â€Å’Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Â¼Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Â
         Ã¢â€â€š                  Ã¢â€â€š                  Ã¢â€â€š
   Ã¢â€Å’Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€“Â¼Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Â    Ã¢â€Å’Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€“Â¼Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Â   Ã¢â€Å’Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€“Â¼Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Â
   Ã¢â€â€š Supabase  Ã¢â€â€š    Ã¢â€â€š  Next.js    Ã¢â€â€š   Ã¢â€â€š   ABDM      Ã¢â€â€š
   Ã¢â€â€š Postgres  Ã¢â€â€š    Ã¢â€â€š    API      Ã¢â€â€š   Ã¢â€â€š  Adapter    Ã¢â€â€š
   Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Ëœ    Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Ëœ   Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Ëœ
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
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ (auth)/login, /signup           # Auth routes
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ (dashboard)/                    # Admin persona
Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ dashboard, /patients, /schedule
Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ billing, /documents, /settings
Ã¢â€â€š   Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ analytics, /statistics
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ (provider)/                     # Clinical persona
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ (fulfillment)/                  # Service persona  
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ (facilities)/                   # Facilities persona
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ api/v1/                         # API routes
Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ abdm/*                      # ABDM compliance
Ã¢â€â€š   Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ mobile/*                    # Mobile APIs
Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ super-admin/                    # Super admin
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
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ (tabs)/               Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ (tabs)/
Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ index (home)      Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ index (rounds)
Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ appointments      Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ tasks
Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ records           Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ scan
Ã¢â€â€š   Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ profile           Ã¢â€â€š   Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ alerts
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ booking/[type]        Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ patient/[id]
Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ auth/                 Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ auth/
```

### Feature Organization
```
features/                           # Feature-based modules
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ patients/                       # Patient feature
Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ components/                 # PatientCard, PatientList
Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ lib/                        # Patient utilities
Ã¢â€â€š   Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ types.ts
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ auth/lib/rbac.ts                # Role-based access
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ abdm/                           # ABDM compliance
Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ mobile/                         # Mobile API handlers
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
| Feb 24 | TypeScript Fixes | Fixed Zod 4 API changes (errors Ã¢â€ â€™ issues), test setup |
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
- Ã¢Å“â€¦ Using Base UI's native `render` prop (not `asChild` wrapper)
- Ã¢Å“â€¦ `Positioner` + `Popup` pattern for tooltips
- Ã¢Å“â€¦ No custom compatibility layers - pure Base UI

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
Ã¢â€Å’Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Â
Ã¢â€â€š                        GSD (Conductor)                           Ã¢â€â€š
Ã¢â€â€š  Ã¢â€Å’Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Â  Ã¢â€Å’Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Â  Ã¢â€Å’Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Â  Ã¢â€Å’Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Â             Ã¢â€â€š
Ã¢â€â€š  Ã¢â€â€š Discuss Ã¢â€â€šÃ¢â€â‚¬Ã¢â€“Â¶Ã¢â€â€š  Plan   Ã¢â€â€šÃ¢â€â‚¬Ã¢â€“Â¶Ã¢â€â€š Execute Ã¢â€â€šÃ¢â€â‚¬Ã¢â€“Â¶Ã¢â€â€š Verify  Ã¢â€â€š             Ã¢â€â€š
Ã¢â€â€š  Ã¢â€â€š  Human  Ã¢â€â€š  Ã¢â€â€š  Human  Ã¢â€â€š  Ã¢â€â€š  Carl   Ã¢â€â€š  Ã¢â€â€š  Human  Ã¢â€â€š             Ã¢â€â€š
Ã¢â€â€š  Ã¢â€â€šApproval Ã¢â€â€š  Ã¢â€â€šApproval Ã¢â€â€š  Ã¢â€â€š  Skill  Ã¢â€â€š  Ã¢â€â€šApproval Ã¢â€â€š             Ã¢â€â€š
Ã¢â€â€š  Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Â¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Ëœ  Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Â¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Ëœ  Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Â¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Ëœ  Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Â¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Ëœ             Ã¢â€â€š
Ã¢â€â€š       Ã¢â€â€š            Ã¢â€â€š            Ã¢â€â€š            Ã¢â€â€š                   Ã¢â€â€š
Ã¢â€â€š       Ã¢â€“Â¼            Ã¢â€“Â¼            Ã¢â€“Â¼            Ã¢â€“Â¼                   Ã¢â€â€š
Ã¢â€â€š   requirements  architecture  worktrees   security              Ã¢â€â€š
Ã¢â€â€š   compliance    worktrees     execution   testing               Ã¢â€â€š
Ã¢â€â€š                 security      checkpoints sign-off              Ã¢â€â€š
Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Ëœ
                              Ã¢â€â€š
        Ã¢â€Å’Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Â¼Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Â
        Ã¢â€â€š                     Ã¢â€â€š                     Ã¢â€â€š
   Ã¢â€Å’Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€“Â¼Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Â          Ã¢â€Å’Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€“Â¼Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Â          Ã¢â€Å’Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€“Â¼Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Â
   Ã¢â€â€šsuperpowersÃ¢â€â€š         Ã¢â€â€šsuperdesignÃ¢â€â€š         Ã¢â€â€šfrontend-Ã¢â€â€š
   Ã¢â€â€š (backend) Ã¢â€â€š         Ã¢â€â€š(design system)Ã¢â€â€š      Ã¢â€â€š design  Ã¢â€â€š
   Ã¢â€â€š           Ã¢â€â€š         Ã¢â€â€š           Ã¢â€â€š         Ã¢â€â€š(mobile/ Ã¢â€â€š
   Ã¢â€â€šFHIR, API, Ã¢â€â€š         Ã¢â€â€štokens,    Ã¢â€â€š         Ã¢â€â€š web)    Ã¢â€â€š
   Ã¢â€â€šaudit, RLS Ã¢â€â€š         Ã¢â€â€šcomponents,Ã¢â€â€š         Ã¢â€â€š         Ã¢â€â€š
   Ã¢â€â€š           Ã¢â€â€š         Ã¢â€â€ša11y       Ã¢â€â€š         Ã¢â€â€šscreens, Ã¢â€â€š
   Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Ëœ         Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Ëœ         Ã¢â€â€šforms    Ã¢â€â€š
                                               Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€Ëœ
```

### Directory Structure

```
.carl/                      # Carl Skills Registry
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ skills/
Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ superpowers/       # Backend/FHIR/API
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ skill.yaml
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ workflows/
Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ superdesign/       # Design system
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ skill.yaml
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ workflows/
Ã¢â€â€š   Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ frontend-design/   # Mobile/Web UI
Ã¢â€â€š       Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ skill.yaml
Ã¢â€â€š       Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ workflows/
Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ contexts/              # Git worktrees (isolated)
    Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ backend/           # Only backend code
    Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ shared-ui/         # Only design system
    Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ mobile-app/        # Only mobile apps
    Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ web-app/           # Only web app

.context7/                  # Documentation Context
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ config.json            # Indexed documentation sources
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ indexes/               # Vector indexes
Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ fhir-r4/           # HL7 FHIR R4 specs
Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ react-19/          # React documentation
Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ react-native-076/  # React Native docs
Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ supabase-js/       # Supabase client docs
Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ nextjs-16/         # Next.js documentation
Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ tailwind-v4/       # Tailwind CSS docs
Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ abdm-docs/         # ABDM documentation
Ã¢â€â€š   Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ project-docs/      # Local .planning/ docs
Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ README.md              # Context7 integration guide

.gsd/                       # GSD Phase Gates
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ phases/
Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ 01-discuss/        # Requirements, compliance
Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ 02-plan/           # Architecture, security
Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ 03-execute/        # Implementation (Carl)
Ã¢â€â€š   Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ 04-verify/         # Testing, sign-off
Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ templates/
    Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ hipaa-checklist.md
    Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ accessibility-checklist.md
    Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ backend-execution.md
    Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ frontend-execution.md
    Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ design-execution.md

projects/                   # Active GSD Projects
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ _template/             # Copy for new features
Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ feature-*/             # Per-feature folders
    Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ 01-discuss/
    Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ 02-plan/
    Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ 03-execute/
    Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ 04-verify/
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
| Discuss | `requirements.md`, `compliance-review.md` | Ã¢Å“â€¦ Done |
| Plan | `architecture.md`, `data-flow.md` | Ã¢ÂÂ³ Active |
| Execute | `backend-progress.md`, `frontend-progress.md` | Ã¢Â¬Å“ Pending |
| Verify | `security-scan.md`, `audit.log` | Ã¢Â¬Å“ Pending |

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



