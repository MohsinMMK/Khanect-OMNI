# 04 Components and Patterns

Use this folder when the task is about reusable UI patterns, component architecture, cards, forms, alerts, tables, navigation, or master-detail composition.

## Primary Decisions

- Build from tokens upward. Components should not own their own color or spacing system.
- Favor reusable, typed patterns over one-off markup.
- Use CVA (class-variance-authority) for component variants tied to product concepts.
- Prefer composition (`asChild`, slot-like patterns, compound components) over prop explosion.
- Encode medical urgency with layout, typography, and semantic state before adding color or motion.

## UI Component Inventory

**Location:** `apps/web/src/components/ui/`

### Base UI Primitives (34 components)

| Component | Base | Use |
| --- | --- | --- |
| `avatar.tsx` | Base UI | User avatars with fallback |
| `badge.tsx` | Base UI | Status labels, counts |
| `breadcrumb.tsx` | Base UI | Navigation hierarchy |
| `button.tsx` | Base UI | Actions, toggles |
| `calendar.tsx` | Base UI | Date picker |
| `card.tsx` | Base UI | Content containers |
| `command.tsx` | Base UI | Command palette |
| `dialog.tsx` | Base UI | Modal overlays |
| `input.tsx` | Base UI | Text inputs |
| `input-group.tsx` | Base UI | Input with addons |
| `label.tsx` | Base UI | Form labels |
| `menu.tsx` | Base UI | Dropdown menus |
| `popover.tsx` | Base UI | Floating content |
| `scroll-area.tsx` | Base UI | Custom scrollbars |
| `select.tsx` | Base UI | Dropdown selection |
| `separator.tsx` | Base UI | Visual dividers |
| `sheet.tsx` | Base UI | Side panels |
| `skeleton.tsx` | Base UI | Loading placeholders |
| `sonner.tsx` | Base UI | Toast notifications |
| `table.tsx` | Base UI | Data tables |
| `tabs.tsx` | Base UI | Tab navigation |
| `textarea.tsx` | Base UI | Multi-line text |
| `toggle.tsx` | Base UI | Toggle button |
| `toggle-group.tsx` | Base UI | Toggle button group |
| `tooltip.tsx` | Base UI | Hover information |
| `autocomplete.tsx` | Base UI | Autocomplete input |
| `combobox.tsx` | Base UI | Combo selection |
| `alert.tsx` | Base UI | Alert messages |
| `checkbox.tsx` | Base UI | Checkbox input |
| `dropdown-menu.tsx` | Base UI | Dropdown menus |
| `field.tsx` | Base UI | Form field composition (FieldSet, Field, FieldLabel) |
| `progress.tsx` | Base UI | Progress indicators |
| `bento-grid.tsx` | Custom | Dashboard bento layout |
| `responsive-chart-container.tsx` | Custom | Responsive chart wrapper |
| `simple-tabs-with-underline-and-bold-font.tsx` | Custom | Alternative tabs |

### Button Variants

```tsx
<Button variant="default">Primary</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="outline">Outline</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="destructive">Destructive</Button>
<Button variant="link">Link</Button>
```

**Sizes:** `default`, `xs`, `sm`, `lg`, `icon`, `icon-xs`, `icon-sm`, `icon-lg`

### Card Composition

```tsx
<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
    <CardDescription>Description</CardDescription>
    <CardAction>Action</CardAction>
  </CardHeader>
  <CardContent>Content</CardContent>
  <CardFooter>Footer</CardFooter>
</Card>
```

**Sizes:** `default`, `sm`

## Pattern Set

| Pattern | Default Treatment | Location |
| --- | --- | --- |
| Patient cards | Semantic surface, left-priority emphasis | `connected-master-detail.md` |
| Stats cards | `bg-card`, `rounded-2xl`, `border`, `p-5` | `statistics-page.md` |
| Bento cards | `bg-card`, `rounded-3xl`, `border`, glass effect | `bento-grid.md` |
| Sidebar navigation | `200px/64px`, icon-first collapsed | `left-sidebar.md` |
| Settings forms | `bg-card`, `rounded-2xl`, `p-6` | `settings-page.md` |
| Master-detail | Locked shell, shared selected-state | `connected-master-detail.md` |
| Timeline cards | Glass card, hover lift | `right-sidebar.md` |
| Data-dense panels | Scanning over decoration | `patient-detail-page.md` |

## Icon System

**Import from:** `@/components/icons/phosphor`

```tsx
import { House, CalendarDots, Users } from "@/components/icons/phosphor";
```

- Phosphor icons (configured in `components.json`)
- Lucide-compatible naming via wrapper
- Direct Phosphor imports also available

## Glassmorphism Patterns

### Standard Glass Card

```tsx
className="bg-card rounded-3xl border border-border shadow-elevated
  transition-all duration-200 hover:-translate-y-0.5 hover:border-border/80 hover:shadow-xl"
```

### With Decorative Blur Orbs

```tsx
<div className="relative overflow-hidden">
  {/* Top-right orb */}
  <div className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 
    rounded-full bg-foreground/5 blur-3xl transition-opacity duration-200 group-hover:opacity-90" />
  {/* Bottom-left orb */}
  <div className="pointer-events-none absolute -bottom-20 -left-16 h-52 w-52 
    rounded-full bg-muted blur-3xl" />
  {/* Content */}
</div>
```

## Form Patterns

### Input Group

```tsx
<InputGroup>
  <InputGroupText>Prefix</InputGroupText>
  <InputGroupInput />
  <InputGroupButton>
    <Button>Action</Button>
  </InputGroupButton>
</InputGroup>
```

### Field Layout

```tsx
<div className="flex flex-col gap-1.5">
  <Label htmlFor="email">Email</Label>
  <Input id="email" type="email" />
  <p className="text-sm text-muted-foreground">Helper text</p>
</div>
```

## Hard Rules

- No arbitrary spacing or direct hex colors inside reusable components.
- Keep state, layout, and visual treatment separable.
- Optimize components for scanning, not decoration.
- If a component belongs to a known screen pattern, check its screen spec before changing structure.

## Composition Rules

- Use shared tokens first, then screen-specific overrides only when the spec requires them.
- Keep component variants tied to actual product states, not purely stylistic options.
- Keep shell, content, and state treatment separable.
- When selected and detail views share a treatment, document that pairing explicitly.

## Common Checks

- [ ] If a component needs a one-off magic number, check the relevant screen spec first.
- [ ] If a component variant exists only for visual taste and not product meaning, remove it.
- [ ] If a reusable component knows too much about screen layout, push that concern upward.
- [ ] If icons are imported from `lucide-react` directly, use `@/components/icons/phosphor` instead.

## Open This Next

- Screen-specific patterns:
  - [connected-master-detail.md](/D:/Khanect%20OMNI/docs/reference/screen-specs/admin/dashboard.md)
  - [left-sidebar.md](/D:/Khanect%20OMNI/docs/reference/screen-specs/admin/components/left-sidebar.md)
  - [right-sidebar.md](/D:/Khanect%20OMNI/docs/reference/screen-specs/admin/components/right-sidebar.md)
  - [settings-page.md](/D:/Khanect%20OMNI/docs/reference/screen-specs/admin/settings.md)
  - [statistics-page.md](/D:/Khanect%20OMNI/docs/reference/screen-specs/admin/statistics.md)
