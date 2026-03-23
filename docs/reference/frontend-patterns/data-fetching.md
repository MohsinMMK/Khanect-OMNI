# Data Fetching

## Verified Against

- `apps/web/src/app/api/trpc/[trpc]/route.ts`
- `apps/web/src/lib/trpc/react.tsx`
- `apps/web/src/lib/trpc/client.ts`
- `apps/web/src/lib/trpc/query-client.ts`
- `apps/web/src/lib/hooks/use-smart-query.ts`
- `apps/web/src/server/trpc/router.ts`

## Current Default Path

The live web app primarily uses `tRPC + React Query`.

| Use case | Current path |
| --- | --- |
| client component query/mutation | `trpc.<router>.<procedure>.useQuery()` / `useMutation()` |
| imperative adapter or helper | `getWebTrpcClient()` |
| server entrypoint | `src/app/api/trpc/[trpc]/route.ts` |
| query client defaults | `src/lib/trpc/query-client.ts` |

## `useSmartQuery`

`useSmartQuery` exists in `src/lib/hooks/use-smart-query.ts` and provides:

- local in-memory caching
- retry logic
- window-focus and reconnect refetching
- manual invalidation helpers

Current repo status:

- the helper exists and is documented in code
- the March 24, 2026 scan found no active route-level callsites for `useSmartQuery(...)`
- treat it as a utility that may support isolated flows, not as the main production fetch contract

## Practical Rules

- Prefer tRPC for new web work when the data belongs to the existing server contract.
- Use `getWebTrpcClient()` for imperative adapters that do not fit hook usage.
- Reach for `useSmartQuery` only when the work genuinely sits outside the tRPC path and you can justify the divergence.

## Related Docs

- [`./configuration.md`](./configuration.md)
- [`../reference-map/source-of-truth.md`](../reference-map/source-of-truth.md)
- [`../screen-specs/admin/compliance.md`](../screen-specs/admin/compliance.md)
