# Phase 35: Mobile Navigation v2 - Context

**Gathered:** 2026-03-29
**Status:** Ready for planning

<domain>
## Phase Boundary

Unify mobile navigation patterns across patient and staff Expo apps. Establish shared navigation utilities in `@khanect/shared`, restructure tab layouts, implement unified deep linking, and standardize screen transitions.

**In Scope:**
- Shared navigation utilities (type-safe route constants, navigation helpers, common layout components, route analytics) in `@khanect/shared`
- Unified configurable tab bar component with badge support
- Patient app tab restructure: Home, Appointments, Records, Care, Profile
- Staff app tab restructure: Rounds, Tasks, Schedule, Alerts, Profile (Scan becomes FAB + header icon)
- Unified `khanect://` deep link scheme with shared resolver
- Push notification deep link handler
- Valibot route param validation
- Platform-native screen transitions with modal/stack classification
- Icon migration from Lucide to Phosphor (matching web)
- Full navigation event analytics (screen views, timing, gestures, errors)

**Out of Scope:**
- New screens or features (just navigation infrastructure)
- Auth guard unification (stays app-specific — patient has signup flow, staff doesn't)
- Offline navigation or caching strategies (covered by Phase 32)
- Web navigation changes

</domain>

<decisions>
## Implementation Decisions

### Shared Navigation Package
- **D-01:** Navigation utilities live in `@khanect/shared` (not a new package). Auth guards, route types, link helpers, layout components alongside existing validators and constants.
- **D-02:** Auth guard logic stays app-specific. Patient and staff auth flows differ (patient has signup, staff doesn't). No shared `createAuthGuard()`.
- **D-03:** Shared utilities include: type-safe route constants, `useTypedRouter()` / `useRequireAuth()` / `useDeepLink()` hooks, common layout components (screen wrappers, safe area, headers, loading/error states), and route analytics instrumentation.

### Tab Structure
- **D-04:** Patient app tabs: Home, Appointments, Records, Care, Profile. The Care tab groups Messages, Voice calls, AI assistant, and Emergency.
- **D-05:** Staff app tabs: Rounds, Tasks, Schedule, Alerts, Profile. Scan is removed from tabs and becomes a FAB on key screens (Rounds, Tasks) + header bar icon everywhere else — context-aware placement.
- **D-06:** Unified configurable `TabBar` component in `@khanect/shared`. Apps pass tab config (icons, labels, routes). Consistent styling, badge support, haptic feedback.
- **D-07:** Real-time badge counts on relevant tabs (Care messages count, Tasks pending count, Alerts active count). Updated via TanStack Query refetch or real-time subscription.
- **D-08:** Icon library migrates from Lucide to `phosphor-react-native` on mobile, matching web's Phosphor icon set for cross-platform consistency.

### Deep Linking & Parameters
- **D-09:** Unified URL scheme: `khanect://` with path-based routing. Pattern: `khanect://patient/{route}/{params}` and `khanect://staff/{route}/{params}`. Shared `parseDeepLink(url)` resolver in `@khanect/shared`.
- **D-10:** Push notification payloads include `data.link` with a `khanect://` deep link. Shared `onNotificationTap(payload)` handler parses and navigates.
- **D-11:** Route params validated with Valibot schemas from `@khanect/shared`, matching web-vite's `parseParams` pattern. Type-safe across deep links, push nav, and in-app navigation.

### Screen Transitions
- **D-12:** Platform-native transitions as default. iOS: slide from right (push), slide from bottom (modal). Android: material shared axis (push), slide from bottom (modal).
- **D-13:** Modal presentation for temporary actions: booking flow, voice call, scan result, quick forms (vitals entry), emergency. Stack push for detail views: patient chart, appointment detail, record detail, settings, profile editing.
- **D-14:** Swipe-back gesture enabled globally with exceptions: disabled on active voice calls, booking confirmation, and form submission in progress (dangerous to dismiss accidentally).

### Route Analytics
- **D-15:** Full navigation event tracking: screen views, navigation duration/timing, gesture events (swipe back, tab switches), and navigation errors. Feeds into existing observability layer.

### Claude's Discretion
- Implementation details for the shared TabBar component (animation, haptic API)
- Specific Expo Router configuration for modal groups
- Route analytics event schema and batching strategy
- FAB component implementation (positioning, animation, z-index)

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Mobile App Structure
- `apps/mobile-patient/src/app/_layout.tsx` -- Root layout with auth guards and providers
- `apps/mobile-patient/src/app/(tabs)/_layout.tsx` -- Current patient tab navigator
- `apps/mobile-staff/src/app/_layout.tsx` -- Root layout with auth guards and sync workers
- `apps/mobile-staff/src/app/(tabs)/_layout.tsx` -- Current staff tab navigator

### Shared Packages
- `packages/shared/` -- Target package for navigation utilities
- `packages/data-layer/` -- Existing shared data layer (query hooks, runtime interface)

### Prior Phase Context
- `.planning/phases/32-mobile-data-alignment/32-CONTEXT.md` -- Mobile data alignment decisions (offline architecture, runtime wiring)

### Design System
- `docs/reference/` -- UI/design system docs (colors, spacing, typography, components, motion)

### Existing Navigation Patterns
- `apps/mobile-staff/src/lib/auth.ts` -- `resolveStaffAuthRedirect()` utility (reference pattern)
- `apps/mobile-patient/src/lib/auth-store.ts` -- Patient auth store (Zustand)
- `apps/mobile-staff/src/lib/auth-store.ts` -- Staff auth store (Zustand)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- **Expo Router 55**: Both apps already use file-based routing -- restructuring tabs means reorganizing files, not changing the routing library
- **Zustand auth stores**: Both apps have auth state management that navigation guards consume
- **TanStack Query**: Already integrated in both apps via `@khanect/data-layer` -- badge counts can use existing query infrastructure
- **`@khanect/shared`**: Validators, constants, types, Supabase helpers already here -- natural home for navigation utilities

### Established Patterns
- **File-based routing**: Routes defined by file structure in `src/app/`
- **Tab groups**: `(tabs)` folder convention with `_layout.tsx` for tab configuration
- **Dynamic routes**: `[id].tsx` pattern for parameterized screens (staff patient detail)
- **Auth redirect**: Pattern of checking auth state in root layout and calling `router.replace()`

### Integration Points
- Root `_layout.tsx` in each app -- where shared providers and guards integrate
- `(tabs)/_layout.tsx` -- where shared TabBar component replaces current tab configuration
- `app.json` / `app.config.ts` -- where URL scheme configuration lives
- Push notification handlers -- where deep link navigation triggers

</code_context>

<specifics>
## Specific Ideas

- Care tab in patient app groups Messages + Voice calls + AI assistant + Emergency for a unified "care interaction" surface
- Scan FAB should be context-aware: prominent FAB on Rounds and Tasks screens (where scanning is most common), header icon on other screens
- Badge counts should be real-time, not poll-based where possible
- Deep link resolver should return `{ app, route, params }` so it can be used for analytics as well as navigation

</specifics>

<deferred>
## Deferred Ideas

None -- discussion stayed within phase scope

</deferred>

---

*Phase: 35-mobile-navigation-v2*
*Context gathered: 2026-03-29*
