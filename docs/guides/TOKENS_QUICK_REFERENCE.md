# Tokens Quick Reference
Last Updated: 2026-02-26

## Khanect OMNI Design System

> **Purpose:** One-page cheat sheet for the most commonly used design tokens. Keep this open while coding.

---

## 🎯 SPACING

| Class | Value | Use For |
|-------|-------|---------|
| `p-1` / `m-1` | 4px | Micro (icon padding) |
| `p-2` / `m-2` | 8px | Tight (button padding, small gaps) |
| `p-3` / `m-3` | 12px | Compact (input padding) |
| `p-4` / `m-4` | 16px | Standard (card padding) |
| `p-6` / `m-6` | 24px | Relaxed (section gaps) |
| `p-8` / `m-8` | 32px | Major (page sections) |
| `gap-1` | 4px | Icon-text gaps |
| `gap-2` | 8px | Tight element groups |
| `gap-3` | 12px | Related elements |
| `gap-4` | 16px | Standard groups |
| `gap-5` | 20px | **Card grids (bento)** |

**Layout Constants:**
- Sidebar: `w-[272px]` expanded, `w-16` (64px) collapsed
- Card height: `h-[242px]`
- Nav item: `h-10` (40px)
- Touch target: min `44px`

---

## 🔤 TYPOGRAPHY

| Class | Size | Weight | Use For |
|-------|------|--------|---------|
| `text-hero` | 48px | 600 | Dashboard stats |
| `text-h1` | 36px | 600 | Page titles |
| `text-h2` | 30px | 600 | Section headers |
| `text-h3` | 24px | 600 | Card titles |
| `text-h4` | 20px | 600 | Subsection |
| `text-h5` | 18px | 600 | Labels, patient names |
| `text-h6` | 16px | 600 | Small headers |
| `text-body` | 14px | 400 | **Body text (default)** |
| `text-small` | 13px | 400 | Secondary text |
| `text-caption` | 12px | 500 | Captions |
| `text-micro` | 11px | 500 | Badges, timestamps |

**Modifiers:**
- `tracking-tight` — Headlines (-0.02em)
- `tabular-nums` — Vitals, numbers (aligned)
- `font-mono` — Medical IDs, MRNs, ICD-10
- `font-medium` (500) — Emphasis
- `font-semibold` (600) — Headers

---

## 🎨 COLORS

Default theme (`slate`) token values:

| Token | Hex | Use For |
|-------|-----|---------|
| `bg-background` | #fafafa | Page background |
| `bg-card` | #ffffff | Card backgrounds |
| `bg-muted` | #f4f4f5 | Secondary backgrounds |
| `bg-primary` | #18181b | Primary buttons |
| `bg-secondary` | #f4f4f5 | Secondary buttons |
| `bg-sidebar` | #09090b | Dark sidebar |
| `bg-destructive` | #ef4444 | **CRITICAL ONLY** |

| Text Token | Hex | Use For |
|------------|-----|---------|
| `text-foreground` | #18181b | Primary text |
| `text-muted-foreground` | #71717a | Secondary text |
| `text-card-foreground` | #18181b | Card text |
| `text-primary-foreground` | #ffffff | Text on primary |
| `text-destructive` | #ef4444 | Error messages |

| Border Token | Hex | Use For |
|--------------|-----|---------|
| `border-border` | #e4e4e7 | Standard borders |
| `border-input` | #e4e4e7 | Input borders |
| `border-ring` | #a1a1aa | Focus rings |

Runtime color themes:
- `slate` (default)
- `warm`
- `cool`
- `sage`
- `rose`

Theme runtime keys:
- `localStorage['app-color-theme']`
- `document.documentElement.dataset.colorTheme`

**Priority Borders (Medical):**
```tsx
border-l-2 border-l-[var(--priority-critical)]  // Red - Critical
border-l-2 border-l-[var(--priority-high)]      // Gray-400 - High
border-l-2 border-l-[var(--priority-medium)]    // Gray-300 - Medium
border-l-2 border-l-[var(--priority-low)]       // Gray-200 - Low
```

---

## 📐 LAYOUT

| Class | Value | Use For |
|-------|-------|---------|
| `rounded-none` | 0px | Tables |
| `rounded-sm` | 4px | Small elements |
| `rounded-md` | 8px | **Buttons, inputs** |
| `rounded-lg` | 12px | **Cards** |
| `rounded-xl` | 16px | Modals, large cards |
| `rounded-2xl` | 24px | Hero sections |
| `rounded-full` | 9999px | Pills, avatars |

**Grid:**
```tsx
// 12-column bento grid
className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:auto-rows-[242px] lg:grid-cols-12"

// Card spans
className="lg:col-span-4"   // 4 columns
className="lg:col-span-6"   // 6 columns
className="lg:col-span-8"   // 8 columns
className="lg:row-span-2"   // 2 rows tall
```

**Z-Index:**
```tsx
z-dropdown: 100    // Dropdowns
z-sticky: 200      // Sticky headers
z-fixed: 300       // Fixed elements
z-modal: 500       // Modals
z-popover: 600     // Popovers
z-tooltip: 700     // Tooltips
z-toast: 800       // Toasts
z-critical: 900    // Critical alerts
```

---

## ✨ ANIMATION

| Class/Token | Value | Use For |
|-------------|-------|---------|
| `duration-instant` | 0ms | Critical alerts |
| `duration-micro` | 150ms | Hover states |
| `duration-fast` | 200ms | **Micro-interactions** |
| `duration-normal` | 300ms | **Standard transitions** |
| `duration-slow` | 400ms | Page transitions |

