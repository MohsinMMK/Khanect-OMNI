# Accessibility (a11y)

> Accessibility patterns for Khanect OMNI - ensuring the hospital management platform is usable by everyone.

## Overview

Hospital management systems must be accessible to all users, including those with varying abilities. Medical staff may have visual impairments, motor disabilities, or cognitive differences that require accessible interfaces.

## Quick Links

| Topic | File | Purpose |
|-------|------|---------|
| Keyboard Navigation | [`keyboard-navigation.md`](./keyboard-navigation.md) | Tab order, focus management |
| Screen Readers | [`screen-readers.md`](./screen-readers.md) | ARIA patterns, live regions |
| Color Contrast | [`color-contrast.md`](./color-contrast.md) | WCAG compliance for medical UI |
| Motion Preferences | [`motion-preferences.md`](./motion-preferences.md) | prefers-reduced-motion |

## WCAG Compliance Level

Khanect OMNI targets **WCAG 2.1 Level AA** with select Level AAA features for critical medical information.

| Level | Requirement | Status |
|-------|-------------|--------|
| AA | Minimum required | ✅ Target |
| AAA | Enhanced accessibility | 🎯 Critical info only |

## Key Principles (POUR)

### Perceivable
- Text alternatives for images
- Captions/transcripts for media
- Sufficient color contrast
- Resizable text up to 200%

### Operable
- Full keyboard navigation
- Skip links for main content
- No time limits on critical actions
- Seizure-safe animations

### Understandable
- Clear, simple language
- Consistent navigation
- Error prevention
- Input assistance

### Robust
- Valid HTML/ARIA
- Screen reader compatible
- Works with assistive tech

## Medical UI Considerations

| Concern | Requirement |
|---------|-------------|
| Emergency info | Must be immediately perceivable |
| Patient vitals | Color alone cannot convey meaning |
| Alerts | Must work without sound |
| Forms | Clear error messages with corrections |
| Tables | Proper headers and associations |

## Testing Checklist

- [ ] Can navigate with keyboard only?
- [ ] Are focus indicators visible?
- [ ] Do screen readers announce correctly?
- [ ] Is color contrast sufficient (4.5:1)?
- [ ] Do animations respect reduced motion?
- [ ] Are form errors clearly identified?

## Verification

```bash
# Standard web verification
pnpm --filter @khanect/web run lint
pnpm --filter @khanect/web run typecheck

# Guardrail that blocks raw accent palettes in app source
pnpm --filter @khanect/web exec vitest run src/features/settings/hooks/useColorTheme.test.ts
```

```bash
# Legacy heuristic helpers from repo root
node scripts/audit-shadcn-compliance.mjs
node scripts/audit-hardcoded-values.mjs
node scripts/check-layout-spacing.mjs
```

> **Note:** Dedicated `audit:a11y` and `audit:contrast` scripts are not implemented. The repo-root helper scripts above still reflect some legacy frontend assumptions, so treat them as heuristics and confirm accessibility with browser dev tools, keyboard testing, and screen readers.

## Related Documentation

- [Color & Theme](../color-and-theme/) - Semantic tokens support a11y
- [Components](../components/) - Accessible component patterns
- [Motion](../motion/) - Animation and reduced motion
