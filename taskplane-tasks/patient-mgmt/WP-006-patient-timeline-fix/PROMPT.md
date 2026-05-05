# Task: Fix patient timeline hardcoded data

## Problem
1. `routes/_authenticated._admin.engagement.timeline.lazy.tsx:27` passes hardcoded `patientId="550e8400-e29b-41d4-a716-446655440001"` to every user
2. `PatientWorkspace.tsx:233` renders `<HealthTimeline />` with ZERO props — every patient sees identical 30 mock events
3. `HealthTimeline.tsx` has 30 hardcoded `MOCK_EVENTS` and takes no props

## Fixes Required
1. In `routes/_authenticated._admin.engagement.timeline.lazy.tsx`: Change the route to read `patientId` from URL params or query string. Use TanStack Router's `useParams` or `useSearch`. If the route doesn't have a patientId param, use `useSearch` with `patientId` required.
2. In `PatientWorkspace.tsx:233`: Pass the actual `patientId` and `runtime` props to `<HealthTimeline patientId={patient.id} runtime={runtime} />`.
3. In `HealthTimeline.tsx`: 
   - Add props: `interface HealthTimelineProps { patientId: string; runtime?: any }`
   - Replace `MOCK_EVENTS` with a `useHealthTimeline` hook call (from data-layer) when `patientId` is provided
   - Keep `MOCK_EVENTS` as fallback ONLY when `patientId` is not provided (for storybook/demo)
   - Add loading and error states (use `isLoading` and `error` from the hook)

## Verification
- `cd apps/web-vite && pnpm exec vp lint`
- `cd apps/web-vite && pnpm exec tsc --noEmit -p tsconfig.json --skipLibCheck`
- `cd apps/web-vite && pnpm exec vp build`
