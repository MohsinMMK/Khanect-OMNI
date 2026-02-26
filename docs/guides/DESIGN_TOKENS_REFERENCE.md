# Design Tokens Reference
Last Updated: 2026-02-26

## Khanect OMNI Master Token System

> **Purpose:** Single source of truth for all design tokens. Resolves inconsistencies found across 9 design playbooks.

---

## 📐 SPACING TOKENS

### 8pt Grid Foundation

| Token | Value | px | rem | Usage |
|-------|-------|-----|-----|-------|
| `--space-unit` | 8px | 8 | 0.5 | Base unit |
| `--space-0-5` | 0.5 × unit | 4 | 0.25 | Micro (icon padding) |
| `--space-1` | 1 × unit | 8 | 0.5 | Tight (button padding) |
| `--space-1-5` | 1.5 × unit | 12 | 0.75 | Compact (small gaps) |
| `--space-2` | 2 × unit | 16 | 1 | Standard (card padding) |
| `--space-3` | 3 × unit | 24 | 1.5 | Relaxed (section gaps) |
| `--space-4` | 4 × unit | 32 | 2 | Major (page sections) |
| `--space-6` | 6 × unit | 48 | 3 | Layout (sidebar margins) |
| `--space-8` | 8 × unit | 64 | 4 | Page (containers) |
| `--space-12` | 12 × unit | 96 | 6 | Hero (large sections) |

### Layout-Specific Spacing

| Component | Token | Value | Note |
|-----------|-------|-------|------|
| Sidebar width | `--sidebar-width` | 272px | 34 × 8pt (matches current implementation) |
| Sidebar collapsed | `--sidebar-collapsed` | 64px | 8 × 8pt |
| Content margin | `--content-margin` | 48px | 6 × 8pt |
| Card gap | `--card-gap` | 20px | ~2.5 × 8pt |
| Grid gap | `--grid-gap` | 20px | Bento grid spacing |

### CSS Implementation

```css
:root {
  /* Base Unit */
  --space-unit: 8px;
  
  /* Scale */
  --space-0-5: calc(var(--space-unit) * 0.5);   /* 4px */
  --space-1: var(--space-unit);                  /* 8px */
  --space-1-5: calc(var(--space-unit) * 1.5);   /* 12px */
  --space-2: calc(var(--space-unit) * 2);       /* 16px */
  --space-3: calc(var(--space-unit) * 3);       /* 24px */
  --space-4: calc(var(--space-unit) * 4);       /* 32px */
  --space-6: calc(var(--space-unit) * 6);       /* 48px */
  --space-8: calc(var(--space-unit) * 8);       /* 64px */
  --space-12: calc(var(--space-unit) * 12);     /* 96px */
  
  /* Layout */
  --sidebar-width: 272px;
  --sidebar-collapsed: 64px;
  --content-margin: 48px;
  --card-gap: 20px;
}
```

---

## 🎨 COLOR TOKENS

### Default Palette (Slate)

#### Background Colors

| Token | Hex | HSL | Usage |
|-------|-----|-----|-------|
| `--background` | #fafafa | 0 0% 98% | Page background |
| `--foreground` | #18181b | 240 10% 4% | Primary text |
| `--card` | #ffffff | 0 0% 100% | Card backgrounds |
| `--card-foreground` | #18181b | 240 10% 4% | Card text |
| `--muted` | #f4f4f5 | 240 5% 96% | Secondary backgrounds |
| `--muted-foreground` | #71717a | 240 4% 46% | Secondary text |

#### UI Colors

