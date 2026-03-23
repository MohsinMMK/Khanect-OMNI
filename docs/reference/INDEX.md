# Design System Index

> Quick lookup for all tokens, patterns, and design decisions in Khanect OMNI.

## Decision Tree

```
Working on...
│
├─ Colors/Tokens? → color-and-theme/
├─ Spacing/Layout? → spacing-and-layout/
├─ Typography? → typography/
├─ Components? → components/
├─ Animations? → motion/
├─ Accessibility? → accessibility/
├─ Screen specs? → screen-specs/{persona}/
├─ Frontend patterns? → frontend-patterns/
└─ Quick lookup? → This file
```

---

## Design Tokens Reference

### Layout Measurements (Single Source of Truth)

| Token | Value | Tailwind | Usage |
|-------|-------|----------|-------|
| Sidebar expanded | 200px | `w-[200px]` | Left navigation |
| Sidebar collapsed | 64px | `w-16` | Collapsed nav |
| RightSidebar | 384px | `w-96` | Right panel |
| Content padding | 16px | `p-4` | All layouts |
| TopNav height | 48px | `--topnav-height` | Header |
| SubNav height | 40px | `--subnav-height` | Secondary nav |
| Bento gap | 20px | `gap-5` | Dashboard cards |
| Stats card height | 290px | `auto-rows-[290px]` | Bento grid |
| Min touch target | 44px | `min-h-11` | WCAG accessibility |

### Spacing Scale

| Token | Value | Tailwind | Use |
|-------|-------|----------|-----|
| `1` | 4px | `p-1`, `gap-1` | Micro step |
| `2` | 8px | `p-2`, `gap-2` | Unit spacing |
| `3` | 12px | `p-3`, `gap-3` | Compact |
| `4` | 16px | `p-4`, `gap-4` | Standard (cards) |
| `5` | 20px | `p-5`, `gap-5` | Dashboard gaps |
| `6` | 24px | `p-6`, `gap-6` | Section padding |
| `8` | 32px | `p-8`, `gap-8` | Major sections |

### Semantic Color Tokens

| Token | Light | Dark | Use |
|-------|-------|------|-----|
| `--background` | `oklch(1 0 0)` | `oklch(0.145 0 0)` | Page background |
| `--foreground` | `oklch(0.145 0 0)` | `oklch(0.985 0 0)` | Primary text |
| `--card` | `oklch(1 0 0)` | `oklch(0.205 0 0)` | Card surfaces |
| `--card-foreground` | `oklch(0.145 0 0)` | `oklch(0.985 0 0)` | Card text |
| `--muted` | `oklch(0.97 0 0)` | `oklch(0.269 0 0)` | Secondary surfaces |
| `--muted-foreground` | `oklch(0.556 0 0)` | `oklch(0.708 0 0)` | Secondary text |
| `--border` | `oklch(0.922 0 0)` | `oklch(1 0 0 / 10%)` | Borders |
| `--primary` | Theme | Theme | Primary actions |
| `--destructive` | `oklch(0.58 0.22 27)` | `oklch(0.704 0.191 22.216)` | Errors/danger |
| `--success` | `var(--color-emerald-500)` | `var(--color-emerald-500)` | Success states |
| `--warning` | `var(--color-amber-500)` | `var(--color-amber-500)` | Warning states |
| `--info` | `var(--color-blue-500)` | `var(--color-blue-500)` | Informational states |

### Utility Contract

Use semantic utility classes in feature code:

- CTA / active accent: `bg-primary`, `bg-primary/10`, `text-primary`
- Success: `bg-success/10`, `text-success`, `border-success/20`
- Warning: `bg-warning/10`, `text-warning`, `border-warning/20`
- Error: `bg-destructive/10`, `text-destructive`, `border-destructive/20`
- Info: `bg-info/10`, `text-info`, `border-info/20`
- Neutral inactive: `bg-secondary`, `text-secondary-foreground`
- Category accents: `bg-chart-*`, `text-chart-*`

Avoid raw Tailwind palette families in app source such as `emerald`, `sky`, `amber`, `red`, `violet`, `purple`, `indigo`, and `gray`.

### Runtime Theme Variants

| Theme | Primary Accent | OKLCH Value |
|-------|----------------|-------------|
| `emerald` | Emerald | `oklch(0.508 0.118 165.612)` |
| `sky` | Sky | `oklch(0.5 0.134 242.749)` |
| `teal` | Teal | `oklch(0.511 0.096 186.391)` |

### Typography Scale

| Token | Size | Weight | Line Height | Use |
|-------|------|--------|-------------|-----|
| `hero` | 48px | 600 | 1.1 | Hero metrics |
| `h1` | 36px | 600 | 1.2 | Page titles |
| `h2` | 30px | 600 | 1.2 | Section headers |
| `h3` | 24px | 600 | 1.3 | Card titles |
| `h4` | 20px | 600 | 1.4 | Subsection |
| `body` | 14px | 400 | 1.5 | Default text |
| `small` | 13px | 400 | 1.5 | Secondary |
| `caption` | 12px | 500 | 1.4 | Labels |
| `micro` | 11px | 500 | 1.3 | Timestamps |

