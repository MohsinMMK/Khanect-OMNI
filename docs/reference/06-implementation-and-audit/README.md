# 06 Implementation and Audit

Use this folder when you need the working order for implementation, a review checklist, or migration guidance.

## Recommended Reading Order

1. Open the relevant topic folder in `01` through `05`.
2. Check the screen spec in `07` if the task is page-specific.
3. Use this folder to check audit order and migration references before implementation.

## Quick Reference Commands

```bash
# Typecheck
pnpm nx run web:typecheck

# Lint
pnpm --dir apps/web exec eslint src/

# Test
pnpm nx run web:test

# Build
pnpm nx run web:build

# Full verification
pnpm nx run-many -t lint,typecheck,test,build --all
```

## Audit Order

1. **Validate tokens and semantic colors** - No hardcoded hex values
2. **Validate spacing and locked measurements** - Divisible by 4, matches specs
3. **Validate typography and numeric display** - Proper fonts, tabular-nums
4. **Validate component pattern consistency** - Follows shared patterns
5. **Validate motion and reduced-motion behavior** - Respects preferences
6. **Validate the screen-specific spec** - Matches locked measurements

## Review Questions

- [ ] Did this change keep token usage semantic?
- [ ] Did it preserve the live spacing and layout constants?
- [ ] Did it keep type hierarchy and numeric display rules intact?
- [ ] Did it follow the established component pattern for the target screen?
- [ ] Did it preserve or improve reduced-motion behavior?
- [ ] Did it introduce any hardcoded values that should be tokenized or documented?

## Code Search Commands

```bash
# Find hardcoded colors (ripgrep)
rg "bg-\[|text-\[|border-\[" apps/web/src --type tsx

# Find non-semantic color usage
rg "text-zinc-|bg-zinc-|border-zinc-" apps/web/src --type tsx

# Find spacing values that may be off-grid
rg "p-\[|m-\[|gap-\[|w-\[|h-\[" apps/web/src --type tsx

# Find sidebar width references
rg "sidebar-width|w-\[200px\]|w-16" apps/web/src --type tsx

# Find tabular-nums usage (should be present for data)
rg "tabular-nums|font-mono" apps/web/src --type tsx

# Find animation references
rg "duration-|transition-|gsap" apps/web/src --type tsx

# Find lucide-react imports (should not exist in new code)
rg "from ['\"]lucide-react['\"]" apps/web/src --type tsx
```

## Component Checklist

When creating or modifying components:

- [ ] Uses semantic color tokens (`bg-card`, `text-foreground`, etc.)
- [ ] Spacing values are divisible by 4
- [ ] Uses `size-*` for equal width/height instead of `w-* h-*`
- [ ] Uses `gap-*` instead of `space-x-*` or `space-y-*`
- [ ] Icons imported from `@/components/icons/phosphor`
- [ ] Animation respects `prefers-reduced-motion`
- [ ] Proper TypeScript types exported
- [ ] Follows existing file naming conventions (PascalCase for components)

## Migration Reference

### Radix to Base UI Migration

See [radix-to-base-ui-migration.md](./radix-to-base-ui-migration.md) for complete details.

**Key changes:**
- Dialog: `Dialog.Overlay` → `Dialog.Backdrop`
- Dialog: `Dialog.Content` → `Dialog.Popup`
- Select: `Select.Content/Viewport` → `Select.Positioner/Popup`
- Icons: `lucide-react` → `@/components/icons/phosphor`

### Current State (March 2026)

- ✅ Base UI primitives migrated (27 components)
- ✅ Phosphor icon wrapper active
- ✅ Icon migration regression test passing
- ⚠️ Some typecheck failures from Base UI API alignment ongoing

## Common Issues

### Issue: Type errors after Base UI migration

**Solution:** Check component APIs against Base UI docs. Key differences:
- Select handlers may need `string | null` instead of `string`
- Dialog structure uses different component names

### Issue: Icons not rendering correctly

**Solution:** Ensure imports come from `@/components/icons/phosphor`, not `lucide-react`.

### Issue: Colors don't match design

**Solution:** Check `globals.css` for theme variable definitions. Use semantic tokens, not hardcoded values.

## File Structure Standards

### New Component Template

```tsx
// src/components/ui/my-component.tsx
"use client"

import { cn } from "@/lib/utils"

interface MyComponentProps {
  className?: string;
  // ... other props
}

function MyComponent({ className, ...props }: MyComponentProps) {
  return (
    <div 
      className={cn(
        "bg-card text-foreground",
        className
      )}
      {...props}
    />
  );
}

export { MyComponent };
```

### Feature Component Structure

```
src/features/my-feature/
├── components/
│   ├── MyFeatureComponent.tsx
│   └── MyFeatureSubcomponent.tsx
├── lib/
│   └── myFeatureUtils.ts
├── hooks/
│   └── useMyFeature.ts
├── pages/
│   └── MyFeaturePage.tsx
└── index.ts
```

## Resources

- [Base UI Documentation](https://base-ui.com/react/overview/quick-start)
- [Base UI Migration Guide](https://base-ui.com/react/overview/migration)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [shadcn/ui Documentation](https://ui.shadcn.com/docs)