| Token | Hex | HSL | Usage |
|-------|-----|-----|-------|
| `--border` | #e4e4e7 | 240 6% 90% | Borders |
| `--input` | #e4e4e7 | 240 6% 90% | Input borders |
| `--ring` | #a1a1aa | 240 5% 65% | Focus rings |
| `--primary` | #18181b | 240 10% 4% | Primary actions |
| `--primary-foreground` | #ffffff | 0 0% 100% | Text on primary |
| `--secondary` | #f4f4f5 | 240 5% 96% | Secondary elements |
| `--secondary-foreground` | #18181b | 240 10% 4% | Text on secondary |
| `--accent` | #64748b | 215 16% 47% | Subtle accent (slate) |
| `--accent-foreground` | #ffffff | 0 0% 100% | Text on accent |

#### Semantic Colors

| Token | Hex | Usage | Constraint |
|-------|-----|-------|------------|
| `--destructive` | #ef4444 | Critical/Errors | **LIFE-THREATENING ONLY** |

### Runtime Color Theme Variants

All core color tokens are themeable at runtime using `data-color-theme` on `<html>`.

| Theme | Selector | Light Background | Light Accent | Dark Background |
|-------|----------|------------------|--------------|-----------------|
| Slate | `[data-color-theme="slate"]` | `#fafafa` | `#64748b` | `#09090b` |
| Warm | `[data-color-theme="warm"]` | `#fafaf9` | `#78716c` | `#0c0a09` |
| Cool | `[data-color-theme="cool"]` | `#f8fafc` | `#64748b` | `#020617` |
| Sage | `[data-color-theme="sage"]` | `#f8faf8` | `#6b7d72` | `#0a120e` |
| Rose | `[data-color-theme="rose"]` | `#faf8f9` | `#8a6a78` | `#140a10` |

### Runtime Theme Wiring

- Storage key: `localStorage['app-color-theme']`
- DOM attribute: `document.documentElement.dataset.colorTheme`
- Theme-change event: `color-theme-changed`
- Default theme: `slate`

### Priority Indicators (Medical Context)

| Priority | Border Color | Usage |
|----------|--------------|-------|
| Critical | `--destructive` #ef4444 | Life-threatening conditions |
| High | `--priority-high` #a1a1aa | Urgent attention |
| Medium | `--priority-medium` #d4d4d8 | Standard priority |
| Low | `--priority-low` #e4e4e7 | Routine |

### CSS Implementation

```css
:root {
  /* Backgrounds */
  --background: #fafafa;
  --foreground: #18181b;
  --card: #ffffff;
  --card-foreground: #18181b;
  --muted: #f4f4f5;
  --muted-foreground: #71717a;
  
  /* UI Elements */
  --border: #e4e4e7;
  --input: #e4e4e7;
  --ring: #a1a1aa;
  
  /* Actions */
  --primary: #18181b;
  --primary-foreground: #ffffff;
  --secondary: #f4f4f5;
  --secondary-foreground: #18181b;
  --accent: #64748b;
  --accent-foreground: #ffffff;
  
  /* Semantic */
  --destructive: #ef4444;
}

/* Dark Mode */
.dark {
  --background: #09090b;
  --foreground: #fafafa;
  --card: #18181b;
  --card-foreground: #fafafa;
  --muted: #27272a;
  --muted-foreground: #a1a1aa;
  --border: #27272a;
  --input: #27272a;
  --ring: #d4d4d8;
  --primary: #fafafa;
  --primary-foreground: #18181b;
  --secondary: #27272a;
  --secondary-foreground: #fafafa;
}

/* Theme variant examples */
[data-color-theme='warm'] {
  --background: #fafaf9;
  --foreground: #1c1917;
  --accent: #78716c;
  --border: #e7e5e4;
}

.dark[data-color-theme='warm'],
[data-color-theme='warm'].dark {
  --background: #0c0a09;
  --foreground: #fafaf9;
  --accent: #a8a29e;
  --border: #292524;
}
```

---

## 🔤 TYPOGRAPHY TOKENS

### Font Families

| Token | Value | Usage |
|-------|-------|-------|
| `--font-sans` | Inter, system-ui, sans-serif | All UI text |
| `--font-mono` | JetBrains Mono, ui-monospace, monospace | Medical IDs, codes, vitals |

