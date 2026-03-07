# Design System Quick Reference

> One-page reference for the Khanect OMNI design system.  
> **Last Updated:** March 2026

## At a Glance

| Aspect | Value |
| --- | --- |
| **UI Framework** | Base UI |
| **Style Preset** | Nova |
| **Base Color** | Neutral |
| **Icons** | Phosphor |
| **Font** | Outfit |
| **Radius** | Small (0.25rem) |
| **Package Manager** | pnpm |
| **Build Tool** | Nx |

## Tokens

### Colors

| Token | Light | Dark |
| --- | --- | --- |
| `--background` | `#fafafa` | `#000000` |
| `--foreground` | `#18181b` | `#fafafa` |
| `--card` | `rgba(255,255,255,0.58)` | `rgba(9,9,11,0.4)` |
| `--border` | `rgba(24,24,27,0.1)` | `#3f3f46` |
| `--muted` | `#f4f4f5` | `#27272a` |
| `--primary` | `#18181b` | `#fafafa` |
| `--destructive` | `#ef4444` | `#ef4444` |

### Spacing

```
1  = 4px   (p-1, gap-1)
2  = 8px   (p-2, gap-2)
3  = 12px  (p-3, gap-3)
4  = 16px  (p-4, gap-4)
5  = 20px  (p-5, gap-5)
6  = 24px  (p-6, gap-6)
8  = 32px  (p-8, gap-8)
10 = 40px  (p-10)
12 = 48px  (p-12)
```

### Layout

| Element | Size |
| --- | --- |
| Sidebar (expanded) | `200px` |
| Sidebar (collapsed) | `64px` |
| RightSidebar | `384px` |
| Bento row height | `290px` |
| TopNav height | `48px` |
| Layout gap | `12px` |

## Components

### Button

```tsx
<Button variant="default|secondary|outline|ghost|destructive|link" 
        size="default|xs|sm|lg|icon">
  Label
</Button>
```

### Card

```tsx
<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
    <CardDescription>Description</CardDescription>
  </CardHeader>
  <CardContent>Content</CardContent>
  <CardFooter>Footer</CardFooter>
</Card>
```

### Common Patterns

```tsx
// Glass card with hover
<div className="bg-card rounded-3xl border border-border shadow-elevated
  transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl">
  {/* Content */}
</div>

// Stats card
<div className="bg-card rounded-2xl border border-border p-5">
  {/* Content */}
</div>

// Form field
<div className="space-y-1.5">
  <Label htmlFor="field">Label</Label>
  <Input id="field" />
</div>
```

## Icons

```tsx
// Always import from phosphor wrapper
import { House, CalendarDots, Users } from "@/components/icons/phosphor";

// Usage
<House className="size-4" />
```

## Animation

```tsx
// Standard transition
className="transition-all duration-200"

// Hover lift
className="transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl"

// Fade
className="transition-opacity duration-200"
```

## Responsive

| Breakpoint | Width | Usage |
| --- | --- | --- |
| `sm` | `640px` | Mobile landscape |
| `md` | `768px` | Tablet |
| `lg` | `1024px` | Desktop |
| `xl` | `1280px` | Large desktop |

## Grid Patterns

```tsx
// Bento grid
className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-12 lg:auto-rows-[290px]"

// Stats cards
className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"

// Documents
className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
```

## Commands

```bash
# Development
pnpm nx run web:dev

# Typecheck
pnpm nx run web:typecheck

# Lint
pnpm --dir apps/web exec eslint src/

# Test
pnpm nx run web:test

# Build
pnpm nx run web:build

# Full check
pnpm nx run-many -t lint,typecheck,test,build --all
```

## File Locations

| Type | Location |
| --- | --- |
| UI primitives | `apps/web/src/components/ui/` |
| Icons | `apps/web/src/components/icons/phosphor.tsx` |
| Features | `apps/web/src/features/[feature]/` |
| Layout | `apps/web/src/components/shared/layout/` |
| Styles | `apps/web/src/app/globals.css` |
| Config | `apps/web/components.json` |

## Hard Rules

1. **Colors:** Use semantic tokens (`bg-card`), not hex values
2. **Spacing:** Must be divisible by 4
3. **Icons:** Import from `@/components/icons/phosphor`
4. **Sizing:** Use `size-*` for equal width/height
5. **Gaps:** Use `gap-*`, not `space-x-*`
6. **Motion:** Respect `prefers-reduced-motion`
7. **Types:** Export proper TypeScript types

## Common Mistakes

| ❌ Wrong | ✅ Correct |
| --- | --- |
| `bg-[#ffffff]` | `bg-card` |
| `text-zinc-500` | `text-muted-foreground` |
| `w-4 h-4` | `size-4` |
| `space-y-4` | `gap-4` with flex |
| `from 'lucide-react'` | `from '@/components/icons/phosphor'` |
| `p-[15px]` | `p-4` (16px) |
