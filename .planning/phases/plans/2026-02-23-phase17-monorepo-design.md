# Phase 17: Mobile Monorepo + Shared Platform - Design Document
Last Updated: 2026-02-26


> **Status:** Design Complete → Ready for Implementation

## Goal

Transform the current single Next.js app into a unified monorepo supporting:
- Web app (existing Next.js)
- Patient Mobile app (React Native + Expo)
- Staff Mobile app (React Native + Expo)
- Shared packages for types, validators, and Supabase contracts

## Current State

- Single Next.js app at root level
- Dependencies in root package.json
- Source code in `src/` directory
- Supabase migrations in `supabase/`

## Target Architecture

```
khanect-omni-health/
├── apps/
│   ├── web/              # Existing Next.js app (moved from root)
│   ├── mobile-patient/   # New Expo app
│   └── mobile-staff/     # New Expo app
├── packages/
│   └── shared/           # Shared types, validators, Supabase clients
├── supabase/             # Keep at root
└── docs/                 # Keep at root
```

## Key Design Decisions

### 1. Workspace Manager: Bun Workspaces
- Already using Bun (bun.lock exists)
- Simple workspace configuration
- Fast installs and runs

### 2. Shared Package Structure
```
packages/shared/
├── src/
│   ├── types/           # TypeScript interfaces/types
│   ├── validators/      # Zod schemas
│   ├── supabase/        # Supabase client contracts
│   └── constants/       # Shared constants
├── package.json
└── tsconfig.json
```

### 3. Mobile Stack
- Expo SDK 52
- React Native 0.76
- NativeWind v4 (Tailwind for RN)
- Same TypeScript version as web

### 4. Token Parity
- Shared Tailwind config between web and mobile
- CSS variables → NativeWind theme
- Design system consistency

## Exit Criteria

1. ✅ Web and both mobile apps run from one workspace
2. ✅ Shared package consumed by all apps without type drift
3. ✅ Tailwind/NativeWind token parity established
4. ✅ Supabase client contracts in shared package

## Trade-offs Considered

| Approach | Pros | Cons | Decision |
|----------|------|------|----------|
| **Turborepo** | Caching, pipelines | Extra complexity | ❌ Not needed yet |
| **Nx** | Powerful graph | Heavy for 3 apps | ❌ Overkill |
| **Bun Workspaces** | Native, simple, fast | Less tooling | ✅ Current needs |

## Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| Moving files breaks git history | Use `git mv` where possible |
| Dependency conflicts | Pin versions in shared package |
| Mobile build complexity | Start with Expo prebuild |

---

**Next Step:** Create detailed implementation plan via `writing-plans` skill

