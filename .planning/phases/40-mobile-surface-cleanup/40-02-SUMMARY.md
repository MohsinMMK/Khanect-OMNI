# Phase 40-02 Summary: Remove Placeholder Screens

## Completed Tasks

### 1. Verified voice-history.tsx Had No Consumers
- **Grep search**: No imports from `voice-history.tsx` found in the codebase
- **Route registration**: Found in `apps/mobile-patient/src/app/_layout.tsx` (line 255)
- **Conclusion**: Safe to delete - only referenced as a route registration

### 2. Deleted voice-history.tsx
- **File removed**: `apps/mobile-patient/src/app/voice-history.tsx`
- **Content**: Placeholder screen for voice call history with mock data structures
- **Reason**: No backend API exists for voice history; screen was non-functional

### 3. Documented ai.tsx as Intentional
- **File**: `apps/mobile-patient/src/app/(tabs)/care/ai.tsx`
- **Status**: Already documented with JSDoc comments explaining purpose
- **Purpose**: Intentional placeholder linking to `/voice-call` route
- **Documentation exists**:
  ```typescript
  /**
   * AI assistant placeholder screen within the Care stack.
   *
   * This screen serves as a navigation target for the AI assistant surface.
   * Full AI chat functionality will be implemented in a future phase;
   * for now it provides context and a link to the voice assistant.
   */
  ```

### 4. Cleaned up useCareTabBadge Placeholder
- **File**: `apps/mobile-patient/src/app/(tabs)/_layout.tsx`
- **Removed**:
  - `useCareTabBadge()` function (always returned `undefined`)
  - `formatBadge()` helper function (dead code)
  - `careBadge` variable and its usage in the Care tab trigger
- **Reason**: Placeholder for future unread message badge; currently non-functional

### 5. Route Registration Cleanup
- **File**: `apps/mobile-patient/src/app/_layout.tsx`
- **Removed**: `<Stack.Screen name="voice-history" />` registration
- **Impact**: Route no longer accessible (file already deleted)

## Verification

```bash
pnpm --filter @khanect/mobile-patient run typecheck
# ✓ Passed - no errors
```

## Files Changed

| File | Change |
|------|--------|
| `apps/mobile-patient/src/app/voice-history.tsx` | Deleted |
| `apps/mobile-patient/src/app/_layout.tsx` | Removed voice-history route registration |
| `apps/mobile-patient/src/app/(tabs)/_layout.tsx` | Removed useCareTabBadge placeholder |

## Commit Message

```
cleanup(mobile-patient): remove placeholder screens

- Delete voice-history.tsx (placeholder with no backend)
- Document ai.tsx as intentional placeholder
- Cleanup useCareTabBadge placeholder

Part of Phase 40-02
```

## Status

✅ **Complete** - All placeholder screens cleaned up, typecheck passing.
