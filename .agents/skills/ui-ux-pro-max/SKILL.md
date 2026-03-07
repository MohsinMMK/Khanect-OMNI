---
name: ui-ux-pro-max
description: Use when designing or implementing frontend UI — choosing styles, color palettes, typography, charts, or reviewing UX quality across any web or mobile stack
---

# UI/UX Pro Max - Design Intelligence

Standalone design reference for web and mobile applications. Priority-ranked UX rules, common anti-patterns, and a pre-delivery checklist.

## When to Apply

- Designing new UI components or pages
- Choosing color palettes and typography
- Reviewing code for UX issues
- Building landing pages or dashboards
- Implementing accessibility requirements

## Rule Categories by Priority

| Priority | Category | Impact |
|----------|----------|--------|
| 1 | Accessibility | CRITICAL |
| 2 | Touch & Interaction | CRITICAL |
| 3 | Performance | HIGH |
| 4 | Layout & Responsive | HIGH |
| 5 | Typography & Color | MEDIUM |
| 6 | Animation | MEDIUM |
| 7 | Style Selection | MEDIUM |
| 8 | Charts & Data | LOW |

## Quick Reference

### 1. Accessibility (CRITICAL)

- Minimum 4.5:1 contrast ratio for normal text
- Visible focus rings on interactive elements
- Descriptive alt text for meaningful images
- `aria-label` for icon-only buttons
- Tab order matches visual order
- Use `<label>` with `for` attribute on form controls

### 2. Touch & Interaction (CRITICAL)

- Minimum 44x44px touch targets
- Use click/tap for primary interactions (not hover-only)
- Disable button during async operations
- Clear error messages near the problem
- `cursor-pointer` on all clickable elements

### 3. Performance (HIGH)

- Use WebP, `srcset`, lazy loading for images
- Check `prefers-reduced-motion` before animating
- Reserve space for async content (prevent layout shift)

### 4. Layout & Responsive (HIGH)

- `width=device-width, initial-scale=1` viewport meta
- Minimum 16px body text on mobile
- Ensure content fits viewport width (no horizontal scroll)
- Define z-index scale (10, 20, 30, 50) — don't ad-hoc

### 5. Typography & Color (MEDIUM)

- Line-height 1.5-1.75 for body text
- Limit line length to 65-75 characters
- Match heading/body font personalities

### 6. Animation (MEDIUM)

- 150-300ms for micro-interactions
- Animate `transform`/`opacity` only (not `width`/`height`)
- Skeleton screens or spinners for loading states

### 7. Style Selection (MEDIUM)

- Match visual style to product type
- Use same style consistently across all pages
- Use SVG icons, never emojis as UI icons

### 8. Charts & Data (LOW)

- Match chart type to data relationship (trend=line, comparison=bar, part-of-whole=pie)
- Use accessible color palettes with sufficient contrast
- Provide table alternative for screen readers

## Common Anti-Patterns

### Icons & Visual Elements

| Do | Don't |
|----|-------|
| Use SVG icons (Phosphor, Lucide, Heroicons) | Use emojis as UI icons |
| Use color/opacity transitions on hover | Use scale transforms that shift layout |
| Research official brand SVGs | Guess logo paths |
| Fixed viewBox (24x24) with consistent sizing | Mix different icon sizes |

### Interaction & Cursor

| Do | Don't |
|----|-------|
| `cursor-pointer` on clickable/hoverable cards | Leave default cursor on interactive elements |
| Visual feedback on hover (color, shadow, border) | No indication element is interactive |
| `transition-colors duration-200` | Instant state changes or >500ms |

### Light/Dark Mode Contrast

| Do | Don't |
|----|-------|
| `bg-white/80` or higher opacity for glass cards | `bg-white/10` (too transparent in light mode) |
| `slate-900` (#0F172A) for body text | `slate-400` (#94A3B8) for body text |
| `slate-600` (#475569) minimum for muted text | gray-400 or lighter |
| `border-gray-200` in light mode | `border-white/10` (invisible) |

### Layout & Spacing

| Do | Don't |
|----|-------|
| Account for fixed navbar height in content padding | Let content hide behind fixed elements |
| Use consistent `max-w-6xl` or `max-w-7xl` | Mix different container widths |

## Pre-Delivery Checklist

### Visual Quality
- [ ] No emojis used as icons (use SVG)
- [ ] All icons from consistent icon set
- [ ] Hover states don't cause layout shift
- [ ] Use semantic theme colors (`bg-primary`) not raw values

### Interaction
- [ ] All clickable elements have `cursor-pointer`
- [ ] Hover states provide clear visual feedback
- [ ] Transitions are smooth (150-300ms)
- [ ] Focus states visible for keyboard navigation

### Light/Dark Mode
- [ ] Light mode text has sufficient contrast (4.5:1 minimum)
- [ ] Glass/transparent elements visible in light mode
- [ ] Borders visible in both modes

### Layout
- [ ] No content hidden behind fixed navbars
- [ ] Responsive at 375px, 768px, 1024px, 1440px
- [ ] No horizontal scroll on mobile

### Accessibility
- [ ] All images have alt text
- [ ] Form inputs have labels
- [ ] Color is not the only indicator
- [ ] `prefers-reduced-motion` respected
