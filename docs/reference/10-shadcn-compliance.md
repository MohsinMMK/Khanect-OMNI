# shadcn/ui Compliance Guide

Use this guide when updating shared UI primitives or reviewing feature markup against the repo's current shadcn and Base UI contract.

## Verified Against

- `apps/web/components.json`
- `apps/web/src/app/globals.css`
- `apps/web/src/components/ui/button.tsx`
- `apps/web/src/components/ui/card.tsx`
- `apps/web/src/components/ui/field.tsx`
- `apps/web/src/components/ui/select.tsx`
- `apps/web/src/features/settings/hooks/useColorTheme.test.ts`

## Project Baseline

- style preset: `base-nova`
- primitive layer: Base UI-backed local wrappers
- icon library: `phosphor`
- CSS variables: enabled through `src/app/globals.css`

## Critical Rules

### 1. Use `gap-*`, not `space-*`

- layout spacing should use `flex` or `grid` with `gap-*`
- do not introduce `space-x-*` or `space-y-*` in new work

### 2. Use semantic tokens

- use `bg-card`, `text-foreground`, `text-muted-foreground`, `border-border`, `bg-primary`, and semantic status utilities
- do not ship `bg-emerald-*`, `text-sky-*`, `border-amber-*`, `bg-red-*`, `text-violet-*`, or similar palette classes in app source
- the palette-ban guardrail lives in `useColorTheme.test.ts`

### 3. Use `size-*` for equal dimensions

- prefer `size-4`, `size-10`, and similar utilities over separate equal `w-* h-*` pairs

### 4. Use `cn()` for conditional classes

- shared class assembly should go through `cn()` from `@/lib/utils`

### 5. Avoid manual dark-mode overrides

- rely on semantic tokens instead of `dark:bg-*` or `dark:text-*` pairs when shared tokens already express the intent

### 6. Respect component composition

| Pattern | Preferred composition |
| --- | --- |
| cards | `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter` |
| forms | `FieldGroup`, `Field`, `FieldLabel`, `FieldDescription`, `FieldError` |
| selects | `SelectContent` with `SelectGroup` and `SelectItem` |
| overlays | `DialogHeader`, `DialogTitle`, and `DialogDescription` inside dialog or sheet content |

### 7. Use the repo icon wrapper

- import icons from `@/components/icons/phosphor`
- do not add new direct `lucide-react` imports in feature code

### 8. Prefer existing primitives

- use `Separator`, `Skeleton`, `Alert`, `Badge`, `toast()` from `sonner`, and the existing field and card primitives before inventing custom markup

## Verification Commands

```bash
pnpm --filter @khanect/web run lint
pnpm --filter @khanect/web run typecheck
pnpm --filter @khanect/web exec vitest run src/features/settings/hooks/useColorTheme.test.ts
```

## Legacy Heuristic Scripts

```bash
node scripts/audit-shadcn-compliance.mjs
node scripts/audit-hardcoded-values.mjs
node scripts/check-layout-spacing.mjs
```

These repo-root scripts are still useful for broad scans, but they currently encode some legacy layout and path assumptions. Do not treat them as authoritative pass/fail gates for the live frontend.

## Review Checklist

- [ ] spacing uses `gap-*`
- [ ] colors use semantic tokens
- [ ] equal icon or avatar dimensions use `size-*`
- [ ] conditional classes use `cn()`
- [ ] cards and fields use shared composition
- [ ] icons come from the Phosphor wrapper
- [ ] no stale `384px` right-drawer assumption leaked into shared UI docs

## Related Docs

- [`./components/README.md`](./components/README.md)
- [`./08-design-system-quick-reference.md`](./08-design-system-quick-reference.md)
- [`./reference-map/source-of-truth.md`](./reference-map/source-of-truth.md)
