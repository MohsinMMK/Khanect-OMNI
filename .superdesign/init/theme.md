# Theme & Design Tokens

## Project: Khanect Omni Health

**Design System:** Minimal Monochromatic with Subtle Glassmorphism

---

## Color Palette

### Base Colors (Light Mode)

| Token | Value | Usage |
|-------|-------|-------|
| `--background` | `#fafafa` | Page background (soft white) |
| `--foreground` | `#18181b` | Primary text (near black zinc-900) |
| `--card` | `#ffffff` | Card backgrounds |
| `--card-foreground` | `#18181b` | Card text |
| `--popover` | `#ffffff` | Popover/dropdown |
| `--primary` | `#18181b` | Primary buttons (near black) |
| `--primary-foreground` | `#ffffff` | Primary button text |
| `--secondary` | `#f4f4f5` | Secondary backgrounds (zinc-100) |
| `--muted` | `#f4f4f5` | Muted backgrounds (zinc-100) |
| `--muted-foreground` | `#71717a` | Secondary text (zinc-500) |
| `--accent` | `#64748b` | Single subtle accent (slate-500) |
| `--border` | `#e4e4e7` | Borders (zinc-200) |
| `--input` | `#e4e4e7` | Input borders (zinc-200) |
| `--ring` | `#a1a1aa` | Focus rings (zinc-400) |
| `--destructive` | `#ef4444` | Errors/critical (red-500) |

### Sidebar Colors

| Token | Value |
|-------|-------|
| `--sidebar` | `#09090b` (near black zinc-950) |
| `--sidebar-foreground` | `#fafafa` (white) |
| `--sidebar-primary` | `#64748b` (slate-500) |
| `--sidebar-accent` | `#27272a` (zinc-800) |
| `--sidebar-border` | `#27272a` (zinc-800) |

### Chart Colors (Monochromatic)

| Token | Value |
|-------|-------|
| `--chart-1` | `#18181b` (near black) |
| `--chart-2` | `#52525b` (zinc-600) |
| `--chart-3` | `#a1a1aa` (zinc-400) |
| `--chart-4` | `#64748b` (slate-500) |
| `--chart-5` | `#e4e4e7` (zinc-200) |

### Priority Colors (Patient Cards)

| Priority | Border Color | Usage |
|----------|--------------|-------|
| Critical | `bg-red-400` | Left border only |
| High | `bg-zinc-400` | Left border only |
| Medium | `bg-zinc-300` | Left border only |
| Low | `bg-zinc-200` | Left border only |

### Visit Type Colors (Grayscale)

| Visit Type | Icon BG | Selected BG |
|------------|---------|-------------|
| Emergency | `bg-zinc-800` | `bg-zinc-700` |
| Routine Check | `bg-zinc-600` | `bg-zinc-500` |
| Video | `bg-zinc-500` | `bg-zinc-400` |
| Report | `bg-zinc-400` | `bg-zinc-300` |

---

## Typography

**Font Family:** Inter (Google Fonts)

```css
font-family: "Inter", system-ui, sans-serif;
```

**Weights:** 400 (regular), 500 (medium), 600 (semibold)

**Hierarchy:**

| Element | Size | Weight | Color |
|---------|------|--------|-------|
| H1 | 24px | 600 | `--foreground` |
| H2 | 20px | 600 | `--foreground` |
| H3 | 16px | 600 | `--foreground` |
| Body | 14px | 400 | `--muted-foreground` |
| Small | 12px | 500 | `--muted-foreground` |
| Caption | 10px | 500 | `--muted-foreground` |

---

## Border Radius

| Token | Value | Usage |
|-------|-------|-------|
| `--radius` | 0.75rem (12px) | Base radius |
| Cards | `rounded-xl` | 12px |
| Buttons | `rounded-lg` | 8px |
| Badges | `rounded-full` | Pill shape |
| Inputs | `rounded-lg` | 8px |

---

## Shadows

| Usage | Class | Value |
|-------|-------|-------|
| Default | `shadow-soft` | `0 1px 3px rgba(0, 0, 0, 0.02)` |
| Elevated | `shadow-elevated` | `0 4px 12px rgba(0, 0, 0, 0.04)` |
| Hover | - | `0 4px 12px rgba(0, 0, 0, 0.04)` |

---

## Spacing

Based on Tailwind's default scale:

| Token | Value | Usage |
|-------|-------|-------|
| `gap-1` | 4px | Tight spacing |
| `gap-2` | 8px | Default gap |
| `gap-3` | 12px | Section gaps |
| `gap-4` | 16px | Card padding |
| `gap-6` | 24px | Section padding |

---

## Full globals.css

```css
@import "tailwindcss";
@import "tw-animate-css";

@custom-variant dark (&:is(.dark *));

:root {
  --radius: 0.75rem;

  /* Minimal Monochromatic */
  --background: #fafafa;
  --foreground: #18181b;
  --card: #ffffff;
  --card-foreground: #18181b;
  --popover: #ffffff;
  --popover-foreground: #18181b;
  --primary: #18181b;
  --primary-foreground: #ffffff;
  --secondary: #f4f4f5;
  --secondary-foreground: #18181b;
  --muted: #f4f4f5;
  --muted-foreground: #71717a;
  --accent: #64748b;
  --accent-foreground: #ffffff;
  --destructive: #ef4444;
  --border: #e4e4e7;
  --input: #e4e4e7;
  --ring: #a1a1aa;

  /* Sidebar */
  --sidebar: #09090b;
  --sidebar-foreground: #fafafa;
  --sidebar-primary: #64748b;
  --sidebar-primary-foreground: #ffffff;
  --sidebar-accent: #27272a;
  --sidebar-accent-foreground: #fafafa;
  --sidebar-border: #27272a;
  --sidebar-ring: #64748b;

  /* Charts */
  --chart-1: #18181b;
  --chart-2: #52525b;
  --chart-3: #a1a1aa;
  --chart-4: #64748b;
  --chart-5: #e4e4e7;
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
    font-family: "Inter", system-ui, sans-serif;
  }
}

@layer utilities {
  .shadow-soft {
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.02);
  }
  .shadow-elevated {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
  }
}
```

---

## Design Principles

1. **Monochromatic** - Grayscale only, single red for critical
2. **Minimal** - No decorative elements, pure function
3. **Whitespace** - Generous spacing, breathing room
4. **Subtle** - 5% opacity glass effects, barely visible gradients
5. **Clean** - Sharp edges, consistent 12px radius
6. **Semantic Tokens** - ALWAYS use design token classes instead of hardcoded colors

### Token Class Reference (MANDATORY)

| Instead of (hardcoded)       | Use (semantic)           | CSS Variable        |
| ---------------------------- | ------------------------ | ------------------- |
| `bg-white`, `bg-zinc-50`    | `bg-card`                | `--card`            |
| `bg-zinc-100`, `bg-zinc-50` | `bg-muted`               | `--muted`           |
| `bg-zinc-200`               | `bg-secondary`           | `--secondary`       |
| `border-zinc-200`           | `border-border`          | `--border`          |
| `text-zinc-900`             | `text-foreground`        | `--foreground`      |
| `text-zinc-500`             | `text-muted-foreground`  | `--muted-foreground` |
| `text-red-500`              | `text-destructive`       | `--destructive`     |
| `bg-[#fafafa]`              | `bg-background`          | `--background`      |
| `bg-[#any-hex]`             | Use closest token above  | -                   |

**NEVER use hardcoded hex values or zinc-* color classes. All colors must come from semantic tokens so global theme changes propagate everywhere.**