### Type Scale

| Token | Size | Line Height | Letter Spacing | Weight | Usage |
|-------|------|-------------|----------------|--------|-------|
| `--text-hero` | 48px / 3rem | 1.1 | -0.02em | 600 | Hero headlines |
| `--text-h1` | 36px / 2.25rem | 1.2 | -0.02em | 600 | Page titles |
| `--text-h2` | 30px / 1.875rem | 1.25 | -0.02em | 600 | Section headers |
| `--text-h3` | 24px / 1.5rem | 1.3 | -0.01em | 600 | Card titles |
| `--text-h4` | 20px / 1.25rem | 1.4 | -0.01em | 600 | Subsection |
| `--text-h5` | 18px / 1.125rem | 1.4 | 0 | 600 | Labels |
| `--text-h6` | 16px / 1rem | 1.4 | 0 | 600 | Small headers |
| `--text-body` | 14px / 0.875rem | 1.6 | 0 | 400 | Body text |
| `--text-small` | 13px / 0.8125rem | 1.5 | 0 | 400 | Secondary text |
| `--text-caption` | 12px / 0.75rem | 1.5 | 0.01em | 500 | Captions |
| `--text-micro` | 11px / 0.6875rem | 1.4 | 0.02em | 500 | Badges, timestamps |

### Medical Context Tokens

| Token | Value | Usage |
|-------|-------|-------|
| `--text-vitals` | 16px, tabular-nums | Blood pressure, heart rate |
| `--text-mrn` | 14px, monospace | Medical record numbers |
| `--text-icd` | 13px, monospace | ICD-10 diagnosis codes |
| `--text-alert` | 14px, font-weight 500 | Alert messages |

### CSS Implementation

```css
:root {
  /* Fonts */
  --font-sans: 'Inter', system-ui, -apple-system, sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, monospace;
  
  /* Scale */
  --text-hero: 3rem;
  --text-h1: 2.25rem;
  --text-h2: 1.875rem;
  --text-h3: 1.5rem;
  --text-h4: 1.25rem;
  --text-h5: 1.125rem;
  --text-h6: 1rem;
  --text-body: 0.875rem;
  --text-small: 0.8125rem;
  --text-caption: 0.75rem;
  --text-micro: 0.6875rem;
  
  /* Line Heights */
  --leading-tight: 1.1;
  --leading-snug: 1.2;
  --leading-normal: 1.4;
  --leading-relaxed: 1.6;
  
  /* Letter Spacing */
  --tracking-tight: -0.02em;
  --tracking-normal: 0;
  --tracking-wide: 0.01em;
  --tracking-wider: 0.02em;
}
```

---

## 🎯 ANIMATION TOKENS

### Duration Scale

| Token | Value | Usage |
|-------|-------|-------|
| `--duration-instant` | 0ms | Critical alerts (immediate) |
| `--duration-micro` | 150ms | Hover states, small feedback |
| `--duration-fast` | 200ms | Micro-interactions |
| `--duration-normal` | 300ms | Standard transitions |
| `--duration-slow` | 400ms | Page transitions |
| `--duration-slower` | 500ms | Complex animations |

### Easing Functions

| Token | Value | Usage |
|-------|-------|-------|
| `--ease-linear` | linear | Continuous animations |
| `--ease-in` | cubic-bezier(0.4, 0, 1, 1) | Exiting elements |
| `--ease-out` | cubic-bezier(0, 0, 0.2, 1) | Entering elements |
| `--ease-in-out` | cubic-bezier(0.4, 0, 0.2, 1) | In-place changes |
| `--ease-bounce` | cubic-bezier(0.34, 1.56, 0.64, 1) | Playful feedback |
| `--ease-smooth` | cubic-bezier(0.4, 0, 0.2, 1) | General transitions |

### CSS Implementation

