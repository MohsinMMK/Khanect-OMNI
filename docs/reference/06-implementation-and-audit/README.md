# 06 Implementation and Audit

Use this folder when you need the working order for implementation, a review checklist, or migration guidance.

## Recommended Reading Order

1. Open the relevant topic folder in `01` through `05`.
2. Check the screen spec in `07` if the task is page-specific.
3. Use this folder to check audit order and migration references before implementation.

## Audit Order

1. Validate tokens and semantic colors.
2. Validate spacing and locked measurements.
3. Validate typography and numeric display.
4. Validate component pattern consistency.
5. Validate motion and reduced-motion behavior.
6. Validate the screen-specific spec.

## Review Questions

- Did this change keep token usage semantic?
- Did it preserve the live spacing and layout constants?
- Did it keep type hierarchy and numeric display rules intact?
- Did it follow the established component pattern for the target screen?
- Did it preserve or improve reduced-motion behavior?
- Did it introduce any hardcoded values that should be tokenized or documented?

## Fast Review Commands

```bash
rg "sidebar-width|w-\\[200px\\]|w-16" apps/web/src
rg "tabular-nums|font-mono" apps/web/src
rg "bg-\\[|text-\\[|border-\\[" apps/web/src
rg "duration-|transition-|gsap" apps/web/src
```

## Migration Reference

- [radix-to-base-ui-migration.md](/D:/Khanect%20OMNI/docs/reference/06-implementation-and-audit/radix-to-base-ui-migration.md)

## Current Migration Notes

- `apps/web` now uses the Base UI preset defined in [`components.json`](/D:/Khanect%20OMNI/apps/web/components.json).
- Shared icon usage in web source should go through [`src/components/icons/phosphor.tsx`](/D:/Khanect%20OMNI/apps/web/src/components/icons/phosphor.tsx), not direct `lucide-react` imports.
- Source-level enforcement lives in [`src/test/icon-migration.test.ts`](/D:/Khanect%20OMNI/apps/web/src/test/icon-migration.test.ts).
