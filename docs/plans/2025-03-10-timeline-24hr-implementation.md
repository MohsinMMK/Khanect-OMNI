# Timeline 24-Hour Redesign - Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Redesign the admin dashboard timeline to support 24-hour view (48 slots) with date-based mock event generation and current time indicator.

**Architecture:** Create a `useTimelineEvents` hook that generates deterministic mock events from date hash. Update `Timeline` component for 48-slot layout with current time indicator and auto-scroll. Add feature flag `timeline.useRealData` for future API integration.

**Tech Stack:** React 19, TypeScript, Tailwind CSS, shadcn/ui, Vitest

---

## Prerequisites

Review the design document: `docs/plans/2025-03-10-timeline-24hr-redesign-design.md`

Key parameters (approved):
- Slot height: 64px
- Time format: 24h (00:00-24:00)
- 8 event templates
- New feature flag: `timeline.useRealData`

---

## Task 1: Create Feature Flag

**Files:**
- Modify: `apps/web/src/config/index.ts`

**Step 1:** Add timeline feature flag to APP_CONFIG features object:
```typescript
timeline: {
  useRealData: process.env.NEXT_PUBLIC_FEATURE_TIMELINE_REAL_DATA === 'true',
}
```

**Step 2:** Update the AppConfig type to include timeline feature.

**Step 3:** Run `pnpm --filter @khanect/web run typecheck` - Expected: PASS

**Step 4:** Commit with message: `feat(config): add timeline.useRealData feature flag`

---

## Task 2: Create Event Generator Utility

**Files:**
- Create: `apps/web/src/features/dashboard/lib/timeline-events.ts`
- Create: `apps/web/src/features/dashboard/lib/timeline-events.test.ts`

**Implementation:** Create deterministic event generator using date-based hash seeding. Export types: IconType, TimelineEvent. Generate 3-12 events per day with weighted hourly distribution (peak during day, quiet at night). No overlapping events.

**Tests:** Test getDateHash consistency, generateMockEvents returns events, same date = same events, different dates = different events.

**Commit:** `feat(timeline): add deterministic event generator utility`

---

## Task 3: Create useTimelineEvents Hook

**Files:**
- Create: `apps/web/src/features/dashboard/hooks/useTimelineEvents.ts`
- Create: `apps/web/src/features/dashboard/hooks/useTimelineEvents.test.ts`

**Implementation:** Hook returns `{ events, isLoading }`. Uses useTimelineEvents hook with 300ms simulated delay. Re-generates when selectedDate changes. Checks feature flag (placeholder for real API).

**Tests:** Test loading state, events returned after loading, different events for different dates.

**Commit:** `feat(timeline): add useTimelineEvents hook`

---

## Task 4: Update Timeline Component for 24-Hour View

**Files:**
- Modify: `apps/web/src/features/dashboard/components/Timeline.tsx`

**Implementation:**
- 48 time slots (24 hours x 30 minutes)
- Slot height: 64px, Total height: 3072px
- Current time indicator: red line with time label
- Auto-scroll to current time on mount
- Horizontal grid lines (solid for hours, dashed for half-hours)
- Event cards positioned absolutely by time
- Loading state

**Commit:** `feat(timeline): implement 24-hour timeline with current time indicator`

---

## Task 5: Update RightSidebar Integration

**Files:**
- Modify: `apps/web/src/features/dashboard/components/RightSidebar.tsx` (verify integration)

**Step 1:** Verify Timeline receives selectedDate prop

**Step 2:** Test in browser:
- Shows 24 hours (scroll to see 00:00 and 24:00)
- Red current time line visible
- Different dates show different events
- Same date shows same events

**Commit:** `refactor(timeline): integrate 24h timeline with RightSidebar`

---

## Task 6: Update Documentation

**Files:**
- Modify: `docs/reference/07-screen-specifications/right-sidebar.md`

Update Timeline section:
- Time Range: 00:00 - 24:00 (48 slots)
- Current Time Indicator documentation
- Event Generation behavior

**Commit:** `docs(timeline): update right-sidebar docs for 24h timeline`

---

## Task 7: Final Verification

Run full verification:
```bash
pnpm --filter @khanect/web run typecheck
pnpm --filter @khanect/web run lint
pnpm --filter @khanect/web exec vitest run
pnpm --filter @khanect/web run build
```

Commit plan documents and push.

---

## Success Criteria

- [ ] 24-hour timeline displays (00:00-24:00, 48 slots)
- [ ] Different dates show different mock events
- [ ] Same date shows same events (deterministic)
- [ ] Current time indicator visible and accurate
- [ ] Auto-scrolls to current time on load
- [ ] No console errors or hydration issues
- [ ] All tests pass
- [ ] Feature flag ready for real API integration

---

**Plan complete and saved to `docs/plans/2025-03-10-timeline-24hr-implementation.md`.**

Two execution options:

**1. Subagent-Driven (this session)** - I dispatch fresh subagent per task, review between tasks, fast iteration

**2. Parallel Session (separate)** - Open new session with executing-plans, batch execution with checkpoints

Which approach?
