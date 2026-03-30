---
phase: 39
slug: web-surface-cleanup
mode: auto
date: 2026-03-30
---

# Phase 39: Web Surface Cleanup — Context

## Domain Boundary

Remove dead legacy web code and migration leftovers while **preserving the shipped TanStack Start web surface** (`apps/web-vite`).

This phase resolves the `apps/web` versus `apps/web-vite` ambiguity by:
1. Removing/migrating legacy `apps/web` (Next.js)
2. Cleaning up blocked root commands that still target the legacy path
3. Preserving all `apps/web-vite` functionality as the supported web surface

## Implementation Decisions (Auto-Selected)

### D-01: Resolve apps/web vs apps/web-vite Ambiguity

**Decision:** Remove `apps/web` (legacy Next.js) entirely.

**Rationale:**
- `apps/web-vite` is the shipped and operationally relevant web surface for v3.1 (per `.planning/PROJECT.md`)
- `apps/web` is a Next.js 16 application that has been superseded by the TanStack Start migration
- The `apps/web` package is only kept alive by root wrapper scripts that route through it
- No active development or deployment depends on `apps/web`

**Evidence:**
- `.planning/codebase/cleanup/sections/web.md` marks `apps/web` as `ambiguous` and `apps/web-vite` as `supported`
- `apps/web-vite` has dedicated root/package scripts: `dev:web-vite:vp`, `build:web-vite:vp`, `check:web-vite:vp`, `test:web-vite:vp`
- `apps/web` package.json still uses Next.js 16.2.0 with legacy webpack build

**Verification Required:**
- Confirm no imports from `@khanect/web` in other packages
- Confirm no CI/CD dependencies on `apps/web` build artifacts
- Verify `apps/web-vite` build passes before removal

### D-02: Remove Blocked Root Commands

**Decision:** Remove or retarget the following blocked commands:

| Command | Current Target | Action |
|---------|----------------|--------|
| `build:web` | `scripts/run-web-command.mjs build` | **Remove** — targets legacy `apps/web` |
| `build:web:deploy` | preflight + `scripts/run-web-command.mjs build` | **Remove** — targets legacy path |
| `preflight:web-runtime` | `scripts/preflight-web-runtime.mjs --mode=verify` | **Remove** — validates legacy env vars |
| `preflight:web-runtime:deploy` | `scripts/preflight-web-runtime.mjs --mode=deploy` | **Remove** — validates legacy deploy env |
| `verify:runtime` | Alias of preflight | **Remove** |

**Rationale:**
- These commands are blocked because they route through `scripts/run-web-command.mjs` which hardcodes `apps/web` path in `load-web-env.mjs`
- They reference Next.js-specific environment variables (`NEXT_PUBLIC_*`) that are not relevant to the TanStack Start surface
- The supported web-vite commands (`build:web-vite:vp`, etc.) provide equivalent functionality

**Verification Required:**
- Confirm no CI/CD workflows reference these commands
- Confirm no documentation references these commands

### D-03: Clean Up Legacy Scripts

**Decision:** Remove the following scripts as they support only the legacy web path:

| Script | Action | Reason |
|--------|--------|--------|
| `scripts/run-web-command.mjs` | **Remove** | Routes commands to legacy `apps/web` |
| `scripts/lib/load-web-env.mjs` | **Remove** | Hardcoded `apps/web` path resolver |
| `scripts/preflight-web-runtime.mjs` | **Remove** | Validates Next.js-specific env vars |
| `scripts/verify-migration.sh` | **Remove** | Historical comparison script (Phase 33) |
| `scripts/verify-migration.ps1` | **Remove** | Historical comparison script (Phase 33) |
| `scripts/build-hostinger.mjs` | **Review/Remove** | Builds `apps/web` for Hostinger deploy |
| `scripts/hostinger-entry.js` | **Review/Remove** | Entry point for Hostinger `apps/web` |

**Rationale:**
- These scripts form a closed ecosystem that only supports the legacy Next.js web surface
- `verify-migration` scripts served their purpose during Phase 33 (migration verification)
- Hostinger scripts need review to confirm if deployment has switched to `web-vite`

**Verification Required:**
- Confirm Hostinger deployment now uses `apps/web-vite` build output
- Check if `build-hostinger.mjs` and `hostinger-entry.js` have any remaining consumers

### D-04: Preserve web-vite Functionality

**Decision:** All `apps/web-vite` functionality and commands must be preserved.

