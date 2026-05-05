# Task: Mark engagement mock endpoints clearly

## Problem
All engagement server functions return hardcoded mock data. Users see realistic-looking data that is fake. Write endpoints return `{id: crypto.randomUUID()}` or `{success: true}` without persisting.

## Fixes Required
1. In `apps/web-vite/app/lib/server-fns/engagement.ts`:
   - Add `// TODO(v0.8): Backend service pending` to every handler
   - Change write endpoints (`createReminder`, `updateReminder`, `deleteReminder`) to throw `new Error("Not yet implemented — backend service pending")` instead of fake success
   - Keep read endpoints returning mock data but add a `console.warn("[ENGAGEMENT] Using mock data — backend service pending")` so devs know
2. In `RemindersManager.tsx`: Add a banner at the top: `<Alert><AlertTitle>Backend pending</AlertTitle><AlertDescription>Reminder management is not yet connected to the backend. Changes will not persist.</AlertDescription></Alert>`
3. In `AppointmentReminders.tsx` and `HealthEducation.tsx`: Add similar banners or badges indicating mock data.

## Verification
- `cd apps/web-vite && pnpm exec vp lint`
- `cd apps/web-vite && pnpm exec tsc --noEmit -p tsconfig.json --skipLibCheck`
- `cd apps/web-vite && pnpm exec vp build`
