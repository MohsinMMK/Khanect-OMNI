# Shared Dashboard Wave 2.5 Design

**Problem**

The shared dashboard structure is in place, but its mock data is still embedded directly inside the page component and the admin control-tower view only supports the happy path. That makes the screen harder to iterate on, harder to replace with real data later, and weak for visual validation because loading, empty, and error states do not exist yet.

**Decision**

Refactor the dashboard into a fixture-driven presentation layer with Base UI/shadcn-composed state surfaces and a small attention filter interaction that will survive future backend wiring.

**Scope**

- Move dashboard mock content into a typed fixture module
- Add reusable dashboard state UI for loading, empty, and error cases
- Add a severity filter for the `Needs attention` list
- Keep all new components composed from the existing shadcn/Base UI setup

**Non-Goals**

- No backend integration
- No route changes
- No new analytics or dashboard sections
- No changes to provider, fulfillment, or facilities pages outside the shared dashboard

**Approach**

1. Extract dashboard fixture data and related types into a dedicated module.
2. Create small dashboard feature components that compose `Card`, `Button`, `Badge`, `Skeleton`, `Separator`, and `ToggleGroup`.
3. Keep the current page behavior for normal rendering, but add explicit previewable state branches for loading, empty, and error.
4. Lock the new states and filter behavior with targeted tests.

**Why This Approach**

- Keeps the current UI structure while removing hardcoded content from the page file
- Improves visual QA before real data exists
- Reduces churn when the real data layer arrives
- Respects the project rule that new UI should stay inside the shadcn/Base UI system

**Validation**

- Update dashboard tests first
- Run targeted dashboard tests
- Run targeted eslint on changed dashboard files
- Run web typecheck
- Run web build
