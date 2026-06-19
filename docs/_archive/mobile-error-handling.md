# Mobile Error Handling

## Overview
Both mobile apps (patient + staff) use a layered error handling strategy:
1. **Error Boundaries** — catch React render errors
2. **Global Handlers** — catch uncaught JS errors
3. **Offline Queue** — persist errors for later analysis
4. **Sentry Scaffolding** — ready for production crash reporting (v0.9)

## Error Boundary
- Location: `apps/mobile-*/src/components/error/ErrorBoundary.tsx`
- Wraps root layout in both apps
- Shows generic "Something went wrong" fallback with Retry button
- Retry resets boundary state (key-based remount)

## Global Handler
- Location: `apps/mobile-*/src/lib/error/global-handler.ts`
- Uses `ErrorUtils.setGlobalHandler` (React Native)
- Logs to console in development
- Calls Sentry `captureException` when DSN configured

## Offline Queue
- Location: `apps/mobile-*/src/lib/error/offline-queue.ts`
- Persists errors to AsyncStorage
- Max 50 entries (FIFO eviction)
- Queued on API/tRPC failures
- Flush via `flushQueuedErrors()`

## Sentry Configuration
- Location: `apps/mobile-*/src/lib/error/sentry.config.ts`
- Dynamic import (works without @sentry/react-native installed)
- PHI scrubbing mandatory:
  - Stack frame local variables stripped
  - User email/phone/id removed
  - Request bodies redacted
  - Breadcrumb data cleared
- DSN configured via `SENTRY_DSN` env var

## Adding Error Handling to New Screens
```tsx
import { queueOfflineError } from '../lib/error/offline-queue'

try {
  await apiCall()
} catch (err) {
  await queueOfflineError({ type: 'api', message: String(err), endpoint: '/path' })
  throw err // Re-throw for boundary if fatal
}
```
