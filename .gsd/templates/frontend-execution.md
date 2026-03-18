# Frontend Execution Template
Last Updated: 2026-02-26


> **Carl Skill**: frontend-design  
> **Worktrees**: `.carl/contexts/web-app`, `.carl/contexts/mobile-app`

## Pre-Execution Checklist

- [ ] GSD Plan phase approved
- [ ] Accessibility checklist completed (if UI changes)
- [ ] API contract confirmed with backend
- [ ] Design mocks approved

## Execution Steps

### 1. Component Structure
```
[ ] Create component file
[ ] Add TypeScript interfaces
[ ] Implement base layout
[ ] Add loading states
[ ] Add error states
```

### 2. Data Layer
```
[ ] Connect to API
[ ] Add caching (TanStack Query / SWR)
[ ] Handle offline state
[ ] Add optimistic updates
[ ] Implement retry logic
```

### 3. UI Implementation
```
[ ] Implement from Superdesign tokens
[ ] Add responsive breakpoints
[ ] Test keyboard navigation
[ ] Test screen reader compatibility
[ ] Test color contrast
```

### 4. Mobile-Specific (if applicable)
```
[ ] Test touch targets (44x44dp min)
[ ] Test offline sync
[ ] Test biometric auth flow
[ ] Test push notifications
```

## Exit Gates (Auto-Verified)

| Gate | Status | Notes |
|------|--------|-------|
| Responsive | Γ¼£ | Works on all breakpoints |
| Offline | Γ¼£ | Graceful degradation |
| API Contract | Γ¼£ | Matches backend spec |
| Accessibility | Γ¼£ | Screen reader tested |

## Output

- **Commit Hash**: `_______`
- **Files Changed**: `_______`
- **Test Coverage**: `_______%`
- **Visual Regression**: Γ¼£ PASS | Γ¼£ FAIL

---

**Next**: Proceed to GSD Verify phase

