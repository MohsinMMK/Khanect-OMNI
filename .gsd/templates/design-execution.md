# Design Execution Template
Last Updated: 2026-02-26


> **Carl Skill**: superdesign  
> **Worktree**: `.carl/contexts/shared-ui`

## Pre-Execution Checklist

- [ ] GSD Plan phase approved
- [ ] Accessibility checklist completed
- [ ] Design tokens defined
- [ ] Cross-platform impact assessed

## Execution Steps

### 1. Design Tokens
```
[ ] Update color tokens
[ ] Update typography tokens
[ ] Update spacing tokens
[ ] Update shadow/border tokens
[ ] Update animation tokens
```

### 2. Component Creation/Update
```
[ ] Create component structure
[ ] Implement variants (CVA)
[ ] Add dark mode support
[ ] Add accessibility attributes
[ ] Document in Storybook
```

### 3. Cross-Platform Sync
```
[ ] Export for Web (Tailwind)
[ ] Export for Mobile (NativeWind)
[ ] Verify token parity
[ ] Update documentation
```

### 4. Integration
```
[ ] Update web app imports
[ ] Update mobile app imports
[ ] Test in both contexts
[ ] Run visual regression tests
```

## Exit Gates (Auto-Verified)

| Gate | Status | Notes |
|------|--------|-------|
| WCAG Compliance | Γ¼£ | Meets AA standards |
| Token Consistency | Γ¼£ | Web/Mobile aligned |
| Cross-Platform | Γ¼£ | Components work everywhere |

## Output

- **Commit Hash**: `_______`
- **Components Updated**: `_______`
- **Breaking Changes**: Γ¼£ YES | Γ¼£ NO
- **Migration Guide**: `_______`

---

**Next**: Proceed to GSD Verify phase

