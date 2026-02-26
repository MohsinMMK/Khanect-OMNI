# Khanect Omni Health - Codebase Fixes Summary
Last Updated: 2026-02-26


**Date**: February 23, 2026

---

## 0. Web Runtime Env Resolution Hardening (Feb 25, 2026)

### Root Cause

`NEXT_PUBLIC_SUPABASE_*` variables were present in root `.env.local`, but runtime paths that executed from `apps/web` were not consistently loading them before middleware/client initialization.

### Changes Made

- Added hybrid env loader with deterministic precedence:
  1. existing shell/CI `process.env`
  2. `apps/web/.env.local`, then `apps/web/.env`
  3. root `.env.local`, then root `.env`
- Updated preflight to load env files before verification checks.
- Switched proxy Supabase initialization to use validated `env` module (`@/lib/config/env`) instead of direct `process.env!`.
- Added root/app `.env.example` templates and allowed them in `.gitignore`.
- Added startup command wrappers so root and app-local runs share the same env behavior.
- Added regression tests for env precedence and Windows child-process env sanitization.

### Files Modified

- `scripts/lib/load-web-env.mjs`
- `scripts/run-web-command.mjs`
- `scripts/preflight-web-runtime.mjs`
- `apps/web/src/proxy.ts`
- `package.json`
- `apps/web/package.json`
- `.env.example`
- `apps/web/.env.example`
- `.gitignore`
- `packages/shared/src/load-web-env.test.ts`
- `packages/shared/src/run-web-command-env.test.ts`
- `AGENTS.md`
- `.planning/codebase/INTEGRATIONS.md`
- `.planning/codebase/STRUCTURE.md`

### Verification

- [x] `bun run preflight:web-runtime`
- [x] `bun run preflight:web-runtime:deploy`
- [x] `cd apps/web && bun run preflight:runtime`
- [x] `bun run --filter @khanect/web typecheck`
- [x] `bun run test:run -- packages/shared/src/load-web-env.test.ts packages/shared/src/run-web-command-env.test.ts`

---

## 1. Version Updates (Context7 + Latest)

### Updated Versions

| Package | Old | New | Source |
|---------|-----|-----|--------|
| **React Native** | 0.81.0 | **0.82.0** | Context7 |
| **TypeScript** | 5.8.2 | **5.9.2** | Context7 |

### Already at Latest

| Package | Version | Notes |
|---------|---------|-------|
| **Next.js** | 16.2.0 | Latest stable |
| **Expo SDK** | ~54.0.0 | Latest stable |
| **Supabase JS** | ^2.97.0 | Latest stable |
| **Zod** | ^4.3.6 | Latest stable |
| **Framer Motion** | ^12.20.4 | Latest stable |
| **Tailwind CSS** | ^4.0.14 | Latest stable |

---

## 2. UI Library Migration: Radix UI → Base UI

### Changes Made

| Aspect | Before | After |
|--------|--------|-------|
| **Library** | `@radix-ui/react-*` | `@base-ui-components/react` |
| **Package Count** | 8 separate packages | 1 comprehensive package |
| **React Version** | React 18 optimized | React 19 native |

### Files Modified

- `apps/web/package.json` - Updated dependencies
- `apps/web/src/components/ui/avatar.tsx` - Migrated to Base UI
- `apps/web/src/components/ui/badge.tsx` - Migrated to Base UI
- `apps/web/src/components/ui/button.tsx` - Migrated to Base UI
- `apps/web/src/components/ui/command.tsx` - Migrated to Base UI
- `apps/web/src/components/ui/dialog.tsx` - Migrated to Base UI
- `apps/web/src/components/ui/label.tsx` - Migrated to Base UI
- `apps/web/src/components/ui/select.tsx` - Migrated to Base UI
- `apps/web/src/components/ui/separator.tsx` - Migrated to Base UI
- `apps/web/src/components/ui/tabs.tsx` - Migrated to Base UI
- `docs/guides/RADIX_TO_BASE_UI_MIGRATION.md` - Created migration guide
- `.planning/codebase/STACK.md` - Updated stack documentation
- `AGENTS.md` - Updated version matrix

### Migration Status

- [x] Dependencies updated
- [x] Migration guide created
- [x] Documentation updated
- [x] All component files migrated

### Component Mapping

| Radix UI | Base UI | File |
|----------|---------|------|
| `@radix-ui/react-avatar` | `Avatar` | `avatar.tsx` |
| `@radix-ui/react-dialog` | `Dialog` (Overlay→Backdrop, Content→Popup) | `dialog.tsx` |
| `@radix-ui/react-label` | `Label` | `label.tsx` |
| `@radix-ui/react-select` | `Select` (Content+Viewport→Positioner+Popup) | `select.tsx` |
| `@radix-ui/react-separator` | `Separator` | `separator.tsx` |
| `@radix-ui/react-slot` | `Slot` | `button.tsx`, `badge.tsx` |
| `@radix-ui/react-tabs` | `Tabs` (Trigger→Tab, Content→Panel) | `tabs.tsx` |

### Component Mapping

| Radix UI | Base UI |
|----------|---------|
| `@radix-ui/react-avatar` | `Avatar` |
| `@radix-ui/react-dialog` | `Dialog` (Overlay→Backdrop, Content→Popup) |
| `@radix-ui/react-label` | `Label` |
| `@radix-ui/react-select` | `Select` (Content+Viewport→Positioner+Popup) |
| `@radix-ui/react-separator` | `Separator` |
| `@radix-ui/react-slot` | `Slot` |
| `@radix-ui/react-tabs` | `Tabs` (Trigger→Tab, Content→TabPanel) |

---

## 3. Context7 Integration

### Setup Complete

- [x] `.context7/config.json` - Configuration with correct API endpoint
- [x] `.env.local` - API key added
- [x] `.context7/README.md` - Integration documentation

### API Endpoint
```
https://context7.com/api/v2
```

### Usage

```powershell
$headers = @{ "Authorization" = "Bearer $env:CONTEXT7_API_KEY" }
Invoke-RestMethod -Uri "https://context7.com/api/v2/libs/search?libraryName=next.js&query=topic" -Headers $headers
```

---

## Next Steps

1. **Install new dependencies:**
   ```bash
   bun install
   ```

2. **Migrate UI components** (see `docs/guides/RADIX_TO_BASE_UI_MIGRATION.md`):
   ```bash
   # Remove Radix
   bun remove @radix-ui/react-avatar @radix-ui/react-dialog @radix-ui/react-label @radix-ui/react-select @radix-ui/react-separator @radix-ui/react-slot @radix-ui/react-tabs radix-ui
   
   # Install Base UI
   bun add @base-ui-components/react
   ```

3. **Test the build:**
   ```bash
   bun run build:web
   ```

---

## Commands Reference

```bash
# Check for outdated packages
bun outdated

# Update all packages
bun update

# Clean install
rm -rf node_modules bun.lock
bun install

# Query Context7
$headers = @{ "Authorization" = "Bearer ctx7sk-9c09b9b7-cab0-49be-854b-db1b0103d4c9" }
Invoke-RestMethod -Uri "https://context7.com/api/v2/libs/search?libraryName=react&query=hooks" -Headers $headers
```

