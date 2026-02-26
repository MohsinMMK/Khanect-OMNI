# Implementation Checklist
Last Updated: 2026-02-26

## Khanect OMNI Design System

> **Purpose:** Prioritized action items for implementing the design system. Organized by priority (P0-P2) and component area.

---

## 2026-02-14 Progress Snapshot

- [x] Added runtime color theme system (`slate`, `warm`, `cool`, `sage`, `rose`)
- [x] Added persistent theme wiring (`app-color-theme`, `data-color-theme`, `color-theme-changed`)
- [x] Extended semantic token normalization across auth, dashboard, provider, facilities, documents, schedule, analytics/statistics
- [ ] Finish remaining hardcoded color cleanup backlog (34 matches on current branch)

---

## 🚨 P0 - CRITICAL (Fix Immediately)

### Spacing System
- [ ] **Standardize sidebar width** — Current: 272px. Confirm this is intentional (not 256px 8pt-aligned)
- [ ] **Audit all card gaps** — Ensure 20px (not 16px or 24px) for bento grid
- [ ] **Verify 8pt alignment** — Check all spacing values are divisible by 4

### Color System
- [ ] **Destructive color audit** — Ensure `#ef4444` is ONLY used for life-threatening conditions
- [ ] **Remove red from delete buttons** — Use gray (`--muted-foreground`) instead
- [ ] **Priority border audit** — Verify patient cards use correct priority colors

### Typography
- [ ] **Font loading verification** — Confirm Inter and JetBrains Mono are preloaded
- [ ] **Tabular nums for vitals** — Apply `tabular-nums` to all numeric medical data
- [ ] **Monospace for codes** — Apply `font-mono` to MRNs, ICD-10 codes

### Critical Data Visibility
- [ ] **3-second rule audit** — Verify critical patient data is visible within 3 seconds
- [ ] **Alert animation check** — Critical alerts must have 0ms animation delay

---

## ⚠️ P1 - HIGH PRIORITY (Fix This Sprint)

### CSS/Tailwind Configuration

- [ ] **Create `src/lib/tokens.ts`** — TypeScript token object for type safety
- [x] **Update `globals.css`** — Add all CSS custom properties from `../guides/DESIGN_TOKENS_REFERENCE.md`
- [x] **Tailwind v4 @theme block** — Configure custom spacing, colors, typography
- [x] **Dark mode tokens** — Verify all tokens have dark mode equivalents
- [x] **Runtime color themes** — Implement `data-color-theme` variants and persistence

```css
/* Add to globals.css */
:root {
  /* Copy all tokens from ../guides/DESIGN_TOKENS_REFERENCE.md */
}

.dark {
  /* Dark mode overrides */
}

@theme inline {
  /* Map tokens to Tailwind classes */
}
```

### Component Standardization

#### Patient Card Component
- [ ] **Standardize card height** — 242px (matches bento grid row height)
- [ ] **Priority border implementation** — Use left border, not background color
  - Critical: `border-l-2 border-l-[var(--destructive)]`
  - High: `border-l-2 border-l-[var(--priority-high)]`
  - Medium: `border-l-2 border-l-[var(--priority-medium)]`
  - Low: `border-l-2 border-l-[var(--priority-low)]`
- [ ] **Typography audit** — Patient name: text-base (14px), Vitals: tabular-nums
- [ ] **Spacing audit** — Card padding: 16px, internal gaps: 8px or 16px

#### Sidebar Component
- [ ] **GSAP animation values** — 0.8s duration, circ.out easing
- [ ] **Collapsed width** — 64px (not 72px or 80px)
- [ ] **Expanded width** — 272px (current implementation)
- [ ] **Navigation item height** — 40px (5 × 8pt)
- [ ] **Icon sizing** — 20px for collapsed, 16px inline with text

#### Stats Cards (Bento Grid)
- [ ] **Row height** — 242px
- [ ] **Gap between cards** — 20px
- [ ] **Internal padding** — 24px
- [ ] **Chart colors** — Use grayscale only (zinc-400, zinc-300, zinc-200)
- [ ] **Corner radius** — 12px (rounded-xl)

### Animation Implementation

- [ ] **Framer Motion defaults** — Update to use token values
```typescript
export const transitions = {
  fast: { duration: 0.2, ease: [0, 0, 0.2, 1] },
  normal: { duration: 0.3, ease: [0.4, 0, 0.2, 1] },
  slow: { duration: 0.4, ease: [0.4, 0, 0.2, 1] },
};
```
- [ ] **prefers-reduced-motion** — Wrap all animations
- [ ] **Critical alert rule** — 0ms duration for life-threatening alerts
- [ ] **Performance audit** — Only animate transform/opacity

### Accessibility

- [ ] **WCAG AA contrast audit** — All text must be 4.5:1 minimum
- [ ] **Focus indicators** — Visible 2px ring on all interactive elements
- [ ] **Color independence** — Never use color alone to convey information
- [ ] **Touch targets** — Minimum 44×44px for mobile
- [ ] **Reduced motion** — Support `prefers-reduced-motion`

---

## 📝 P2 - MEDIUM PRIORITY (Next Sprint)

### Code Organization

- [ ] **Component directory structure** — Organize by Atomic Design
  ```
  src/components/
  ├── atoms/        # Button, Input, Label, Badge
  ├── molecules/    # PatientListItem, StatCard
  ├── organisms/    # PatientCard, Sidebar
  ├── templates/    # DashboardLayout, ProviderLayout
  └── pages/        # Page-specific components
  ```
- [ ] **CVA pattern adoption** — Convert all variant props to cva()
- [ ] **asChild pattern** — Use for polymorphic components
- [ ] **Compound components** — PatientCard → PatientCard.Header, PatientCard.Body

### Cross-Cutting Concerns

