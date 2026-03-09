# Shared Dashboard Wave 2 Design

**Problem**

The shared `/dashboard` route now has the correct role split after wave 1, but it still reads like a temporary landing page. The KPI strip is generic, the shortcuts are low-context, and there is no clear admin decision surface for approvals, finance risk, staffing exceptions, or compliance follow-up.

**Decision**

Turn the shared dashboard into an admin control tower for admin and staff users while preserving provider-safe fallback shortcuts for provider users who still land on `/dashboard`.

**Scope**

- Replace the current generic summary cards with admin-facing KPIs
- Replace the generic quick links grid with action-oriented destination cards
- Add a `Needs attention` list for decision-ready follow-up items
- Add compact lower summary cards for finance, workforce, and audit activity
- Keep provider users on a lighter provider-specific shortcut view instead of admin content

**Non-Goals**

- No new routes in wave 2
- No changes to provider, fulfillment, or facilities home pages
- No real backend data wiring in this wave
- No landing-route changes by role

**Approach**

1. Keep the existing page shell and tenant-aware header.
2. Split the dashboard presentation by persona:
   - admin/staff: control-tower layout
   - provider: compact provider shortcut layout
3. Introduce small, typed mock datasets inside the dashboard component file or a nearby dashboard module so the UI structure is explicit and easy to replace with real data later.
4. Add tests that lock the new admin copy, KPI labels, attention queue, and provider fallback behavior.

**Why This Approach**

- Improves the shared dashboard immediately without reopening persona routing work
- Makes admin/staff intent obvious: review, decide, and hand off
- Preserves the safer provider fallback added in wave 1
- Keeps the implementation local to the dashboard feature, which limits regression risk

**Risks**

- Mock admin metrics can feel too static if the copy is vague
- The dashboard can become noisy if the alert list and action cards compete for hierarchy
- Provider fallback behavior must remain explicit so providers do not see admin-only actions

**Validation**

- Update dashboard component tests first
- Run targeted dashboard tests
- Run web typecheck
- Run web build
