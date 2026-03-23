# Design System Quick Reference

> One-page reference for the Khanect OMNI web design system.
> **Last Updated:** 2026-03-23

## At a Glance

| Aspect | Value |
| --- | --- |
| **Registry Style** | shadcn `base-nova` |
| **Primitive Layer** | Base UI-backed local wrappers |
| **Base Color** | Neutral |
| **Default Accent** | Emerald |
| **Runtime Themes** | `emerald`, `sky`, `teal` |
| **Layout** | `UniversalLayout` with 16px padding |
| **Spacing** | `gap-*` (not `space-x/y-*`) |
| **Icons** | Phosphor wrapper |
| **CSS Theme Model** | Semantic CSS variables in `src/app/globals.css` |
| **Package Manager** | pnpm |
| **Task Runner** | Nx |
| **React** | 19.2.4 |
| **Next.js** | 16.2.0 |

## Core Tokens

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--background` | `oklch(1 0 0)` | `oklch(0.145 0 0)` | Page background |
| `--foreground` | `oklch(0.145 0 0)` | `oklch(0.985 0 0)` | Primary text |
| `--card` | `oklch(1 0 0)` | `oklch(0.205 0 0)` | Elevated surfaces |
| `--muted` | `oklch(0.97 0 0)` | `oklch(0.269 0 0)` | Secondary surfaces |
| `--border` | `oklch(0.922 0 0)` | `oklch(1 0 0 / 10%)` | Dividers and outlines |
| `--primary` | theme variant value | theme variant value | Primary actions and selected state |
| `--chart-1` ... `--chart-5` | theme variant value | theme variant value | Data visualization |

## Theme Rules

- Use semantic classes such as `bg-card`, `text-muted-foreground`, `border-border`, and `bg-primary`.
- Theme variants override tokens, not component contracts.
- Do not add direct `hex`, `rgb(...)`, `bg-white`, `text-black`, or `shadow-black/*` values in feature code.
- Do not add Tailwind palette utilities such as `bg-emerald-*`, `text-sky-*`, `border-amber-*`, or `bg-red-*` in feature code.
- Use `.shadow-soft` and `.shadow-elevated` when a tokenized shadow helper is enough.

### Semantic State Mapping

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

All layouts use **UniversalLayout** with standardized 16px padding.

| Element | Value |
| --- | --- |
| Content padding | `16px` (`p-4`) |
| Top nav height | `48px` |
| Subnav height | `40px` |
| Sidebar expanded width | `200px` |
| Sidebar collapsed width | `64px` |
| Right sidebar width | `384px` |

### UniversalLayout

```tsx
import { UniversalLayout } from '@/components/shared/layout'

<UniversalLayout persona="admin|provider|facilities|fulfillment">
  {children}
</UniversalLayout>
```

## Preferred Patterns

```tsx
// Tokenized card shell
<div className="rounded-3xl border border-border bg-card shadow-soft">
  {/* Content */}
</div>

// Elevated interactive surface
<div className="rounded-2xl border border-border bg-card shadow-elevated transition-all duration-200 hover:-translate-y-0.5">
  {/* Content */}
</div>

// Standard form field (use flex + gap, not space-y)
<div className="flex flex-col gap-1.5">
  <Label htmlFor="field">Label</Label>
  <Input id="field" />
</div>

// Horizontal spacing
<div className="flex gap-4">
  <Button>Save</Button>
  <Button variant="outline">Cancel</Button>
</div>
```

## Icons

```tsx
import { House, CalendarDots, Users } from '@/components/icons/phosphor'

<House className="size-4" />
```

## Commands

```bash
# Local web dev
pnpm nx run web:dev

# Web lint
pnpm --filter @khanect/web run lint

# Web typecheck
pnpm --filter @khanect/web run typecheck

# Web tests
pnpm --filter @khanect/web exec vitest run

# Web production build
pnpm --filter @khanect/web run build

# Audit commands
pnpm --filter @khanect/web run lint:layout      # Check 16px spacing
pnpm --filter @khanect/web run audit:shadcn     # Check shadcn compliance
pnpm --filter @khanect/web run audit:hardcoded  # Find hardcoded values
```

## File Locations

| Type | Location |
| --- | --- |
| Theme tokens | `apps/web/src/app/globals.css` |
| Theme hook | `apps/web/src/features/settings/hooks/useColorTheme.ts` |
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
| `w-4 h-4` | `size-4` |
| Manual `dark:` overrides | Semantic tokens (handle dark automatically) |
| Hardcoded padding values | `p-4` (16px standard) |
| component-specific dark/light literal overrides | semantic tokens with shared names |

## CI Guardrail

The semantic color contract is enforced in `apps/web/src/features/settings/hooks/useColorTheme.test.ts`.

- That test blocks raw Tailwind palette utility families in app source.
- Theme variants may still be `emerald`, `sky`, and `teal`, but components consume them through semantic tokens, not direct palette classes.

## Resources

- [Spacing & Layout](./spacing-and-layout/README.md)
- [shadcn Compliance](./10-shadcn-compliance.md)
- [Frontend Optimization](./frontend-patterns/README.md)
