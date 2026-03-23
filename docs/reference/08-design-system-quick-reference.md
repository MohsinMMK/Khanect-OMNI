# Design System Quick Reference

> One-page reference for the current Khanect OMNI web design system.

## At a Glance

| Aspect | Value |
| --- | --- |
| Registry style | shadcn `base-nova` |
| Primitive layer | Base UI-backed local wrappers |
| Base color | `neutral` |
| Default accent preset | `emerald` |
| Runtime theme presets | `emerald`, `sky`, `teal` |
| Main shell | `UniversalLayout` for admin, provider, facilities, fulfillment |
| Platform shell | `apps/web/src/app/(platform)/layout.tsx` |
| Spacing rule | `gap-*`, not `space-x/y-*` |
| Icons | `@/components/icons/phosphor` |
| CSS theme model | semantic CSS variables in `src/app/globals.css` |
| Package manager | pnpm |
| Task runner | Nx |
| React | 19 |
| Next.js | 16.2.0 |

## Core Tokens

| Token | Use |
| --- | --- |
| `--background` / `--foreground` | app background and primary text |
| `--card` / `--card-foreground` | elevated surfaces |
| `--muted` / `--muted-foreground` | secondary surfaces and supporting copy |
| `--border` / `--input` / `--ring` | dividers, inputs, focus rings |
| `--primary` / `--primary-foreground` | theme-owned CTA and selected state |
| `--success` / `--warning` / `--info` / `--destructive` | semantic status surfaces |
| `--chart-1` to `--chart-5` | chart and category accents |

## Theme Rules

- Use semantic classes such as `bg-card`, `text-muted-foreground`, `border-border`, and `bg-primary`.
- Theme presets override shared token values; components should not know which preset is active.
- Do not add direct `hex`, `rgb(...)`, `bg-white`, `text-black`, or `shadow-black/*` values in feature code.
- Do not ship Tailwind palette utilities such as `bg-emerald-*`, `text-sky-*`, or `border-amber-*` in feature code.

## Semantic State Mapping

| Intent | Use |
| --- | --- |
| Theme accent / selected / copilot CTA | `bg-primary/10 text-primary border-primary/20` |
| Success | `bg-success/10 text-success border-success/20` |
| Warning / pending | `bg-warning/10 text-warning border-warning/20` |
| Error / failure | `bg-destructive/10 text-destructive border-destructive/20` |
| Info / notice | `bg-info/10 text-info border-info/20` |
| Neutral inactive | `bg-secondary text-secondary-foreground` |
| Category accent | `bg-chart-* text-chart-*` |

## Layout

| Element | Value |
| --- | --- |
| Content padding | `16px` (`p-4`) |
| Top nav height | `48px` |
| Subnav height | `40px` |
| Sidebar expanded width | `200px` |
| Sidebar collapsed width | `64px` |
| Right rail width | `48px` (`w-12`) |
| Drawer panel width | `480px` (`w-[480px]`) |

### Shell Use

```tsx
import { UniversalLayout } from '@/components/shared/layout'

<UniversalLayout persona="admin|provider|facilities|fulfillment">
  {children}
</UniversalLayout>
```

Platform routes are the exception and use `apps/web/src/app/(platform)/layout.tsx`.

## Preferred Patterns

```tsx
// Tokenized card shell
<div className="rounded-3xl border border-border bg-card shadow-soft">
  {/* Content */}
</div>

// Standard form field stack
<FieldGroup>
  <Field>
    <FieldLabel htmlFor="name">Name</FieldLabel>
    <Input id="name" />
  </Field>
</FieldGroup>

// Horizontal spacing
<div className="flex gap-4">
  <Button>Save</Button>
  <Button variant="outline">Cancel</Button>
</div>
```

## Commands

```bash
pnpm --filter @khanect/web run lint
pnpm --filter @khanect/web run typecheck
pnpm --filter @khanect/web exec vitest run
pnpm --filter @khanect/web run build
pnpm --filter @khanect/web exec vitest run src/features/settings/hooks/useColorTheme.test.ts
node scripts/audit-shadcn-compliance.mjs
node scripts/audit-hardcoded-values.mjs
node scripts/check-layout-spacing.mjs
```

The three `node scripts/*` commands are legacy heuristic helpers that currently assume some older frontend structure. Use them for broad scans, not as release gates.

## File Locations

| Type | Location |
| --- | --- |
| Theme tokens | `apps/web/src/app/globals.css` |
| Theme hook | `apps/web/src/features/settings/hooks/useColorTheme.ts` |
| Shell map | `docs/reference/reference-map/layout-and-shell.md` |
| UI primitives | `apps/web/src/components/ui/` |
| Icons | `apps/web/src/components/icons/phosphor.tsx` |
| shadcn registry config | `apps/web/components.json` |

## Common Mistakes

| Wrong | Correct |
| --- | --- |
| `bg-[#ffffff]` | `bg-card` |
| `text-zinc-500` | `text-muted-foreground` |
| `bg-emerald-50 text-emerald-700` | `bg-success/10 text-success` |
| `bg-sky-50 text-sky-700` | `bg-info/10 text-info` |
| `bg-red-50 text-red-700` | `bg-destructive/10 text-destructive` |
| `bg-amber-50 text-amber-700` | `bg-warning/10 text-warning` |
| `shadow-black/20` | `shadow-soft` or `shadow-elevated` |
| `from 'lucide-react'` | `from '@/components/icons/phosphor'` |
| `space-y-4` | `flex flex-col gap-4` |
| `space-x-2` | `flex gap-2` |
| manual `dark:` overrides | semantic tokens |
| stale `384px` drawer docs | `48px` rail plus `480px` drawer panel |

## CI Guardrail

`apps/web/src/features/settings/hooks/useColorTheme.test.ts` enforces the semantic color contract in app source.

## Resources

- [`./reference-map/layout-and-shell.md`](./reference-map/layout-and-shell.md)
- [`./reference-map/source-of-truth.md`](./reference-map/source-of-truth.md)
- [`./10-shadcn-compliance.md`](./10-shadcn-compliance.md)
- [`./frontend-patterns/data-fetching.md`](./frontend-patterns/data-fetching.md)