### Motion Timing

| Duration | Use Case | CSS |
|----------|----------|-----|
| 100-150ms | Micro-feedback | `duration-100` |
| 150-200ms | Micro-interactions | `duration-200` |
| 200-300ms | State changes | `duration-300` |
| 300-500ms | Modal/page transitions | `duration-500` |
| 350ms | Sidebar animation | GSAP `0.35s` |

### Breakpoints

| Token | Width | Use |
|-------|-------|-----|
| `sm` | 640px | Mobile landscape |
| `md` | 768px | Tablet |
| `lg` | 1024px | Desktop |
| `xl` | 1280px | Large desktop |
| `2xl` | 1536px | Extra large |

---

## Component Patterns

### Card Shells

| Type | Classes |
|------|---------|
| Standard | `bg-card rounded-2xl border border-border p-5` |
| Settings | `bg-card rounded-2xl border border-border p-6` |
| Bento | `bg-card rounded-3xl border border-border` |
| Glass | `bg-card/80 backdrop-blur-xl border border-border` |

### Grid Patterns

```tsx
// Bento grid
grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-12 lg:auto-rows-[290px]

// Stats cards
grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4

// Documents
grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3

// Patient detail
grid-cols-[320px_1fr] gap-6

// Settings
grid-cols-[240px_1fr] gap-6
```

### Form Patterns

```tsx
// Field layout
<div className="flex flex-col gap-1.5">
  <Label htmlFor="email">Email</Label>
  <Input id="email" type="email" />
  <p className="text-sm text-muted-foreground">Helper text</p>
</div>

// Horizontal spacing
<div className="flex gap-4">
  <Button>Save</Button>
  <Button variant="outline">Cancel</Button>
</div>
```

---

## File Structure

```
docs/reference/
├── INDEX.md                      # This file
├── README.md                     # Entry point
├── 08-design-system-quick-reference.md  # Quick cheat sheet
├── 10-shadcn-compliance.md       # shadcn/ui rules
├── mobile-healthcare-ux-quick-reference.md  # Mobile healthcare UX
├── mobile-healthcare-ux-research.md         # Mobile UX research
│
├── accessibility/                # A11y patterns
│   ├── README.md
│   ├── keyboard-navigation.md
│   ├── screen-readers.md
│   ├── color-contrast.md
│   └── motion-preferences.md
│
├── color-and-theme/              # Colors & tokens
│   └── README.md
│
├── components/                   # Component patterns
│   └── README.md
│
├── frontend-patterns/            # Config, i18n, data fetching
│   ├── README.md
│   ├── configuration.md
│   ├── feature-flags.md
│   ├── i18n.md
│   └── data-fetching.md
│
├── motion/                       # Animation patterns
│   └── README.md
│
├── screen-specs/                 # Screen specs by persona
│   ├── README.md
│   ├── admin/
│   ├── provider/
│   ├── facilities/
│   └── fulfillment/
│
├── spacing-and-layout/           # Layout system
│   └── README.md
│
└── typography/                   # Typography
    └── README.md
```

---

## Quick Commands

```bash
# Verification
pnpm nx run-many -t lint,typecheck,test,build --all

# Web specific
pnpm --filter @khanect/web run lint
pnpm --filter @khanect/web run typecheck
pnpm --filter @khanect/web exec vitest run
pnpm --filter @khanect/web run build

# Audits
pnpm --filter @khanect/web run lint:layout      # 16px spacing
pnpm --filter @khanect/web run audit:shadcn     # shadcn compliance
pnpm --filter @khanect/web run audit:hardcoded  # Hardcoded values
```

---

## Hard Rules Reference

| Category | Rule |
|----------|------|
| **Spacing** | Use `gap-*`, never `space-x/y-*` |
| **Colors** | Use semantic tokens, never raw hex |
| **Palette utilities** | Do not use Tailwind palette color families in feature code |
| **Sizing** | Use `size-*` when width = height |
| **Conditionals** | Use `cn()` utility |
| **Dark mode** | Semantic tokens handle automatically |
| **z-index** | Don't add to overlays (they handle it) |
| **Layout** | Always use `UniversalLayout` |
| **Padding** | 16px (`p-4`) standard on all layouts |
| **Icons** | Phosphor via `@/components/icons/phosphor` |

---

## Related Files

| File | Purpose |
|------|---------|
| `apps/web/components.json` | shadcn config |
| `apps/web/src/app/globals.css` | CSS variables |
| `apps/web/src/config/index.ts` | App configuration |
| `apps/web/src/components/shared/layout/UniversalLayout.tsx` | Layout component |
| `CLAUDE.md` | Architecture overview |
| `AGENTS.md` | Development guidelines |
