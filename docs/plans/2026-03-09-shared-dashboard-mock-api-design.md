# Shared Dashboard Mock API Design

## Goal

Move the admin control-tower mock data behind a server boundary so the dashboard UI stops importing fixture arrays directly and can swap to live data later without another component refactor.

## Recommended approach

Use a feature-specific tRPC query backed by a dashboard service module.

This repo already uses tRPC as its primary typed client/server boundary for feature data. Adding a small `dashboard.controlTower` query keeps the dashboard aligned with existing schedule and mobile feature patterns, preserves role-aware server context, and avoids inventing a one-off REST route for a single feature.

## Shape

- Create a dashboard contract module with Zod-backed schemas and shared types for:
  - metrics
  - attention items
  - action cards
  - summary cards
  - provider/shared shortcuts
  - preview state
- Create a server-facing dashboard service that returns the current mock control-tower payload.
- Add a `dashboard` tRPC router with a `controlTower` query.
- Register the router in the root app router.
- Refactor the dashboard hook to read from tRPC instead of importing fixture arrays directly.

## Data flow

1. `DashboardPageClient` calls `useDashboardControlTowerData()`.
2. The hook uses the web tRPC client to call `dashboard.controlTower.query()`.
3. The server router calls the dashboard service.
4. The service builds the typed response from the existing fixture source.
5. The hook maps server lifecycle to the existing UI states.

## Preview-state behavior

The current `loading | empty | error` preview modes stay available for UI development and tests.

- `ready`: fetch from tRPC and show returned mock payload
- `loading`: force loading presentation without network dependency
- `empty`: keep normal metadata but return empty metrics and attention items
- `error`: force error presentation without network dependency

## Testing

- Add unit tests for the new dashboard service contract.
- Update the dashboard hook test to mock the tRPC client and verify async loading -> ready behavior.
- Keep the page tests stable by mocking the hook, not the network layer.

## Constraints

- Do not add a new ad hoc REST route unless the repo has no compatible typed boundary.
- Do not move business/data assembly into the UI component.
- Preserve the existing admin/provider/shared persona branching in the page component.
