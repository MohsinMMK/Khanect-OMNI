# Task: Wire NotificationCenter to real alerts

## Problem
`NotificationCenter.tsx` shows 7 hardcoded `MOCK_NOTIFICATIONS` (lines 37-83). The real `listAlertsServerFn` exists in `server-fns/alerts.ts` and `AlertsFeedWidget` already uses it successfully.

## Fixes Required
1. Replace `MOCK_NOTIFICATIONS` with a call to `useAlerts()` hook (or `alertsListQueryOptions` + `useQuery`).
2. Add loading state (skeleton or spinner while `isLoading`).
3. Add error state (toast or inline error message when `error`).
4. Add empty state ("No notifications" when data is empty).
5. Wire the "View all notifications" footer button to navigate to `/alerts` or `/dashboard` (wherever the full alerts feed lives).
6. Keep the unread badge logic but base it on real `unreadCount` from the API.

## Verification
- `cd apps/web-vite && pnpm exec vp lint`
- `cd apps/web-vite && pnpm exec tsc --noEmit -p tsconfig.json --skipLibCheck`
- `cd apps/web-vite && pnpm exec vp build`