**Easing:**
```tsx
// Entering elements
enter: [0, 0, 0.2, 1]       // ease-out

// Exiting elements
exit: [0.4, 0, 1, 1]        // ease-in

// In-place changes
change: [0.4, 0, 0.2, 1]    // ease-in-out

// GSAP
'circ.out'                   // Sidebar expand
```

**Framer Motion Defaults:**
```tsx
// src/lib/animations.ts
export const transitions = {
  fast: { duration: 0.2, ease: [0, 0, 0.2, 1] },
  normal: { duration: 0.3, ease: [0.4, 0, 0.2, 1] },
  slow: { duration: 0.4, ease: [0.4, 0, 0.2, 1] },
};
```

---

## 🧩 COMPONENT PATTERNS

### Button
```tsx
<button className={cn(
  'h-10 px-4 rounded-md',                    // Size
  'text-body font-medium',                    // Typography
  'bg-primary text-primary-foreground',       // Colors
  'hover:bg-primary/90',                      // Hover
  'focus:ring-2 focus:ring-ring',            // Focus
  'transition-colors duration-fast',          // Animation
  'disabled:opacity-50 disabled:cursor-not-allowed'
)}>
  Click Me
</button>
```

### Card
```tsx
<div className={cn(
  'p-4 gap-2',                                // Spacing
  'flex flex-col',                            // Layout
  'bg-card rounded-xl border border-border', // Colors + Radius
  'text-card-foreground',                     // Text color
  'shadow-sm hover:shadow-md',               // Shadow
  'transition-shadow duration-fast'           // Animation
)}>
  {/* Content */}
</div>
```

### Input
```tsx
<input className={cn(
  'h-10 px-3 rounded-md',                     // Size + Radius
  'text-body',                                // Typography
  'bg-background border border-input',        // Colors
  'text-foreground placeholder:text-muted-foreground',
  'focus:ring-2 focus:ring-ring focus:border-ring',
  'transition-colors duration-fast'
)} />
```

### Sidebar Nav Item
```tsx
<a className={cn(
  'h-10 px-3',                                // Size
  'flex items-center gap-3',                  // Layout
  'rounded-lg',                               // Radius
  'text-body font-medium',                    // Typography
  'hover:bg-sidebar-accent',                  // Hover
  'transition-colors duration-fast'           // Animation
)}>
  <Icon className="w-4 h-4" />
  <span>Label</span>
</a>
```

---

## ♿ ACCESSIBILITY

| Pattern | Implementation |
|---------|----------------|
| Focus ring | `focus:ring-2 focus:ring-ring focus:ring-offset-2` |
| Screen reader only | `sr-only` |
| ARIA label | `aria-label="Description"` |
| ARIA live (critical) | `aria-live="assertive"` |
| Disabled state | `disabled:opacity-50 disabled:cursor-not-allowed` |
| Reduced motion | Wrap animations with `prefers-reduced-motion` check |

**Critical Alert Pattern:**
```tsx
<div 
  role="alert" 
  aria-live="assertive"
  // NO ANIMATION - appears immediately
>
  {/* Alert content */}
</div>
```

---

## 🏥 MEDICAL-SPECIFIC

### Vitals Display
```tsx
<span className="text-body font-medium tabular-nums">
  {bloodPressure}
</span>
```

### Medical ID
```tsx
<span className="text-small text-muted-foreground font-mono">
  MRN: {medicalRecordNumber}
</span>
```

### Priority Patient Card
```tsx
<div className={cn(
  'p-4 bg-card rounded-xl',
  'border-l-2',                               // Left border only
  priority === 'critical' && 'border-l-[var(--priority-critical)]',
  priority === 'high' && 'border-l-[var(--priority-high)]',
  priority === 'medium' && 'border-l-[var(--priority-medium)]',
  priority === 'low' && 'border-l-[var(--priority-low)]',
)}>
  {/* Card content */}
</div>
```

### NEVER DO
- ❌ Use red (`destructive`) for delete buttons
- ❌ Use color alone to indicate status
- ❌ Animate critical alerts
- ❌ Use decorative animations for medical data

---

## 📁 FILE PATHS

| Type | Path |
|------|------|
| Tokens | `src/lib/tokens.ts` |
| Animations | `src/lib/animations.ts` |
| Utilities | `src/lib/utils.ts` (cn function) |
| Components | `src/components/{atoms,molecules,organisms}/` |
| Styles | `src/app/globals.css` |

---

## 🔍 COMMON AUDIT COMMANDS

```bash
# Find hardcoded colors
rg "#[0-9a-fA-F]{3,8}|text-(red|blue|green|yellow|pink|purple)-|bg-(red|blue|green|yellow|pink|purple)-" src/

# Find non-standard spacing
rg "(p|m|gap)-\\[[0-9]+px\\]" src/

# Find missing tokens
rg "bg-zinc-|text-zinc-|border-zinc-|bg-gray-|text-gray-|border-gray-" src/

# Find runtime theme wiring
rg "app-color-theme|data-color-theme|color-theme-changed" src/
```

---

> **Print this page** and keep it next to your keyboard while coding.

---

**Related Docs:**
- `../guides/DESIGN_TOKENS_REFERENCE.md` — Complete token documentation
- `../guides/INTEGRATION_EXAMPLES.md` — Full component examples
- `../guides/IMPLEMENTATION_CHECKLIST.md` — Prioritized tasks

---

> **Last Updated:** 2026-02-14

