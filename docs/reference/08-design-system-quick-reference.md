# Design System Quick Reference

> One-page reference for the current Khanect OMNI web design system.

## At a Glance

| Aspect | Value |
| --- | --- |
| Registry style | shadcn `base-mira` (`b1D2dyKm`) |
| Primitive layer | Base UI-backed shared monorepo package |
| Base color | `neutral` |
| Default accent preset | `emerald` |
| Runtime theme presets | `emerald`, `sky`, `teal` |
| Main shell | `UniversalLayout` for admin, provider, facilities, fulfillment |
| Platform shell | `apps/web-vite/app/routes/_platform.platform.lazy.tsx` |
| Spacing rule | `gap-*`, not `space-x/y-*` |
| Icons | `@/components/icons/phosphor` |
| CSS theme model | shared semantic CSS variables in `packages/ui/src/styles/globals.css` |
| Package manager | pnpm |
| Task runner | Nx |
| React | 19 |
| TanStack Start | Vite+ / React 19 |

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

Platform routes are the exception and use the `_platform` route group in `apps/web-vite/app/routes/`.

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
pnpm --filter @khanect/web-vite run lint
pnpm --filter @khanect/web-vite run typecheck
pnpm --filter @khanect/web-vite run test:run
pnpm --filter @khanect/web-vite run build
```

## File Locations

| Type | Location |
| --- | --- |
| Theme tokens | `packages/ui/src/styles/globals.css` |
| App-specific utilities | `apps/web-vite/app/globals.css` |
| Shell map | `docs/reference/reference-map/layout-and-shell.md` |
| UI primitives | `packages/ui/src/components/` |
| Icons | `apps/web-vite/app/components/icons/phosphor.tsx` |
| shadcn registry config | `apps/web-vite/components.json` and `packages/ui/components.json` |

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

The shared preset contract lives in `packages/ui/src/styles/globals.css`; app-specific semantic tokens are extended in `apps/web-vite/app/globals.css`.

## Resources

- [`./reference-map/layout-and-shell.md`](./reference-map/layout-and-shell.md)
- [`./reference-map/source-of-truth.md`](./reference-map/source-of-truth.md)
- [`./10-shadcn-compliance.md`](./10-shadcn-compliance.md)
- [`./frontend-patterns/data-fetching.md`](./frontend-patterns/data-fetching.md)
