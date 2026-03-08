# Dashboard and Statistics Page-Load Optimization Design

**Problem**

The dashboard and statistics routes currently render from top-level client pages:

- `apps/web/src/app/(dashboard)/dashboard/page.tsx`
- `apps/web/src/app/(dashboard)/statistics/page.tsx`

That structure makes the initial request pay for large client trees before the user interacts with anything. The statistics route is the bigger offender because it owns tab state in the page component and pulls chart-heavy client components into the route entry path. The dashboard route is smaller, but it still promotes the whole page to the client even though only patient selection and tenant-derived greeting state require hydration.

**Decision**

Adopt a server-first route structure for both pages and isolate interactivity into small client islands.

- Convert the dashboard route entry into a server component that renders a dedicated client island for patient selection and tenant-context-dependent UI.
- Convert the statistics route entry into a server component driven by URL search params (`tab`, `range`, `department`).
- Keep header controls and tab controls interactive, but move them into a narrow client controller that updates the URL rather than owning the whole page tree.
- Render only the active statistics tab from the route entry and lazy-load chart-heavy client modules with lightweight fallbacks.

**Scope**

- Refactor the dashboard route into a server shell plus a `DashboardPageClient` island.
- Refactor the statistics route into a server shell plus URL-driven client controls.
- Introduce a small, typed statistics route-state parser for search params.
- Lazy-load statistics tab content and chart-heavy subcomponents where it reduces initial payload.
- Add focused verification for route-state parsing and the active-tab render path.

**Non-Goals**

- No product redesign of dashboard or statistics screens.
- No change to business logic or data sources.
- No conversion of unrelated route groups to server-first rendering in this batch.
- No premature memoization sweep across the entire app.

**Approach**

1. Add a typed parser for statistics route params with safe defaults:
   - `tab=overview`
   - `range=30d`
   - `department=all`
2. Make the statistics page a server component that reads search params and renders only the active tab.
3. Create a small client controls component that wraps `StatisticsHeader` and `StatisticsTabs`, then updates the URL with `next/navigation`.
4. Split chart-heavy statistics content behind `next/dynamic` boundaries with card-shaped loading placeholders.
5. Make the dashboard page a server component and move local selection state plus tenant-context reads into a dedicated client component.

**Why This Approach**

- It attacks the highest-leverage problem: too much client code in route entry points.
- It keeps the user-visible behavior stable while reducing unnecessary hydration work.
- It makes statistics URLs shareable and explicit without introducing a new state-management layer.
- It avoids a noisy refactor of every component in the tree.

**Risks**

- The statistics controls could regress if URL updates do not preserve defaults correctly.
- Over-splitting chart modules could create too many loading states if done without restraint.
- The dashboard client island still depends on `TenantProvider`, so the new boundary must remain within the existing dashboard layout tree.

**Validation**

- `pnpm --dir apps/web run typecheck`
- Focused Vitest coverage for the new statistics route-state utility
- Focused Vitest coverage for the statistics page active-tab path if the implementation extracts a pure render helper
- `pnpm --dir apps/web run build`
- Manual verification that:
  - statistics controls update the URL and preserve the visible selection
  - reloading a statistics URL preserves the selected tab and filters
  - dashboard patient selection and tenant-derived greeting still behave correctly
