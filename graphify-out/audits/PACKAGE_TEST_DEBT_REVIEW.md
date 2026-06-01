# Package Test Debt Review

## Existing Tests

- `packages/api-client/src/schemas.test.ts`
- `packages/ui/src/lib/utils.test.ts`
- `packages/data-layer/src/contracts/__tests__/mutation-contracts.test.ts`
- `packages/data-layer/src/contracts/__tests__/clinical-workspace-contracts.test.ts`
- `packages/data-layer/src/__tests__/create-mobile-runtime.test.ts`
- `packages/data-layer/src/__tests__/hooks.test.ts`
- `packages/data-layer/src/__tests__/contracts.test.ts`

## Graph Hotspots

### API Client

- Graph: 270 nodes, 309 edges.
- Hotspot is contract/router shape, especially `MobileAppRouter` and schemas.
- Added first helper coverage: `packages/api-client/src/trpc.test.ts`.

### UI

- Graph: 491 nodes, 952 edges.
- `cn()` is top hub with 307 edges.
- Existing `cn()` tests present.
- Added first component variant coverage: `packages/ui/src/components/button.test.tsx`.

### Data Layer

- Graph: 824 nodes, 1649 edges.
- `DataLayerRuntime` is top hub with 137 edges.
- Existing tests cover runtime creation, hooks, and contract groups.
- Next best tests should target runtime failure behavior and query option key stability.

## Added Tests

1. `packages/api-client/src/trpc.test.ts`
   - default endpoint URL
   - trailing slash normalization
   - custom endpoint path

2. `packages/ui/src/components/button.test.tsx`
   - default variant classes
   - outline variant classes
   - caller className merge

## Verification

Commands run:

```bash
pnpm --filter @khanect/api-client test -- --run src/trpc.test.ts
pnpm --filter @khanect/ui test -- --run src/components/button.test.tsx
```

Results:

- `@khanect/api-client`: 2 files passed, 10 tests passed
- `@khanect/ui`: 2 files passed, 7 tests passed

## Next Tests

- `packages/data-layer`: query key stability for appointments/patients/wards hooks.
- `packages/api-client`: mobile contract router exposes expected route groups.
- `packages/ui`: Button render smoke test in jsdom once package test config standardizes React render utilities.
