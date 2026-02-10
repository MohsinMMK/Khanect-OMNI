# Codebase Concerns

**Analysis Date:** 2026-02-10

## Tech Debt

**All dashboard data is hardcoded mock:**
- Issue: Every dashboard (admin, provider, fulfillment, facilities) uses inline mock arrays instead of Supabase queries
- Files: `src/components/dashboard/PatientList.tsx`, `src/components/dashboard/Timeline.tsx`, `src/components/dashboard/StatsBentoCards.tsx`, `src/components/fulfillment/KanbanBoard.tsx`, `src/components/dashboard/patients/mock-data.ts`, `src/components/schedule/mockScheduleData.ts`, `src/components/statistics/mock-data.ts`
- Why: Rapid prototyping across 11 phases
- Impact: Cannot demo with real data; UI may break when connected to actual data shapes
- Fix approach: Create server actions or API routes; extract mock data to fixtures for development fallback

**Middleware uses non-standard filename:**
- Issue: Auth middleware lives at `src/proxy.ts` instead of standard Next.js `middleware.ts`
- Why: Possibly to avoid Next.js middleware conventions or naming conflict
- Impact: Confusing for new developers; may not leverage Next.js middleware features properly
- Fix approach: Rename to `src/middleware.ts` and verify Next.js auto-detection works

**No `.env.example` template:**
- Issue: Only `.env.local` exists (gitignored), no template for required environment variables
- Impact: New developers cannot determine which env vars are needed
- Fix approach: Create `.env.example` with placeholder values

## Known Bugs

**Direct array mutation in Kanban drag-and-drop:**
- Symptoms: Potential state inconsistency during rapid drag operations
- Trigger: Dragging cards quickly between Kanban columns
- Files: `src/components/fulfillment/KanbanBoard.tsx` (lines ~79, 93, 123, 135)
- Root cause: `tasks[activeIndex].status = overId as KanbanTask["status"]` mutates state array directly before spreading
- Fix: Create new array/objects via spread before mutation: `const newTasks = tasks.map(t => t.id === activeId ? {...t, status: newStatus} : t)`

**Unhandled signOut rejection:**
- Symptoms: UI may remain in inconsistent state if logout fails
- Trigger: Network failure during sign out
- File: `src/components/layout/Sidebar.tsx` (~line 80)
- Workaround: None
- Fix: Wrap in try/catch, add loading state, handle errors gracefully

## Security Considerations

**No server-side data validation:**
- Risk: All data rendering is client-side with mock data; when real Supabase queries are added, there's no validation layer
- Current mitigation: RLS policies on tenants/profiles tables
- Recommendations: Add Zod schemas for API responses; implement server actions with validation

**Window.location.origin in SSR context:**
- Risk: `window.location.origin` used in signup flow could fail during SSR
- File: `src/app/(auth)/signup/page.tsx` (~line 80)
- Current mitigation: Component is `'use client'` so window should be available
- Recommendations: Add `typeof window !== 'undefined'` guard or use env variable

**RLS policies only on core tables:**
- Risk: When new tables are added for clinical data, RLS may be forgotten
- Current mitigation: `tenants` and `profiles` tables have RLS
- Recommendations: Document RLS requirement for all new tables; create migration template

## Performance Bottlenecks

**No performance issues observed** in current state (all data is mock/hardcoded). However:

**GSAP + Framer Motion dual animation libraries:**
- Problem: Two animation libraries loaded, increasing bundle size
- Measurement: GSAP ~30KB + Framer Motion ~30KB gzipped
- Cause: GSAP used for sidebar animations, Framer Motion for page transitions
- Improvement path: Consolidate to one library where possible

## Fragile Areas

**KanbanBoard state management:**
- File: `src/components/fulfillment/KanbanBoard.tsx`
- Why fragile: Direct state mutation, complex drag-and-drop logic, multiple state update paths
- Common failures: Cards disappearing, wrong column placement
- Safe modification: Add unit tests before changes; refactor to immutable state updates
- Test coverage: None

**Timeline positioning logic:**
- File: `src/components/dashboard/Timeline.tsx`
- Why fragile: Manual pixel calculations for event card positioning (88px slot height, 6px gaps)
- Common failures: Overlapping cards, misaligned time slots
- Safe modification: Refer to `.planning/specs/RIGHT_SIDEBAR.md` for spec; test with various event counts
- Test coverage: None

**Sidebar GSAP animations:**
- File: `src/components/layout/Sidebar.tsx`
- Why fragile: GSAP animations via `useLayoutEffect` with direct DOM refs
- Common failures: Animation glitches during rapid toggle, layout shifts
- Safe modification: Refer to `.planning/specs/LEFT_SIDEBAR.md` for animation spec
- Test coverage: None

## Scaling Limits

**Supabase connection:**
- Current capacity: Single Supabase project (free/pro tier)
- Limit: Depends on Supabase plan
- Symptoms at limit: Connection timeouts, rate limiting
- Scaling path: Upgrade Supabase plan; implement connection pooling

## Dependencies at Risk

**No immediate risks.** All dependencies are modern (February 2026):
- Next.js 16.1.6, React 19.2.3, Tailwind CSS v4 (all latest)
- GSAP ^3.14.2 (stable, well-maintained)
- All Radix UI primitives actively maintained

## Missing Critical Features

**No test infrastructure:**
- Problem: Zero tests in a healthcare SaaS application
- Current workaround: Manual testing only
- Blocks: Safe refactoring, CI/CD pipeline, production confidence
- Implementation complexity: Medium (framework setup + initial test suite)

**No API routes for data:**
- Problem: No server-side data fetching; everything is client-side mock
- Current workaround: Hardcoded arrays in components
- Blocks: Real data integration, multi-tenancy verification, RLS testing
- Implementation complexity: High (requires data modeling, server actions, API routes)

**No error boundaries:**
- Problem: React error boundaries not implemented
- Current workaround: None (white screen on component errors)
- Blocks: Production readiness, error recovery
- Implementation complexity: Low (add ErrorBoundary wrapper components)

## Test Coverage Gaps

**Entire codebase untested:**
- What's not tested: Everything
- Risk: Any change could break functionality undetected
- Priority: High
- Difficulty to test: Medium (need to set up Vitest + Testing Library first)

**Critical paths needing tests first:**
1. Auth flow (login, signup, callback, session refresh) - Priority: High
2. Tenant context loading and isolation - Priority: High
3. Kanban drag-and-drop state management - Priority: High
4. Sidebar collapse/expand animations - Priority: Medium
5. Timeline event positioning - Priority: Medium

---

*Concerns audit: 2026-02-10*
*Update as issues are fixed or new ones discovered*