**Preserved Commands:**
- `dev:web-vite:vp` — Development server for TanStack Start
- `build:web-vite:vp` — Production build with typecheck
- `check:web-vite:vp` — TypeScript check
- `test:web-vite:vp` — Test runner

**Preserved Functionality:**
- All routes in `apps/web-vite/app/routes`
- All components in `apps/web-vite/app/components`
- All lib modules in `apps/web-vite/app/lib`
- All API client integrations
- All shared package imports (`@khanect/ui`, `@khanect/data-layer`, `@khanect/shared`)

**Verification Required:**
- Full build passes: `pnpm --filter @khanect/web-vite run build`
- All tests pass: `pnpm --filter @khanect/web-vite run test`
- Typecheck passes: `pnpm --filter @khanect/web-vite run check`

## Canonical References

- `.planning/codebase/cleanup/MASTER-AUDIT.md` — Master cleanup audit with web section highlights
- `.planning/codebase/cleanup/sections/web.md` — Web surface inventory with ambiguity status
- `.planning/phases/38-shared-packages-tooling-cleanup/38-SUMMARY.md` — Phase 38 handoff with blocked web commands
- `.planning/PROJECT.md` — v3.1 milestone context (TanStack Start is shipped web surface)
- `.planning/REQUIREMENTS.md` — WEB-01 requirement for web surface cleanup

## Code Context

### Legacy Web (apps/web) — To Be Removed

```
apps/web/
├── .next/                  # Build output (gitignored)
├── e2e/                    # Playwright tests (may need migration review)
├── src/                    # Next.js source
│   ├── server/trpc/        # tRPC routers
│   ├── lib/                # Service modules
│   ├── features/           # Domain features
│   └── ...
├── public/                 # Static assets
├── package.json            # Next.js 16 dependencies
├── next.config.ts          # Next.js config
└── ...
```

**Key Dependencies in apps/web:**
- `next` 16.2.0
- `@trpc/*` 11.12.0 (tRPC stack)
- `react-hook-form` 7.71.2
- `@sentry/nextjs` 10.43.0

**Consumers of @khanect/api-client/schemas from apps/web:**
- `apps/web/src/server/trpc/routers/compliance.ts`
- `apps/web/src/lib/compliance/service.ts`
- `apps/web/src/features/provider/components/ProviderComplianceCopilotSidebar.tsx`

*Note: These consumers will be removed with apps/web, so `@khanect/api-client/schemas` may become removable in a later phase.*

### Shipped Web (apps/web-vite) — To Be Preserved

```
apps/web-vite/
├── app/                    # TanStack Start app directory
│   ├── routes/             # File-based routes
│   ├── components/         # React components
│   ├── lib/                # Utilities and services
│   └── api/                # API routes
├── server/                 # Server-side code
├── src/                    # Shared source (test utils, mocks)
├── package.json            # Vite+TanStack dependencies
├── vite.config.ts          # Vite configuration
└── ...
```

**Key Dependencies in apps/web-vite:**
- `@tanstack/react-start` (TanStack Start)
- `@khanect/ui` (shared UI)
- `@khanect/data-layer` (shared data access)
- `@khanect/shared` (shared types/navigation)

### Wrapper Scripts — To Be Removed

```javascript
// scripts/run-web-command.mjs — Routes commands to apps/web
// scripts/lib/load-web-env.mjs — Resolves apps/web path
// scripts/preflight-web-runtime.mjs — Validates Next.js env vars
```

## Deferred Ideas

None for this phase. The scope is strictly cleanup of dead web code with clear boundaries.

## Requirements Mapping

| Requirement | Phase | Decision Coverage |
|-------------|-------|-------------------|
| WEB-01 | 39 | D-01, D-02, D-03, D-04 |

## Verification Checklist

Before claiming Phase 39 complete:

- [ ] `apps/web` directory removed
- [ ] Blocked root commands removed from `package.json`
- [ ] Legacy scripts removed: `run-web-command.mjs`, `load-web-env.mjs`, `preflight-web-runtime.mjs`
- [ ] Migration verification scripts removed: `verify-migration.sh`, `verify-migration.ps1`
- [ ] Hostinger scripts reviewed and removed if no longer needed
- [ ] `apps/web-vite` builds successfully: `pnpm --filter @khanect/web-vite run build`
- [ ] `apps/web-vite` tests pass: `pnpm --filter @khanect/web-vite run test`
- [ ] `apps/web-vite` typecheck passes: `pnpm --filter @khanect/web-vite run check`
- [ ] No remaining references to `apps/web` in root scripts
- [ ] CI/CD workflows updated if they referenced removed commands
