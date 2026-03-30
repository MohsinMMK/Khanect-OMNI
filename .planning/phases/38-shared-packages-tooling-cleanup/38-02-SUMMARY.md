# Phase 38-02 Summary: Protected Shared Package Surface Cleanup

## Removed shared exports

### @khanect/shared (packages/shared/src/index.ts)
Removed the following root-level exports that had no grep-confirmed consumers:

1. `export * from './validators/index.js';` - No root-level imports found in apps/packages
2. `export * from './supabase/client.js';` - No root-level imports found (consumers use subpath `@khanect/shared/supabase`)
3. `export * from './constants/index.js';` - No root-level imports found in apps/packages

**Preserved root exports:**
- `export * from './types/index.js';` - Active consumers: Database types in mobile apps, Appointment/AppointmentStatus/Patient types in apps/web
- `export * from './navigation/index.js';` - Active consumers: mobile-staff and mobile-patient apps
- `export * from './mobile-ui/index.js';` - Active consumers: mobile-staff and mobile-patient apps (EmptyState, SurfaceCard, ScreenHeader, ErrorState, mobileColorTokens, mobilePersonas)

### @khanect/data-layer (packages/data-layer/src/index.ts)
Removed the following exports:

1. `export * from './contracts/documents.js'`
2. `export * from './contracts/statistics.js'`
3. `export * from './documents/query-options.js'`
4. `export * from './documents/hooks.js'`
5. `export * from './statistics/query-options.js'`
6. `export * from './statistics/hooks.js'`

documents/statistics -> removed because apps/web-vite had no @khanect/data-layer consumer imports

**Note:** apps/web-vite uses documents and statistics functionality via local server-fns (`app/lib/server-fns/documents.ts`, `app/lib/server-fns/statistics.ts`) directly, not through the @khanect/data-layer package exports.

## Preserved shared blockers

### @khanect/shared subpath exports (package.json)
The following subpath exports remain in package.json for consumers that use them directly:
- `"./types"` - Direct subpath imports may exist
- `"./validators"` - Available for direct subpath import if needed
- `"./supabase"` - Active consumers in mobile apps use `@khanect/shared/supabase` subpath
- `"./navigation"` - Active consumers use this subpath

### @khanect/api-client compatibility
Phase 38 preserved @khanect/api-client compatibility because legacy apps/web still imports @khanect/api-client/schemas.

**Evidence:**
- `apps/web/src/server/trpc/routers/compliance.ts` imports from `@khanect/api-client/schemas`
- `apps/web/src/lib/compliance/service.ts` imports types from `@khanect/api-client/schemas`
- `apps/web/src/features/provider/components/ProviderComplianceCopilotSidebar.tsx` imports from `@khanect/api-client/schemas`

## Verification run

All verification commands passed:

```bash
✅ pnpm --filter @khanect/shared run typecheck
✅ pnpm --filter @khanect/data-layer run typecheck
✅ pnpm --filter @khanect/api-client run typecheck
✅ pnpm --filter @khanect/web-vite run check
✅ pnpm --filter @khanect/mobile-patient run typecheck
✅ pnpm --filter @khanect/mobile-staff run typecheck
```

## Files modified

- `packages/shared/src/index.ts` - Trimmed stale root exports
- `packages/data-layer/src/index.ts` - Removed documents/statistics exports
- `.planning/phases/38-shared-packages-tooling-cleanup/38-02-SUMMARY.md` - This file

## Commit message

```
cleanup(shared): trim proven-stale exports from shared packages

- Remove grep-confirmed stale exports from @khanect/shared:
  - validators (no root-level consumers)
  - constants (no root-level consumers)
  - supabase/client (consumers use subpath)
- Remove documents/statistics exports from @khanect/data-layer
  (apps/web-vite uses local server-fns, not package exports)
- Document @khanect/api-client/schemas compatibility blocker
  for legacy apps/web

Part of Phase 38-02
```
