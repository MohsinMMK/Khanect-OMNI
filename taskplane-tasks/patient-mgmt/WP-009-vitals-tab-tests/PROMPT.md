# Task: Write tests for VitalsTab

## Problem
`VitalsTab.tsx` is 115 lines with zero tests. It renders Recharts charts from patient vitals data.

## Fixes Required
1. Create `apps/web-vite/app/components/patient/tabs/VitalsTab.test.tsx`.
2. Test cases:
   - Renders with vitals data
   - Renders empty state when no vitals
   - Renders charts (verify chart containers exist)
   - Handles missing vitals gracefully
3. Mock Recharts if needed, or verify DOM output.

## Verification
- `cd apps/web-vite && pnpm exec vp test --run VitalsTab.test.tsx`
