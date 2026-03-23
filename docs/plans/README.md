# Plans Index

This folder contains implementation plans and scoped follow-up work that should be discoverable from the main `docs/` tree.

## Current Plans

- [`2026-03-23-frontend-auth-tenant-context-consolidation.md`](./2026-03-23-frontend-auth-tenant-context-consolidation.md)
  - Consolidates duplicated tenant/profile resolution across `proxy.ts`, tRPC context, tenant access helpers, and `TenantProvider`.
  - Targets the live web auth request boundary and server-hydrated tenant bootstrap for persona layouts.

## Use This When

- You need the next execution-ready plan for a frontend refactor.
- You want to understand what follow-up work has already been scoped but not yet implemented.
- You need a handoff document before running a larger implementation phase.
