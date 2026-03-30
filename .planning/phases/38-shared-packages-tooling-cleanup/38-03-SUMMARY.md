# Phase 38-03: @khanect/ui Consumer Normalization and Review-Only Cleanup

## Summary

Completed normalization of `@khanect/ui` imports in `apps/web-vite` and removed proven-unused package subpath exports.

## Task 1: Import Normalization

### Files Changed (13 files)

All files updated to use `import { cn } from '@khanect/ui'` instead of `@khanect/ui/lib/utils`:

**AI Components (`apps/web-vite/app/components/ai/`):**
- `AssistantSidebar.tsx`
- `ChatMessage.tsx`
- `StreamingContent.tsx`

**Shell Components (`apps/web-vite/app/components/shell/`):**
- `AdminSidebar.tsx`
- `AppBreadcrumb.tsx`
- `AppShell.tsx`
- `AppShell.test.tsx` (mock updated)
- `error-components.tsx`
- `FacilitiesSidebar.tsx`
- `FulfillmentSidebar.tsx`
- `PlatformSidebar.tsx`
- `ProviderSidebar.tsx`
- `RightSidebarDrawer.tsx`
- `skeletons.tsx`

## Task 2: Package Export Decisions

Based on repo-wide grep results:

### `./lib/utils` Export
**Decision:** `removed because repo-wide rg returned 0 matches`

- Verified zero matches for `@khanect/ui/lib/utils` in `apps/` directory
- Verified zero matches for `@khanect/ui/lib/utils` in `packages/` directory
- All consumers now use the root export contract

### `./components/*` Export
**Decision:** `removed because repo-wide rg returned 0 matches`

- Verified zero matches for `@khanect/ui/components/` in `apps/` directory
- Verified zero matches for `@khanect/ui/components/` in `packages/` directory
- No consumers were using direct component subpath imports

### Root Export Preserved
The root `"."` export remains intact and is the sole supported contract for `@khanect/ui` consumers:
- `cn` utility function
- `Card` components
- `Table` components
- `Skeleton` component

## Package.json Changes

```diff
  "exports": {
    ".": {
      "import": "./src/index.ts"
    },
-   "./lib/utils": {
-     "import": "./lib/utils.ts"
-   },
-   "./components/*": {
-     "import": "./src/components/*.tsx"
-   }
  },
```

## Verification

- [x] `pnpm --filter @khanect/web-vite run check` - Passed (2.9s, 211 files, 0 warnings)
- [x] No remaining `@khanect/ui/lib/utils` imports in `apps/web-vite/app`
- [x] Repo-wide grep for `@khanect/ui/lib/utils` returned 0 matches
- [x] Repo-wide grep for `@khanect/ui/components/` returned 0 matches
- [x] Root export preserved in `packages/ui/package.json`

## Final State

```
$ rg -n "@khanect/ui" apps packages

apps/web-vite/app/components/ai/AssistantSidebar.tsx
3:import { cn } from '@khanect/ui'

apps/web-vite/app/components/ai/ChatMessage.tsx
1:import { cn } from '@khanect/ui'

apps/web-vite/app/components/ai/StreamingContent.tsx
1:import { cn } from '@khanect/ui'

apps/web-vite/app/components/shell/AdminSidebar.tsx
2:import { cn } from '@khanect/ui'

apps/web-vite/app/components/shell/AppBreadcrumb.tsx
3:import { cn } from '@khanect/ui'

apps/web-vite/app/components/shell/AppShell.tsx
2:import { cn } from '@khanect/ui'

apps/web-vite/app/components/shell/AppShell.test.tsx
21:vi.mock('@khanect/ui', () => ({

apps/web-vite/app/components/shell/error-components.tsx
3:import { cn } from '@khanect/ui'

apps/web-vite/app/components/shell/FacilitiesSidebar.tsx
2:import { cn } from '@khanect/ui'

apps/web-vite/app/components/shell/FulfillmentSidebar.tsx
2:import { cn } from '@khanect/ui'

apps/web-vite/app/components/shell/PlatformSidebar.tsx
2:import { cn } from '@khanect/ui'

apps/web-vite/app/components/shell/ProviderSidebar.tsx
2:import { cn } from '@khanect/ui'

apps/web-vite/app/components/shell/RightSidebarDrawer.tsx
3:import { cn } from '@khanect/ui'

apps/web-vite/app/components/shell/skeletons.tsx
1:import { cn } from '@khanect/ui'
```

All `@khanect/ui` consumers now use the explicit root contract.