```css
:root {
  /* Duration */
  --duration-instant: 0ms;
  --duration-micro: 150ms;
  --duration-fast: 200ms;
  --duration-normal: 300ms;
  --duration-slow: 400ms;
  --duration-slower: 500ms;
  
  /* Easing */
  --ease-linear: linear;
  --ease-in: cubic-bezier(0.4, 0, 1, 1);
  --ease-out: cubic-bezier(0, 0, 0.2, 1);
  --ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
  --ease-bounce: cubic-bezier(0.34, 1.56, 0.64, 1);
  --ease-smooth: cubic-bezier(0.4, 0, 0.2, 1);
  
  /* Pre-composed (use these directly) */
  --transition-fast: var(--duration-fast) var(--ease-out);
  --transition-normal: var(--duration-normal) var(--ease-in-out);
  --transition-slow: var(--duration-slow) var(--ease-smooth);
}
```

---

## 📐 LAYOUT TOKENS

### Grid System

| Token | Value | Usage |
|-------|-------|-------|
| `--grid-columns` | 12 | Standard grid columns |
| `--grid-gap` | 20px | Default gap between grid items |
| `--grid-row-height` | 242px | Bento card row height |
| `--grid-container-max` | 1440px | Maximum container width |

### Border Radius

| Token | Value | Usage |
|-------|-------|-------|
| `--radius-none` | 0px | Sharp corners (tables) |
| `--radius-sm` | 4px | Small elements |
| `--radius-md` | 8px | Buttons, inputs |
| `--radius-lg` | 12px | Cards |
| `--radius-xl` | 16px | Modals, large cards |
| `--radius-2xl` | 24px | Hero sections |
| `--radius-full` | 9999px | Pills, avatars |

### Z-Index Scale

| Token | Value | Usage |
|-------|-------|-------|
| `--z-base` | 0 | Default layer |
| `--z-dropdown` | 100 | Dropdowns |
| `--z-sticky` | 200 | Sticky headers |
| `--z-fixed` | 300 | Fixed elements |
| `--z-modal-backdrop` | 400 | Modal overlays |
| `--z-modal` | 500 | Modal content |
| `--z-popover` | 600 | Popovers |
| `--z-tooltip` | 700 | Tooltips |
| `--z-toast` | 800 | Toast notifications |
| `--z-critical` | 900 | Critical alerts |

### CSS Implementation

```css
:root {
  /* Grid */
  --grid-columns: 12;
  --grid-gap: 20px;
  --grid-row-height: 242px;
  --grid-container-max: 1440px;
  
  /* Border Radius */
  --radius-none: 0px;
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;
  --radius-2xl: 24px;
  --radius-full: 9999px;
  
  /* Z-Index */
  --z-base: 0;
  --z-dropdown: 100;
  --z-sticky: 200;
  --z-fixed: 300;
  --z-modal-backdrop: 400;
  --z-modal: 500;
  --z-popover: 600;
  --z-tooltip: 700;
  --z-toast: 800;
  --z-critical: 900;
}
```

---

## 🔗 SHADOW TOKENS

| Token | Value | Usage |
|-------|-------|-------|
| `--shadow-none` | none | Flat design |
| `--shadow-sm` | 0 1px 2px 0 rgba(0, 0, 0, 0.05) | Subtle elevation |
| `--shadow-md` | 0 4px 6px -1px rgba(0, 0, 0, 0.1) | Cards |
| `--shadow-lg` | 0 10px 15px -3px rgba(0, 0, 0, 0.1) | Modals, dropdowns |
| `--shadow-xl` | 0 20px 25px -5px rgba(0, 0, 0, 0.1) | Hero sections |
| `--shadow-glass` | 0 8px 32px 0 rgba(0, 0, 0, 0.08) | Glassmorphism |
| `--shadow-inner` | inset 0 2px 4px 0 rgba(0, 0, 0, 0.06) | Inset effects |

