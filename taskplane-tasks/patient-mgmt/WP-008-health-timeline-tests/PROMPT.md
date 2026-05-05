# Task: Write tests for HealthTimeline

## Problem
`HealthTimeline.tsx` is 661 lines with zero tests. It has complex filter/zoom UI operating on timeline events.

## Fixes Required
1. Create `apps/web-vite/app/components/patient/tabs/HealthTimeline.test.tsx`.
2. Test cases:
   - Renders with mock events when no patientId provided
   - Renders loading state when isLoading
   - Renders error state when error
   - Renders empty state when no events
   - Filter by event type works
   - Zoom in/out changes time range
   - Clicking event opens detail panel
3. Mock `useHealthTimeline` hook from data-layer.
4. If HealthTimeline was fixed to take props in WP-006, test the prop-driven version. Coordinate with WP-006.

## Verification
- `cd apps/web-vite && pnpm exec vp test --run HealthTimeline.test.tsx`
