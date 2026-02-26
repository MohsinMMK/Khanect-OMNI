# Khanect Omni Health - Directory Structure
Last Updated: 2026-02-26


```
D:\Khanect OMNI
├── .agent/                           # Agent-specific files
├── .agents/                          # Agent configurations
│   └── skills/                       # Reusable agent skills
│       ├── gsd/                      # GSD workflow skill
│       ├── kimi-cli-help/            # CLI help skill
│       ├── remotion-best-practices/  # Video creation skill
│       ├── skill-creator/            # Skill creation guide
│       └── superdesign/              # UI/UX design skill
├── .claude/                          # Claude-specific files
├── .codex/                           # Codex-specific files
├── .next/                            # Next.js build output (gitignored)
├── .planning/                        # Planning documents
│   └── codebase/                     # Codebase documentation (this dir)
├── .superdesign/                     # Superdesign outputs
├── .superpowers-temp/                # Temporary superpowers
├── apps/                             # Application packages
│   ├── mobile-patient/               # Patient mobile app (Expo)
│   │   └── src/
│   │       ├── app/                  # Expo Router
│   │       │   ├── (tabs)/           # Tab screens
│   │       │   │   ├── _layout.tsx   # Tab configuration
│   │       │   │   ├── appointments.tsx
│   │       │   │   ├── index.tsx     # Home screen
│   │       │   │   ├── messages.tsx
│   │       │   │   ├── profile.tsx
│   │       │   │   └── records.tsx
│   │       │   └── _layout.tsx       # Root layout
│   │       ├── components/
│   │       │   └── providers/        # Context providers
│   │       ├── lib/
│   │       │   └── supabase.ts       # Supabase client
│   │       └── stores/               # Zustand stores
│   ├── mobile-staff/                 # Staff mobile app (Expo)
│   │   └── src/
│   │       ├── app/
│   │       │   ├── (tabs)/           # Tab screens
│   │       │   │   ├── _layout.tsx
│   │       │   │   ├── alerts.tsx
│   │       │   │   ├── index.tsx     # Rounds screen
│   │       │   │   ├── scan.tsx      # Barcode scanner
│   │       │   │   └── tasks.tsx
│   │       │   ├── patient/
│   │       │   │   └── [id].tsx      # Patient detail
│   │       │   └── _layout.tsx
│   │       ├── components/
│   │       └── lib/
│   │           └── api.ts            # API client
│   └── web/                          # Next.js web application
│       └── src/
│           ├── app/                  # Next.js App Router
│           │   ├── (auth)/           # Auth route group
│           │   │   ├── login/
│           │   │   └── signup/
│           │   ├── (dashboard)/      # Dashboard route group
│           │   │   ├── analytics/
│           │   │   ├── billing/
│           │   │   ├── dashboard/
│           │   │   ├── documents/
│           │   │   ├── layout.tsx    # Dashboard layout
│           │   │   ├── patients/
│           │   │   │   ├── [id]/     # Patient detail
│           │   │   │   └── page.tsx
│           │   │   ├── schedule/
│           │   │   ├── settings/
│           │   │   └── statistics/
│           │   ├── (facilities)/     # Facilities persona
│           │   │   └── facilities/
│           │   ├── (fulfillment)/    # Fulfillment persona
│           │   │   ├── alerts/
│           │   │   ├── fulfillment/
│           │   │   ├── inventory/
│           │   │   └── queue/
│           │   ├── (provider)/       # Provider persona
│           │   │   └── provider/
│           │   ├── api/v1/           # API routes
│           │   │   ├── abdm/         # ABDM compliance APIs
│           │   │   │   ├── audit/log/
│           │   │   │   ├── consent/
│           │   │   │   └── health-records/
│           │   │   └── mobile/       # Mobile app APIs
│           │   │       ├── alerts/
│           │   │       ├── patients/
│           │   │       ├── push/
│           │   │       ├── scan/
│           │   │       ├── sync/
│           │   │       ├── tasks/
│           │   │       ├── upload/
│           │   │       └── wards/
│           │   ├── auth/callback/    # OAuth callback
│           │   ├── globals.css       # Global styles
│           │   ├── layout.tsx        # Root layout
│           │   ├── page.tsx          # Landing page
│           │   └── super-admin/      # Super admin routes
│           ├── components/
│           │   ├── shared/
│           │   │   ├── layout/       # Layout components
│           │   │   │   ├── AnalyticsLayout.tsx
│           │   │   │   ├── AppShell.tsx
│           │   │   │   ├── FacilitiesAppShell.tsx
│           │   │   │   ├── FacilitiesSidebar.tsx
│           │   │   │   ├── FulfillmentAppShell.tsx
│           │   │   │   ├── FulfillmentSidebar.tsx
│           │   │   │   ├── PageTransition.tsx
│           │   │   │   ├── ProviderAppShell.tsx
│           │   │   │   ├── ProviderSidebar.tsx
│           │   │   │   ├── Sidebar.tsx
│           │   │   │   └── TopNavBar.tsx
│           │   │   └── providers/
│           │   │       └── ThemeProvider.tsx
│           │   └── ui/               # UI primitives
│           │       ├── avatar.tsx
│           │       ├── badge.tsx
│           │       ├── bento-grid.tsx
│           │       ├── breadcrumb.tsx
│           │       ├── button.tsx
│           │       ├── card.tsx
│           │       ├── command.tsx
│           │       ├── dialog.tsx
│           │       ├── input.tsx
│           │       ├── label.tsx
│           │       ├── select.tsx
│           │       ├── separator.tsx
│           │       ├── skeleton.tsx
│           │       ├── sonner.tsx
│           │       ├── table.tsx
│           │       ├── tabs.tsx
│           │       └── tooltip.tsx
│           ├── contexts/             # Global contexts
│           ├── features/             # Feature-based modules
│           │   ├── auth/
│           │   │   ├── context/
│           │   │   │   └── TenantContext.tsx
│           │   │   ├── hooks/
│           │   │   ├── lib/
│           │   │   ├── services/
│           │   │   └── types/
│           │   ├── billing/
│           │   │   └── components/
│           │   ├── dashboard/
│           │   │   └── components/
│           │   ├── documents/
│           │   │   └── components/
│           │   ├── facilities/
│           │   │   └── components/
│           │   ├── fulfillment/
│           │   │   └── components/
│           │   ├── patients/
│           │   │   ├── components/
│           │   │   │   ├── clinical/
│           │   │   │   ├── sidebar/
│           │   │   │   └── visit/
│           │   │   └── pages/
│           │   ├── provider/
│           │   │   └── components/
│           │   ├── schedule/
│           │   │   ├── components/
│           │   │   └── pages/
│           │   ├── settings/
│           │   │   ├── components/
│           │   │   │   ├── appearance/
│           │   │   │   ├── notifications/
│           │   │   │   ├── profile/
│           │   │   │   ├── security/
│           │   │   │   └── system/
│           │   │   ├── hooks/
│           │   │   └── pages/
│           │   └── statistics/
│           │       └── components/
│           │           ├── clinical/
│           │           ├── financial/
│           │           ├── operations/
│           │           └── overview/
│           ├── hooks/                # Global hooks (empty)
│           ├── jobs/                 # Background jobs
│           │   ├── appointment-reminders.ts
│           │   └── pdf-generator.ts
│           └── lib/                  # Global utilities
│               ├── abdm/             # ABDM adapter
│               ├── compliance/       # Compliance layer
│               │   ├── audit/
│               │   └── consent/
│               ├── config/
│               │   └── env.ts        # Environment config
│               ├── jobs/             # Job configuration
│               ├── mobile/           # Mobile sync/upload
│               │   ├── sync/
│               │   └── upload/
│               ├── notifications/    # Push notifications
│               ├── supabase/         # Supabase clients
│               │   ├── client.ts     # Browser client
│               │   └── server.ts     # Server client
│               └── utils.ts          # Utility functions
├── docs/                             # Documentation
├── node_modules/                     # Dependencies (gitignored)
├── packages/                         # Shared packages
│   └── shared/                       # Shared types/validators
│       └── src/
│           ├── constants/            # Shared constants
│           ├── supabase/
│           │   └── client.ts
│           ├── types/
│           │   └── index.ts          # Core type definitions
│           ├── validators/
│           │   └── index.ts          # Zod schemas
│           └── index.ts              # Package exports
├── scripts/                          # Build/utility scripts
├── supabase/                         # Supabase configuration
│   └── migrations/                   # Database migrations
│       ├── 007_mobile_sync.sql
│       ├── 008_push_notifications.sql
│       ├── 009_consent_management.sql
│       └── 010_audit_logging.sql
└── temp-superpowers/                 # Temporary files
```