```css
:root {
  --shadow-none: none;
  --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1);
  --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1);
  --shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
  --shadow-glass: 0 8px 32px 0 rgba(0, 0, 0, 0.08);
  --shadow-inner: inset 0 2px 4px 0 rgba(0, 0, 0, 0.06);
}
```

---

## 🎨 BLUR TOKENS

| Token | Value | Usage |
|-------|-------|-------|
| `--blur-none` | 0 | No blur |
| `--blur-sm` | 4px | Subtle glass |
| `--blur-md` | 8px | Standard glass |
| `--blur-lg` | 12px | Heavy glass |
| `--blur-xl` | 16px | Backdrop overlays |
| `--blur-2xl` | 24px | Modal backdrops |

```css
:root {
  --blur-none: 0;
  --blur-sm: 4px;
  --blur-md: 8px;
  --blur-lg: 12px;
  --blur-xl: 16px;
  --blur-2xl: 24px;
}
```

---

## 📋 USAGE EXAMPLES

### Tailwind v4 @theme Integration

```css
@theme inline {
  /* Spacing */
  --spacing-unit: var(--space-unit);
  --spacing-0-5: var(--space-0-5);
  --spacing-1: var(--space-1);
  --spacing-1-5: var(--space-1-5);
  --spacing-2: var(--space-2);
  --spacing-3: var(--space-3);
  --spacing-4: var(--space-4);
  --spacing-6: var(--space-6);
  --spacing-8: var(--space-8);
  
  /* Colors */
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-primary: var(--primary);
  --color-secondary: var(--secondary);
  --color-muted: var(--muted);
  --color-accent: var(--accent);
  --color-destructive: var(--destructive);
  
  /* Typography */
  --font-sans: var(--font-sans);
  --font-mono: var(--font-mono);
  
  /* Radius */
  --radius-sm: var(--radius-sm);
  --radius-md: var(--radius-md);
  --radius-lg: var(--radius-lg);
  --radius-xl: var(--radius-xl);
}
```

### React/TypeScript Token Object

```typescript
// src/lib/tokens.ts
export const tokens = {
  spacing: {
    unit: 8,
    '0.5': '4px',
    '1': '8px',
    '1.5': '12px',
    '2': '16px',
    '3': '24px',
    '4': '32px',
    '6': '48px',
    '8': '64px',
  },
  colors: {
    background: '#fafafa',
    foreground: '#18181b',
    destructive: '#ef4444',
    accent: '#64748b',
  },
  typography: {
    hero: { size: '3rem', lineHeight: '1.1', weight: 600 },
    h1: { size: '2.25rem', lineHeight: '1.2', weight: 600 },
    body: { size: '0.875rem', lineHeight: '1.6', weight: 400 },
  },
  animation: {
    fast: '200ms',
    normal: '300ms',
    slow: '400ms',
  },
} as const;

export type Tokens = typeof tokens;
```

---

## 🔄 CONSISTENCY NOTES

### Resolved Inconsistencies

| Issue | Previous Values | Standardized To |
|-------|-----------------|-----------------|
| Sidebar width | 272px, 256px, 240px | **272px** (matches current implementation) |
| Border radius | 8px, 12px, 16px | **12px** (cards), **8px** (buttons) |
| Spacing scale | 4px, 8px, 16px, 20px | **4-8-16-24-32** (8pt grid) |
| Animation duration | 150ms, 200ms, 300ms | **150-200-300-400-500** scale |

### Token Naming Convention

- **Prefixes:** `--` for CSS, camelCase for TS
- **Categories:** spacing-, color-, text-, radius-, shadow-, blur-, z-
- **Modifiers:** -foreground, -background for paired tokens
- **States:** Use semantic names (primary, secondary) not visual (blue, gray)

---

> **Version:** 1.1.0  
> **Last Updated:** 2026-02-14  
> **Related Playbooks:** See `../playbooks/` for detailed design guidance

