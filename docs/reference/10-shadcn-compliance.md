# shadcn/ui Compliance Guide

Use this guide when updating shared UI primitives or reviewing feature markup against the repo's current shadcn and Base UI contract.

## Verified Against

- `apps/web-vite/components.json`
- `packages/ui/components.json`
- `packages/ui/src/styles/globals.css`
- `packages/ui/src/components/button.tsx`
- `packages/ui/src/components/card.tsx`
- `packages/ui/src/components/field.tsx`
- `packages/ui/src/components/select.tsx`
- `apps/web-vite/src/globals.css`

## Project Baseline

- style preset: `base-mira` via preset `b1D2dyKm`
- primitive layer: Base UI-backed shared monorepo package
- icon library: `phosphor`
- CSS variables: enabled through `packages/ui/src/styles/globals.css`

## Critical Rules

### 1. Use `gap-*`, not `space-*`

- layout spacing should use `flex` or `grid` with `gap-*`
- do not introduce `space-x-*` or `space-y-*` in new work

### 2. Use semantic tokens

- use `bg-card`, `text-foreground`, `text-muted-foreground`, `border-border`, `bg-primary`, and semantic status utilities
- do not ship `bg-emerald-*`, `text-sky-*`, `border-amber-*`, `bg-red-*`, `text-violet-*`, or similar palette classes in app source
- no dedicated palette-ban test is currently checked in; verify against app source and the semantic token contract

### 3. Use `size-*` for equal dimensions

- prefer `size-4`, `size-10`, and similar utilities over separate equal `w-* h-*` pairs

### 4. Use `cn()` for conditional classes

- shared class assembly should go through `cn()` from `@khanect/ui/lib/utils`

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

- use `Separator`, `Skeleton`, `Alert`, `Badge`, `Toaster`/`toast()` from `@khanect/ui/components/sonner`, and the shared field/card primitives before inventing custom markup

## Verification Commands

```bash
pnpm --filter @khanect/web-vite run lint
pnpm --filter @khanect/web-vite run typecheck
pnpm --filter @khanect/web-vite run test:run
pnpm --filter @khanect/web-vite run build
```

## Review Checklist

- [ ] spacing uses `gap-*`
- [ ] colors use semantic tokens
- [ ] equal icon or avatar dimensions use `size-*`
- [ ] conditional classes use `cn()`
- [ ] cards and fields use the shared `@khanect/ui` composition
- [ ] icons come from the Phosphor wrapper
- [ ] no stale `384px` right-drawer assumption leaked into shared UI docs

## Related Docs

- [`./components/README.md`](./components/README.md)
- [`./08-design-system-quick-reference.md`](./08-design-system-quick-reference.md)
- [`./reference-map/source-of-truth.md`](./reference-map/source-of-truth.md)
