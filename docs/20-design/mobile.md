# Mobile Design Reference

> **Live map:** `graphify query "mobile staff patient app structure"` · [`../graphify-navigation.md`](../graphify-navigation.md)

## Apps

| App | Path | Screen UX |
|-----|------|-----------|
| Patient | `apps/mobile-patient/` | [`screen-patient.md`](./screen-patient.md) |
| Staff | `apps/mobile-staff/` | [`screen-staff.md`](./screen-staff.md) |

## Stack

- Expo 56 / React Native 0.85.3 (React 19.2.3 — Expo SDK pin; web uses 19.2.7)
- Data layer: `@khanect/data-layer` via `createMobileStaffRuntime()` / `createMobilePatientRuntime()`
- Offline: WatermelonDB + sync worker (`apps/mobile-staff/src/lib/sync/`)

## Error Handling

Layered strategy in both apps:

1. **Error boundaries** — `src/components/error/ErrorBoundary.tsx` (root layout)
2. **Global handler** — `src/lib/error/global-handler.ts` (`ErrorUtils.setGlobalHandler`)
3. **Offline queue** — `src/lib/error/offline-queue.ts` (AsyncStorage, max 50 FIFO)
4. **Sentry** — `src/lib/error/sentry.config.ts` (PHI scrubbing mandatory; `SENTRY_DSN` env)

```tsx
import { queueOfflineError } from '../lib/error/offline-queue'

try {
  await apiCall()
} catch (err) {
  await queueOfflineError({ type: 'api', message: String(err), endpoint: '/path' })
  throw err
}
```

## Shared UI

- `@khanect/shared/mobile-ui` — `EmptyState`, `ScreenHeader`, etc.
- Tailwind via NativeWind; persona tokens align with web semantic colors

## Navigation Queries

```bash
graphify query "mobile staff offline sync worker"
graphify query "mobile staff data layer runtime trpc"
graphify explain "createMobileStaffRuntime"
```