# Shared Dashboard Mock Adapter Design

**Problem**

The shared dashboard UI is now modular and mock-driven, but the page component still imports fixture data directly. That couples presentation to the temporary data source and means the future API integration will require another refactor across the page and child components.

**Decision**

Introduce a typed dashboard control-tower adapter hook that returns the mock data contract plus the existing `ready`, `loading`, `empty`, and `error` states. The shared dashboard page will consume only the adapter output.

**Scope**

- Define a typed control-tower data contract
- Add a feature-side hook that returns fixture-backed data for now
- Refactor `DashboardPageClient` to consume the hook instead of the fixture module directly
- Preserve the current preview-state behavior and tests

**Non-Goals**

- No real backend integration
- No UI redesign
- No route changes
- No changes to the dashboard child component structure beyond wiring new data inputs

**Approach**

1. Create a hook such as `useDashboardControlTowerData`.
2. Keep the mock source in `dashboard-fixtures.ts`, but move fixture selection and preview-state mapping into the hook.
3. Pass the hook output into the page sections so the page no longer knows where the data comes from.
4. Add a focused hook test to lock the data contract and preview-state behavior.

**Why This Approach**

- Future backend wiring becomes a source swap instead of a UI rewrite
- Preserves the current wave 2.5 UI and test surface
- Keeps the data contract explicit and typed at the feature boundary

**Validation**

- Add a failing hook test first
- Keep existing dashboard page tests green
- Run targeted eslint, typecheck, and build
