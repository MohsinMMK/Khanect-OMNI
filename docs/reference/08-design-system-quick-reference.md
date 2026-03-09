# Design System Quick Reference

> One-page reference for the Khanect OMNI web design system.
> **Last Updated:** 2026-03-10

## At a Glance

| Aspect | Value |
| --- | --- |
| **Registry Style** | shadcn `base-nova` |
| **Primitive Layer** | Base UI-backed local wrappers |
| **Base Color** | Neutral |
| **Default Accent** | Emerald |
| **Runtime Themes** | `emerald`, `sky`, `teal` |
| **Icons** | Phosphor wrapper |
| **CSS Theme Model** | Semantic CSS variables in `src/app/globals.css` |
| **Package Manager** | pnpm |
| **Task Runner** | Nx |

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
- Use `.shadow-soft` and `.shadow-elevated` when a tokenized shadow helper is enough.

## Layout

| Element | Value |
| --- | --- |
| Top nav height | `48px` |
| Subnav height | `40px` |
| Shared content gap | `12px` |
| Sidebar expanded width | `200px` |
| Sidebar collapsed width | `64px` |
| Right sidebar width | `384px` |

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

// Standard form field
<div className="space-y-1.5">
  <Label htmlFor="field">Label</Label>
  <Input id="field" />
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
pnpm --filter @khanect/web exec next typegen
pnpm --filter @khanect/web run typecheck

# Web tests
pnpm --filter @khanect/web exec vitest run

# Web production build
pnpm --filter @khanect/web run build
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
| `shadow-black/20` | `shadow-soft` or `shadow-elevated` |
| `from 'lucide-react'` | `from '@/components/icons/phosphor'` |
| component-specific dark/light literal overrides | semantic tokens with shared names |