- [ ] **Add token comments to all files** — Reference ../guides/DESIGN_TOKENS_REFERENCE.md
- [ ] **Create component storybook** — Document all variants
- [ ] **Visual regression tests** — Prevent design drift
- [ ] **Design system documentation** — Update AGENTS.md with token usage

### Pattern Library

- [ ] **Master-detail pattern** — Connected list + detail panel
- [ ] **Bento grid pattern** — Stats dashboard layout
- [ ] **Timeline pattern** — Calendar + schedule views
- [ ] **Kanban pattern** — Drag-drop board (fulfillment)
- [ ] **Task stream pattern** — Prioritized list (facilities)

---

## 📋 COMPONENT-SPECIFIC CHECKLISTS

### PatientCard
```
□ Uses semantic tokens (not hardcoded colors)
□ Border radius: 12px (rounded-xl)
□ Priority indicator: left border only
□ Typography: Patient name 14px/600, details 13px/400
□ Spacing: p-4 (16px) outer, gap-2 (8px) inner
□ Shadow: shadow-sm on hover
□ Transition: var(--transition-fast)
□ Accessible: role="listitem", proper contrast
```

### Sidebar
```
□ Width: 272px expanded, 64px collapsed
□ Animation: GSAP 0.8s circ.out
□ Background: var(--sidebar) #09090b
□ Text: var(--sidebar-fg) #fafafa
□ Nav item height: 40px
□ Icon size: 20px (collapsed), 16px (expanded)
□ Active indicator: left border or background
□ Collapse button: 40×40px touch target
```

### StatsCard
```
□ Height: 242px (matches bento row)
□ Padding: p-6 (24px)
□ Gap to neighbors: gap-5 (20px)
□ Chart colors: grayscale only
□ Corner radius: rounded-xl (12px)
□ Title: text-h4 (20px/600)
□ Value: text-hero (48px/600) or text-h1 (36px)
□ Subtitle: text-small (13px), muted-foreground
```

### Button
```
□ Height: sm=36px, default=40px, lg=44px
□ Padding: px-4 (16px) horizontal
□ Border radius: rounded-md (8px)
□ Primary: bg-primary, text-primary-foreground
□ Secondary: bg-secondary, text-secondary-foreground
□ Destructive: RESERVED for critical only
□ Focus: ring-2 ring-ring ring-offset-2
□ Hover transition: var(--transition-fast)
```

### Input
```
□ Height: 40px
□ Padding: px-3 (12px)
□ Border: border-input, rounded-md (8px)
□ Focus: ring-2 ring-ring
□ Placeholder: text-muted-foreground
□ Error state: border-destructive, text-destructive
□ Transition: var(--transition-fast)
```

---

## 🎨 THEME IMPLEMENTATION

### Light Mode (Default)
```css
:root {
  --background: #fafafa;
  --foreground: #18181b;
  --card: #ffffff;
  --primary: #18181b;
  --secondary: #f4f4f5;
  --muted: #f4f4f5;
  --accent: #64748b;
  --destructive: #ef4444;
  --border: #e4e4e7;
  --ring: #18181b;
}
```

### Dark Mode
```css
.dark {
  --background: #09090b;
  --foreground: #fafafa;
  --card: #18181b;
  --primary: #fafafa;
  --secondary: #27272a;
  --muted: #27272a;
  --accent: #64748b;
  --destructive: #ef4444;
  --border: #27272a;
  --ring: #d4d4d8;
}
```

---

## 🔍 AUDIT COMMANDS

### Spacing Audit
```bash
# Find non-8pt-aligned values
grep -r "w-\[272px\]\|w-68\|w-70\|w-72" src/
grep -r "gap-4\|gap-6" src/ | grep -v "gap-5"
```

### Color Audit
```bash
# Find hardcoded colors (should use tokens)
grep -r "#3b82f6\|#ef4444\|text-blue-500\|bg-red-500" src/
grep -r "bg-zinc-100\|bg-zinc-200" src/ | grep -v "bg-muted"
```

### Typography Audit
```bash
# Find non-standard font sizes
grep -r "text-\[15px\]\|text-\[17px\]\|text-\[19px\]" src/
grep -r "leading-\[1\.3\]\|leading-\[1\.5\]" src/
```

### Animation Audit
```bash
# Find non-token animations
grep -r "duration-150\|duration-250\|duration-350" src/
grep -r "ease-linear\|ease-in-out" src/ | grep -v "var("
```

---

## ✅ COMPLETION CRITERIA

### P0 Complete When:
- [ ] All sidebar widths are 272px
- [ ] Destructive color only used for critical medical alerts
- [ ] Critical alerts have 0ms animation delay
- [ ] Typography tokens implemented in globals.css

### P1 Complete When:
- [ ] All components use tokens from ../guides/DESIGN_TOKENS_REFERENCE.md
- [ ] Patient cards have correct priority border colors
- [ ] Animations use standardized duration/easing
- [ ] All interactive elements have visible focus states

### P2 Complete When:
- [ ] Components organized by Atomic Design
- [ ] CVA pattern applied to all variant components
- [ ] Storybook documentation complete
- [ ] Visual regression tests passing

---

## 📚 RELATED DOCUMENTS

| Document | Purpose |
|----------|---------|
| `../guides/DESIGN_TOKENS_REFERENCE.md` | All token values |
| `../guides/INTEGRATION_EXAMPLES.md` | How tokens work together |
| `../playbooks/` | Detailed design guidance |
| `.planning/research/` | Source research material |

---

> **Version:** 1.1.0  
> **Last Updated:** 2026-02-14  
> **Estimated P0 Effort:** 2-4 hours  
> **Estimated P1 Effort:** 8-12 hours  
> **Estimated P2 Effort:** 16-24 hours