## File Count Summary

| Directory | Files | Description |
|-----------|-------|-------------|
| `apps/web/src/app/` | 50+ | Next.js App Router pages and layouts |
| `apps/web/src/components/ui/` | 18 | Primitive UI components |
| `apps/web/src/components/shared/` | 12 | Shared layout components |
| `apps/web/src/features/` | 10 | Feature modules |
| `apps/web/src/lib/` | 15+ | Utility modules |
| `apps/web/src/jobs/` | 2 | Background job handlers |
| `apps/mobile-patient/src/` | 8 | Patient mobile app |
| `apps/mobile-staff/src/` | 7 | Staff mobile app |
| `packages/shared/src/` | 5 | Shared package modules |
| `supabase/migrations/` | 4 | Database migrations |

## Key Configuration Files

| File | Purpose |
|------|---------|
| `package.json` | Root workspace configuration |
| `bun-workspace.yaml` | Bun workspace settings |
| `apps/web/package.json` | Web app dependencies |
| `apps/web/next.config.ts` | Next.js configuration |
| `apps/web/tsconfig.json` | TypeScript config |
| `apps/mobile-*/package.json` | Mobile app configs |
| `packages/shared/package.json` | Shared package config |
| `.env.local` | Root-level environment fallback for workspace tooling |
| `apps/web/.env.local` | Web app environment overrides (preferred for Next.js local runs) |
| `.env.example`, `apps/web/.env.example` | Safe templates for required runtime variables |
| `AGENTS.md` | Project documentation |
| `CLAUDE.md` | Claude-specific context |
| `GEMINI.md` | Gemini-specific context |

