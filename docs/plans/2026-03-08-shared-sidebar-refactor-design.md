# Shared Sidebar Refactor Design

**Problem**

The web app currently has four sidebar implementations: admin, provider, fulfillment, and facilities. They have drifted in layout, spacing, collapse behavior, header treatment, and account menu rendering. Recent UI changes required touching all four files and still produced inconsistent results.

**Decision**

Replace the persona-specific sidebar implementations with one shared, configurable sidebar component built on the existing admin sidebar primitives from `apps/web/src/components/ui/sidebar.tsx`. Persona differences will be expressed as data:

- navigation groups and items
- default route matching
- profile/settings route targets
- right-sidebar composition remains in each app shell

**Scope**

- Introduce a reusable shared sidebar component in `apps/web/src/components/shared/layout/`
- Update admin, provider, fulfillment, and facilities to use the same sidebar implementation
- Preserve the current logo-first collapsed header behavior and the shared section-label styling
- Preserve per-persona navigation destinations and account menu routes

**Non-Goals**

- No redesign of the navigation information architecture
- No route changes
- No new animations beyond what the shared sidebar primitives already do
- No account/auth flow changes

**Approach**

1. Extract a data-driven sidebar component from the current admin sidebar pattern.
2. Move account menu rendering into the shared component and source profile data from `TenantProvider`, which is already present for all route groups.
3. Replace `ProviderSidebar`, `FulfillmentSidebar`, and `FacilitiesSidebar` with thin wrappers or direct shared-component usage.
4. Keep each app shell responsible only for page layout and optional right-sidebar regions.

**Why This Approach**

- Removes duplicated styling and interaction logic
- Makes future sidebar tweaks a single-file change
- Uses infrastructure already proven in admin instead of maintaining separate GSAP/localStorage sidebars
- Reduces risk of further persona drift

**Risks**

- Route matching semantics may differ subtly across personas if item definitions are not migrated carefully.
- The account menu must keep hydration-safe rendering because it uses Base UI menu primitives.
- Shell layout spacing must be verified after removing persona-specific sidebar wrappers.

**Validation**

- Type-check the web app
- Lint the affected shared layout files
- Manually verify admin/provider/fulfillment/facilities sidebar parity for:
  - expanded header
  - collapsed header hover behavior
  - section labels
  - nav item spacing and active state
  - account menu rendering
