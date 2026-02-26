# CSS Tips & Techniques Playbook
Last Updated: 2026-02-26

## Inspired by Sajid's Design Videos | For Khanect OMNI Hospital SaaS

---

## 1. Executive Summary

### CSS for Maintainable Hospital UIs

Khanect OMNI is a multi-tenant Hospital Management SaaS requiring a **minimal monochromatic design system** that prioritizes:
- **Clarity**: Medical data must be instantly scannable
- **Accessibility**: WCAG AA compliance for healthcare professionals
- **Maintainability**: Scalable CSS architecture across 4 personas (Admin, Provider, Fulfillment, Facilities)
- **Performance**: Sub-100ms interactions for time-critical workflows

This playbook synthesizes CSS techniques from Sajid's videos ("Design & CSS Tips", "The Only CSS Layout Guide You'll Ever Need", "23 Hacks about Building Websites", "5 Modern Features That Make CSS Easy") adapted for Khanect OMNI's minimal monochromatic aesthetic.

**Key Principles Applied:**
1. **Semantic CSS Custom Properties** - Design tokens for consistent theming
2. **Modern CSS Layouts** - Grid/Flexbox over float/position hacks
3. **Subtle Animations** - Purposeful motion, not decoration
4. **Component-First Thinking** - Reusable, encapsulated styles

---

## 2. Core CSS Tips from Sajid

### 2.1 Better Shadows (Cards, Elevations)

**Sajid's Technique:** Layered shadows for realistic depth instead of single harsh shadows.

**Why It Matters for Hospital UIs:**
- Patient cards need subtle elevation without distraction
- Layered shadows create natural depth hierarchy
- Reduces eye strain during long shifts

**The Technique:**
```css
/* ❌ Single harsh shadow */
.card-bad {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}

/* ✅ Layered subtle shadows - Sajid's approach */
.card-good {
  box-shadow: 
    0 1px 2px rgba(0, 0, 0, 0.02),
    0 4px 8px rgba(0, 0, 0, 0.03),
    0 12px 24px rgba(0, 0, 0, 0.04);
}
```

**Visual Hierarchy Principle:**
- Small close shadow (simulates contact with surface)
- Medium mid shadow (creates lift)
- Large diffuse shadow (simulates ambient light)

### 2.2 CSS Custom Properties (Variables)

**Sajid's Video:** "5 Modern Features That Make CSS Easy"

**Core Concept:** Define once, use everywhere, change globally.

**Hospital SaaS Application:**
```css
:root {
  /* Semantic color tokens - Sajid's recommendation */
  --color-background: #fafafa;
  --color-surface: #ffffff;
  --color-elevated: #f4f4f5;
  --color-border: #e4e4e7;
  --color-text-primary: #18181b;
  --color-text-secondary: #71717a;
  --color-text-tertiary: #a1a1aa;
  --color-accent: #64748b;
  --color-critical: #ef4444;
  
  /* Spacing scale */
  --space-xs: 0.25rem;   /* 4px */
  --space-sm: 0.5rem;    /* 8px */
  --space-md: 1rem;      /* 16px */
  --space-lg: 1.5rem;    /* 24px */
  --space-xl: 2rem;      /* 32px */
  --space-2xl: 3rem;     /* 48px */
  
  /* Typography scale */
  --font-size-xs: 0.75rem;    /* 12px */
  --font-size-sm: 0.875rem;   /* 14px */
  --font-size-base: 1rem;     /* 16px */
  --font-size-lg: 1.125rem;   /* 18px */
  --font-size-xl: 1.25rem;    /* 20px */
  --font-size-2xl: 1.5rem;    /* 24px */
  
  /* Shadows - Layered approach */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.02);
  --shadow-md: 
    0 1px 2px rgba(0, 0, 0, 0.02),
    0 4px 8px rgba(0, 0, 0, 0.03);
  --shadow-lg: 
    0 1px 2px rgba(0, 0, 0, 0.02),
    0 4px 8px rgba(0, 0, 0, 0.03),
    0 12px 24px rgba(0, 0, 0, 0.04);
  
  /* Border radius - Consistent rounding */
  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;
  --radius-full: 9999px;
  
  /* Transitions */
  --transition-fast: 150ms ease;
  --transition-base: 200ms ease;
  --transition-slow: 300ms ease;
}
```

### 2.3 CSS Nesting

**Sajid's Video:** "5 Modern Features That Make CSS Easy"

**Native CSS Nesting** (No preprocessor needed in modern browsers):
```css
/* Traditional approach - flat and repetitive */
.card { }
.card:hover { }
.card .card-header { }
.card .card-header h3 { }

/* Sajid's nested approach - organized and readable */
.card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  
  &:hover {
    box-shadow: var(--shadow-md);
  }
  
  & .card-header {
    padding: var(--space-md);
    border-bottom: 1px solid var(--color-border);
    
    & h3 {
      font-size: var(--font-size-lg);
      font-weight: 600;
      color: var(--color-text-primary);
    }
  }
  
  & .card-body {
    padding: var(--space-md);
  }
}
```

**Khanect OMNI Benefit:** Cleaner component styles in `globals.css` utility layers.

### 2.4 CSS :has() Pseudo-class

**Sajid's Video:** "5 Modern Features That Make CSS Easy"

**The "Parent Selector"** - Style parents based on children:

```css
/* Style a form group when it contains an invalid input */
.form-group:has(input:invalid) {
  border-left: 2px solid var(--color-critical);
}

/* Style a card when it has a critical priority badge */
.patient-card:has(.priority-critical) {
  box-shadow: inset 3px 0 0 var(--color-critical);
}

/* Table row hover with selected state */
.table-row:has(input:checked) {
  background-color: var(--color-elevated);
}
```

**Hospital SaaS Use Cases:**
- Highlight patient rows with critical conditions
- Style form sections with validation errors
- Conditional sidebar states based on content

### 2.5 CSS :is() and :where() Pseudo-classes

**Sajid's Video:** "5 Modern Features That Make CSS Easy"

**Reduce Repetition in Selectors:**

```css
/* ❌ Repetitive */
h1, h2, h3, h4, h5, h6 {
  color: var(--color-text-primary);
  font-weight: 600;
}

/* ✅ Cleaner with :is() */
:is(h1, h2, h3, h4, h5, h6) {
  color: var(--color-text-primary);
  font-weight: 600;
}

/* Multiple element types */
:is(h1, h2, h3, .heading) span {
  color: var(--color-accent);
}

/* :where() - Same as :is() but with 0 specificity */
:where(.sidebar, .panel, .drawer) a {
  text-decoration: none;
}
/* Easy to override later without fighting specificity */
```

### 2.6 CSS Grid for Layouts

**Sajid's Video:** "The Only CSS Layout Guide You'll Ever Need"

**Responsive Grid Without Media Queries:**

```css
/* Auto-fit grid - cards wrap automatically */
.patient-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: var(--space-lg);
}

/* Dashboard bento layout */
.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-lg);
  
  & .stats-card {
    grid-column: span 1;
  }
  
  & .chart-card {
    grid-column: span 2;
    grid-row: span 2;
  }
  
  & .full-width {
    grid-column: 1 / -1;
  }
}

/* Sidebar + Content layout */
.app-layout {
  display: grid;
  grid-template-columns: 260px 1fr;
  grid-template-rows: 64px 1fr;
  grid-template-areas:
    "sidebar header"
    "sidebar main";
  min-height: 100vh;
}
```

### 2.7 CSS Container Queries

**Sajid's Video:** "5 Modern Features That Make CSS Easy"

**Component-Based Responsive Design** (Alternative to viewport media queries):

```css
/* Define a container */
.card-container {
  container-type: inline-size;
  container-name: patient-card;
}

/* Style based on container width, not viewport */
@container patient-card (max-width: 400px) {
  .patient-card {
    flex-direction: column;
    
    & .patient-avatar {
      width: 48px;
      height: 48px;
    }
  }
}

@container patient-card (min-width: 600px) {
  .patient-card {
    display: grid;
    grid-template-columns: auto 1fr auto;
    gap: var(--space-lg);
  }
}
```

**Hospital SaaS Use Case:** Patient cards that adapt to their container (sidebar vs. main content) rather than viewport size.

### 2.8 Subtle Animations & Transitions

**Sajid's Video:** "Design & CSS Tips"

**Principles:**
1. Purposeful motion (guide attention, show state change)
2. Fast enough to not delay (150-300ms)
3. Smooth easing (ease-out for entry, ease-in for exit)

```css
/* Smooth state transitions */
.interactive-element {
  transition: 
    transform var(--transition-fast),
    box-shadow var(--transition-fast),
    background-color var(--transition-fast);
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: var(--shadow-md);
  }
  
  &:active {
    transform: translateY(0);
    transition-duration: 50ms; /* Faster on press */
  }
}

/* Page transitions */
.page-transition {
  animation: fadeIn 300ms ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Staggered list animations */
.stagger-list > * {
  animation: slideIn 300ms ease-out backwards;
  
  &:nth-child(1) { animation-delay: 0ms; }
  &:nth-child(2) { animation-delay: 50ms; }
  &:nth-child(3) { animation-delay: 100ms; }
  &:nth-child(4) { animation-delay: 150ms; }
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateX(-10px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}
```

### 2.9 Dynamic Sizes (clamp, min, max)

**Sajid's Video:** "Design & CSS Tips"

**Fluid Typography and Spacing:**

```css
/* Fluid typography - scales between min and max */
h1 {
  font-size: clamp(1.5rem, 4vw + 1rem, 2.5rem);
  /* min: 24px, preferred: 4vw + 16px, max: 40px */
}

/* Container with max-width but responsive padding */
.container {
  width: min(1200px, 100% - 2rem);
  margin-inline: auto;
}

/* Sidebar that collapses on small screens */
.sidebar {
  width: clamp(200px, 25vw, 280px);
}

/* Spacing that adapts */
.section {
  padding: clamp(1rem, 5vw, 3rem);
}
```

### 2.10 Better Lists (Styling UL/OL)

**Sajid's Technique:** Custom list styling without removing semantics.

```css
/* Styled medical history list */
.medical-history {
  list-style: none;
  padding: 0;
  
  & li {
    position: relative;
    padding-left: var(--space-lg);
    padding-bottom: var(--space-md);
    border-left: 2px solid var(--color-border);
    
    &::before {
      content: "";
      position: absolute;
      left: -5px;
      top: 6px;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--color-accent);
    }
    
    &:last-child {
      border-left-color: transparent;
    }
  }
  
  & .date {
    font-size: var(--font-size-sm);
    color: var(--color-text-secondary);
  }
  
  & .event {
    color: var(--color-text-primary);
    font-weight: 500;
  }
}
```

---

## 3. Technical Implementation

### 3.1 Code Snippets from Sajid's Videos

**From "Design & CSS Tips" Video:**

```css
/* Smooth gradient borders */
.gradient-border {
  position: relative;
  background: white;
  border-radius: 12px;
  
  &::before {
    content: "";
    position: absolute;
    inset: 0;
    padding: 1px;
    border-radius: inherit;
    background: linear-gradient(135deg, #e4e4e7, #a1a1aa);
    -webkit-mask: 
      linear-gradient(#fff 0 0) content-box,
      linear-gradient(#fff 0 0);
    mask-composite: exclude;
    pointer-events: none;
  }
}

/* Glassmorphism (subtle for hospital UI) */
.glass {
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.5);
}

/* Text gradient (for accent headers) */
.text-gradient {
  background: linear-gradient(135deg, #18181b, #64748b);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
```

### 3.2 Tailwind Equivalents

Since Khanect OMNI uses Tailwind CSS v4, here are the Tailwind equivalents:

| Sajid's CSS | Tailwind Equivalent |
|-------------|---------------------|
| `box-shadow: layered...` | `shadow-sm` / `shadow-md` / `shadow-lg` (custom config) |
| `transition: 200ms ease` | `transition-all duration-200` |
| `&:hover { transform: translateY(-2px) }` | `hover:-translate-y-0.5 transition-transform` |
| `clamp(1rem, 5vw, 3rem)` | Custom: `p-[clamp(1rem,5vw,3rem)]` |
| `display: grid; gap: 1rem` | `grid gap-4` |
| `grid-template-columns: repeat(auto-fit, minmax(300px, 1fr))` | `grid-cols-[repeat(auto-fit,minmax(300px,1fr))]` |
| `backdrop-filter: blur(10px)` | `backdrop-blur-md` |
| `position: relative; inset: 0` | `relative inset-0` |

**Tailwind Custom Configuration for Sajid's Techniques:**

```javascript
// tailwind.config.ts (if using v3)
// For v4, use CSS @theme block

export default {
  theme: {
    extend: {
      boxShadow: {
        // Sajid's layered shadows
        'card': '0 1px 2px rgba(0,0,0,0.02), 0 4px 8px rgba(0,0,0,0.03), 0 12px 24px rgba(0,0,0,0.04)',
        'elevation': '0 2px 4px rgba(0,0,0,0.02), 0 8px 16px rgba(0,0,0,0.03), 0 16px 32px rgba(0,0,0,0.04)',
      },
      transitionTimingFunction: {
        // Sajid's smooth easing
        'smooth': 'cubic-bezier(0.4, 0, 0.2, 1)',
        'bounce': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
      animation: {
        'fade-in': 'fadeIn 300ms ease-out',
        'slide-up': 'slideUp 300ms ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
}
```

**For Tailwind v4 (Khanect OMNI's version):**
```css
/* In globals.css */
@theme inline {
  /* ... existing tokens ... */
  
  /* Sajid's layered shadows */
  --shadow-card: 0 1px 2px rgba(0,0,0,0.02), 0 4px 8px rgba(0,0,0,0.03), 0 12px 24px rgba(0,0,0,0.04);
  --shadow-elevation: 0 2px 4px rgba(0,0,0,0.02), 0 8px 16px rgba(0,0,0,0.03), 0 16px 32px rgba(0,0,0,0.04);
  
  /* Animation timing */
  --ease-smooth: cubic-bezier(0.4, 0, 0.2, 1);
  --ease-bounce: cubic-bezier(0.34, 1.56, 0.64, 1);
  --ease-dramatic: cubic-bezier(0.87, 0, 0.13, 1);
}

@layer utilities {
  .shadow-card {
    box-shadow: var(--shadow-card);
  }
  
  .shadow-elevation {
    box-shadow: var(--shadow-elevation);
  }
  
  .ease-smooth {
    transition-timing-function: var(--ease-smooth);
  }
}
```

### 3.3 Custom Properties Architecture

**Recommended Structure for Khanect OMNI:**

```css
/* ============================================
   DESIGN TOKEN ARCHITECTURE
   Based on Sajid's CSS Custom Properties tips
   ============================================ */

:root {
  /* 1. PRIMITIVE TOKENS - Raw values */
  --color-white: #ffffff;
  --color-black: #000000;
  --color-gray-50: #fafafa;
  --color-gray-100: #f4f4f5;
  --color-gray-200: #e4e4e7;
  --color-gray-300: #d4d4d8;
  --color-gray-400: #a1a1aa;
  --color-gray-500: #71717a;
  --color-gray-600: #52525b;
  --color-gray-700: #3f3f46;
  --color-gray-800: #27272a;
  --color-gray-900: #18181b;
  --color-gray-950: #09090b;
  --color-slate-500: #64748b;
  --color-red-500: #ef4444;
  
  /* 2. SEMANTIC TOKENS - Contextual meaning */
  /* Backgrounds */
  --bg-primary: var(--color-gray-50);
  --bg-secondary: var(--color-gray-100);
  --bg-tertiary: var(--color-white);
  --bg-elevated: var(--color-white);
  --bg-overlay: rgba(0, 0, 0, 0.5);
  
  /* Text */
  --text-primary: var(--color-gray-900);
  --text-secondary: var(--color-gray-500);
  --text-tertiary: var(--color-gray-400);
  --text-inverse: var(--color-white);
  
  /* Border */
  --border-subtle: var(--color-gray-200);
  --border-default: var(--color-gray-300);
  --border-strong: var(--color-gray-400);
  
  /* Accent */
  --accent-primary: var(--color-slate-500);
  --accent-critical: var(--color-red-500);
  
  /* 3. COMPONENT TOKENS - Specific UI elements */
  /* Card */
  --card-bg: var(--bg-elevated);
  --card-border: var(--border-subtle);
  --card-radius: 12px;
  --card-shadow: var(--shadow-card);
  
  /* Button */
  --btn-primary-bg: var(--color-gray-900);
  --btn-primary-text: var(--color-white);
  --btn-secondary-bg: var(--color-gray-100);
  --btn-secondary-text: var(--color-gray-900);
  --btn-radius: 8px;
  
  /* Input */
  --input-bg: var(--color-white);
  --input-border: var(--border-subtle);
  --input-border-focus: var(--color-gray-400);
  --input-radius: 8px;
  
  /* Sidebar */
  --sidebar-bg: var(--color-gray-950);
  --sidebar-text: var(--color-gray-50);
  --sidebar-width: 260px;
  
  /* 4. EFFECT TOKENS */
  --shadow-card: 0 1px 2px rgba(0,0,0,0.02), 0 4px 8px rgba(0,0,0,0.03), 0 12px 24px rgba(0,0,0,0.04);
  --shadow-elevation: 0 2px 4px rgba(0,0,0,0.02), 0 8px 16px rgba(0,0,0,0.03), 0 16px 32px rgba(0,0,0,0.04);
  --shadow-floating: 0 4px 6px rgba(0,0,0,0.03), 0 12px 24px rgba(0,0,0,0.04), 0 24px 48px rgba(0,0,0,0.05);
  
  /* 5. ANIMATION TOKENS */
  --duration-fast: 150ms;
  --duration-base: 200ms;
  --duration-slow: 300ms;
  --ease-smooth: cubic-bezier(0.4, 0, 0.2, 1);
  --ease-bounce: cubic-bezier(0.34, 1.56, 0.64, 1);
  --ease-dramatic: cubic-bezier(0.87, 0, 0.13, 1);
}
```

---

## 4. Hospital SaaS Application

### 4.1 Card Styling

**Patient Card Component** (Applying Sajid's Techniques):

```css
/* patient-card.css */
.patient-card {
  /* Layout */
  display: flex;
  align-items: flex-start;
  gap: var(--space-md);
  padding: var(--space-lg);
  
  /* Visual - Sajid's layered shadows */
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: var(--card-radius);
  box-shadow: var(--shadow-card);
  
  /* Interactions - Sajid's smooth transitions */
  transition: 
    transform var(--duration-fast) var(--ease-smooth),
    box-shadow var(--duration-fast) var(--ease-smooth);
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: var(--shadow-elevation);
  }
  
  /* Priority indicators - thin left border */
  &[data-priority="critical"] {
    border-left: 3px solid var(--accent-critical);
  }
  
  &[data-priority="high"] {
    border-left: 3px solid var(--color-gray-400);
  }
  
  &[data-priority="normal"] {
    border-left: 3px solid var(--border-subtle);
  }
  
  /* Avatar */
  & .patient-avatar {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    object-fit: cover;
    border: 2px solid var(--border-subtle);
  }
  
  /* Content */
  & .patient-info {
    flex: 1;
    min-width: 0; /* Prevents flex overflow */
  }
  
  & .patient-name {
    font-size: var(--font-size-base);
    font-weight: 600;
    color: var(--text-primary);
    margin-bottom: var(--space-xs);
  }
  
  & .patient-meta {
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
  }
  
  /* Status badge */
  & .status-badge {
    padding: var(--space-xs) var(--space-sm);
    font-size: var(--font-size-xs);
    font-weight: 500;
    border-radius: var(--radius-full);
    background: var(--bg-secondary);
    color: var(--text-secondary);
  }
}
```

**Tailwind Implementation:**
```tsx
// PatientCard.tsx
export function PatientCard({ patient }: { patient: Patient }) {
  return (
    <div 
      className="flex items-start gap-4 p-6 bg-white border border-zinc-200 rounded-xl 
                 shadow-[0_1px_2px_rgba(0,0,0,0.02),0_4px_8px_rgba(0,0,0,0.03),0_12px_24px_rgba(0,0,0,0.04)]
                 hover:-translate-y-0.5 hover:shadow-[0_2px_4px_rgba(0,0,0,0.02),0_8px_16px_rgba(0,0,0,0.03),0_16px_32px_rgba(0,0,0,0.04)]
                 transition-all duration-150 ease-[cubic-bezier(0.4,0,0.2,1)]
                 data-[priority=critical]:border-l-[3px] data-[priority=critical]:border-l-red-500
                 data-[priority=high]:border-l-[3px] data-[priority=high]:border-l-zinc-400
                 data-[priority=normal]:border-l-[3px] data-[priority=normal]:border-l-zinc-200"
      data-priority={patient.priority}
    >
      <img 
        src={patient.avatar} 
        alt={patient.name}
        className="w-12 h-12 rounded-full object-cover border-2 border-zinc-200"
      />
      <div className="flex-1 min-w-0">
        <h4 className="text-base font-semibold text-zinc-900 mb-1">{patient.name}</h4>
        <p className="text-sm text-zinc-500">{patient.id} • {patient.department}</p>
      </div>
      <span className="px-2 py-1 text-xs font-medium rounded-full bg-zinc-100 text-zinc-600">
        {patient.status}
      </span>
    </div>
  );
}
```

### 4.2 Form Inputs

**Medical Form Input Styling:**

```css
/* form-inputs.css */
.form-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
  
  /* Highlight when invalid (using :has()) */
  &:has(input:invalid:not(:placeholder-shown)) {
    & .form-label {
      color: var(--accent-critical);
    }
    
    & input {
      border-color: var(--accent-critical);
      background-color: rgba(239, 68, 68, 0.05);
    }
  }
  
  /* Success state */
  &:has(input:valid:not(:placeholder-shown)) {
    & input {
      border-color: var(--color-gray-400);
    }
  }
}

.form-label {
  font-size: var(--font-size-sm);
  font-weight: 500;
  color: var(--text-secondary);
  transition: color var(--duration-fast);
}

.form-input {
  padding: var(--space-sm) var(--space-md);
  font-size: var(--font-size-base);
  color: var(--text-primary);
  background: var(--input-bg);
  border: 1px solid var(--input-border);
  border-radius: var(--input-radius);
  
  /* Sajid's smooth transitions */
  transition: 
    border-color var(--duration-fast),
    box-shadow var(--duration-fast),
    background-color var(--duration-fast);
  
  &:hover {
    border-color: var(--color-gray-400);
  }
  
  &:focus {
    outline: none;
    border-color: var(--color-gray-600);
    box-shadow: 0 0 0 3px rgba(100, 116, 139, 0.1);
  }
  
  &::placeholder {
    color: var(--text-tertiary);
  }
  
  &:disabled {
    background: var(--bg-secondary);
    color: var(--text-tertiary);
    cursor: not-allowed;
  }
}

/* Icon input */
.input-with-icon {
  position: relative;
  
  & .input-icon {
    position: absolute;
    left: var(--space-md);
    top: 50%;
    transform: translateY(-50%);
    color: var(--text-tertiary);
    pointer-events: none;
  }
  
  & input {
    padding-left: calc(var(--space-md) * 2 + 16px);
  }
}
```

### 4.3 Tables

**Medical Records Table:**

```css
/* tables.css */
.data-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  
  & th,
  & td {
    padding: var(--space-md) var(--space-lg);
    text-align: left;
    border-bottom: 1px solid var(--border-subtle);
  }
  
  & th {
    font-size: var(--font-size-xs);
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text-secondary);
    background: var(--bg-secondary);
  }
  
  & tbody tr {
    transition: background-color var(--duration-fast);
    
    &:hover {
      background: var(--bg-secondary);
    }
    
    /* Selected state */
    &:has(input:checked) {
      background: rgba(100, 116, 139, 0.08);
    }
  }
  
  & td {
    font-size: var(--font-size-sm);
    color: var(--text-primary);
  }
  
  /* Sticky header */
  & thead th {
    position: sticky;
    top: 0;
    z-index: 10;
  }
  
  /* First/last column padding adjustments */
  & th:first-child,
  & td:first-child {
    padding-left: var(--space-xl);
  }
  
  & th:last-child,
  & td:last-child {
    padding-right: var(--space-xl);
  }
}
```

### 4.4 Sidebar

**Collapsible Sidebar:**

```css
/* sidebar.css */
.sidebar {
  /* Layout */
  position: fixed;
  left: 0;
  top: 0;
  height: 100vh;
  width: var(--sidebar-width);
  
  /* Visual */
  background: var(--sidebar-bg);
  color: var(--sidebar-text);
  
  /* Scroll behavior */
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: var(--color-gray-700) transparent;
  
  /* Sajid's smooth transitions */
  transition: width var(--duration-slow) var(--ease-dramatic);
  
  /* Collapsed state */
  &[data-collapsed="true"] {
    width: 72px;
    
    & .nav-text,
    & .section-title {
      opacity: 0;
      pointer-events: none;
    }
  }
}

/* Navigation items */
.nav-item {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  padding: var(--space-sm) var(--space-md);
  margin: var(--space-xs) var(--space-sm);
  border-radius: var(--radius-md);
  color: var(--color-gray-400);
  
  transition: 
    background-color var(--duration-fast),
    color var(--duration-fast);
  
  &:hover {
    background: var(--color-gray-800);
    color: var(--color-white);
  }
  
  &[aria-current="page"] {
    background: var(--color-gray-800);
    color: var(--color-white);
    
    /* Active indicator */
    position: relative;
    
    &::before {
      content: "";
      position: absolute;
      left: calc(-1 * var(--space-sm));
      top: 50%;
      transform: translateY(-50%);
      width: 3px;
      height: 20px;
      background: var(--accent-primary);
      border-radius: 0 2px 2px 0;
    }
  }
  
  & .nav-icon {
    width: 20px;
    height: 20px;
    flex-shrink: 0;
  }
  
  & .nav-text {
    font-size: var(--font-size-sm);
    font-weight: 500;
    white-space: nowrap;
    transition: opacity var(--duration-fast);
  }
}
```

### 4.5 Buttons

**Button System:**

```css
/* buttons.css */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-sm);
  padding: var(--space-sm) var(--space-md);
  font-size: var(--font-size-sm);
  font-weight: 500;
  border-radius: var(--btn-radius);
  border: none;
  cursor: pointer;
  
  /* Sajid's smooth transitions */
  transition: 
    transform var(--duration-fast),
    box-shadow var(--duration-fast),
    background-color var(--duration-fast);
  
  &:hover {
    transform: translateY(-1px);
  }
  
  &:active {
    transform: translateY(0);
    transition-duration: 50ms;
  }
  
  &:focus-visible {
    outline: 2px solid var(--accent-primary);
    outline-offset: 2px;
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none;
  }
}

/* Variants */
.btn-primary {
  background: var(--btn-primary-bg);
  color: var(--btn-primary-text);
  box-shadow: var(--shadow-sm);
  
  &:hover {
    background: var(--color-gray-800);
    box-shadow: var(--shadow-md);
  }
}

.btn-secondary {
  background: var(--btn-secondary-bg);
  color: var(--btn-secondary-text);
  border: 1px solid var(--border-subtle);
  
  &:hover {
    background: var(--color-gray-200);
    border-color: var(--color-gray-300);
  }
}

.btn-ghost {
  background: transparent;
  color: var(--text-secondary);
  
  &:hover {
    background: var(--bg-secondary);
    color: var(--text-primary);
  }
}

.btn-critical {
  background: var(--accent-critical);
  color: var(--color-white);
  
  &:hover {
    background: #dc2626;
    box-shadow: 0 0 0 4px rgba(239, 68, 68, 0.2);
  }
}

/* Sizes */
.btn-sm {
  padding: var(--space-xs) var(--space-sm);
  font-size: var(--font-size-xs);
}

.btn-lg {
  padding: var(--space-md) var(--space-lg);
  font-size: var(--font-size-base);
}
```

---

## 5. Design Specs

### 5.1 Visual Hierarchy Chart

| Level | Usage | Font Size | Font Weight | Color | Letter Spacing |
|-------|-------|-----------|-------------|-------|----------------|
| H1 | Page titles | 24px | 600 | text-primary | -0.02em |
| H2 | Section headers | 20px | 600 | text-primary | -0.01em |
| H3 | Card titles | 18px | 600 | text-primary | -0.01em |
| H4 | Subsection | 16px | 600 | text-primary | 0 |
| Body | Main content | 14px | 400 | text-primary | 0 |
| Caption | Labels, metadata | 12px | 500 | text-secondary | 0.01em |
| Overline | Categories | 11px | 600 | text-tertiary | 0.05em |

### 5.2 Spacing System

| Token | Value | Usage |
|-------|-------|-------|
| --space-xs | 4px | Icon gaps, tight padding |
| --space-sm | 8px | Internal component spacing |
| --space-md | 16px | Standard padding, gaps |
| --space-lg | 24px | Card padding, section gaps |
| --space-xl | 32px | Page sections |
| --space-2xl | 48px | Major page divisions |

### 5.3 Elevation Levels

| Level | Shadow | Usage |
|-------|--------|-------|
| 0 | none | Flat elements, inputs |
| 1 | shadow-sm | Resting cards |
| 2 | shadow-card | Elevated cards, dropdowns |
| 3 | shadow-elevation | Modals, popovers |
| 4 | shadow-floating | Toasts, floating buttons |

### 5.4 Animation Timing Reference

| Duration | Use Case |
|----------|----------|
| 100ms | Micro-interactions (button press) |
| 150ms | Hover states, quick feedback |
| 200ms | Standard transitions |
| 300ms | Page transitions, modals |
| 400ms | Complex animations |

| Easing | Use Case |
|--------|----------|
| ease-smooth | General transitions |
| ease-out | Entering elements |
| ease-in | Exiting elements |
| ease-bounce | Playful interactions |
| ease-dramatic | Sidebar, major transitions |

---

## 6. Implementation Checklist

### 6.1 Setup Phase

- [ ] Audit existing CSS for hardcoded values
- [ ] Migrate to CSS Custom Properties architecture
- [ ] Set up layered shadow utilities
- [ ] Configure smooth transition defaults
- [ ] Implement semantic color tokens

### 6.2 Component Phase

- [ ] Patient Card with priority indicators
- [ ] Form inputs with validation states
- [ ] Data table with sticky headers
- [ ] Sidebar with collapse animation
- [ ] Button system with variants

### 6.3 Polish Phase

- [ ] Add hover lift effects to cards
- [ ] Implement staggered list animations
- [ ] Add focus-visible outlines
- [ ] Test reduced-motion preferences
- [ ] Verify keyboard navigation

### 6.4 Performance Phase

- [ ] Audit for layout shifts
- [ ] Test animation performance (60fps)
- [ ] Optimize critical CSS
- [ ] Verify no animation on prefers-reduced-motion

---

## 7. Action Steps

### Immediate (Week 1)

1. **Refactor globals.css**
   - Add Sajid's layered shadow utilities
   - Implement semantic token structure
   - Add animation timing utilities

2. **Update Card Components**
   - Apply hover-lift effect
   - Implement layered shadows
   - Add smooth transitions

### Short-term (Week 2-3)

3. **Form Input Enhancement**
   - Add :has() validation states
   - Implement focus animations
   - Add icon input pattern

4. **Table Improvements**
   - Add row hover effects
   - Implement sticky headers
   - Add selection states

### Long-term (Month 2)

5. **Advanced Features**
   - Container queries for responsive cards
   - View transitions for page changes
   - CSS scroll-driven animations

6. **Accessibility Audit**
   - Verify reduced-motion support
   - Test high-contrast mode
   - Validate focus indicators

---

## 8. Common Mistakes

### 8.1 Shadow Mistakes

| ❌ Mistake | ✅ Solution |
|------------|-------------|
| `box-shadow: 0 10px 20px rgba(0,0,0,0.3)` | Use layered shadows for depth |
| Black shadows on dark mode | Adjust opacity or use light shadows |
| Inconsistent shadow values | Use design tokens |
| Heavy shadows everywhere | Reserve elevation for hierarchy |

### 8.2 Animation Mistakes

| ❌ Mistake | ✅ Solution |
|------------|-------------|
| Animating `width`/`height` | Use `transform: scale()` |
| Animating `top`/`left` | Use `transform: translate()` |
| Long transition durations | Keep under 300ms for UI |
| No `prefers-reduced-motion` | Always respect user preference |
| Linear timing functions | Use easing curves |

### 8.3 Layout Mistakes

| ❌ Mistake | ✅ Solution |
|------------|-------------|
| Fixed pixel widths everywhere | Use `clamp()`, `min()`, `max()` |
| Media query breakpoints only | Add container queries |
| Float-based layouts | Use Grid/Flexbox |
| Deep nesting | Keep CSS flat, use BEM or utilities |

### 8.4 Color Mistakes

| ❌ Mistake | ✅ Solution |
|------------|-------------|
| Hardcoded hex values | Use CSS custom properties |
| Pure black (`#000`) | Use `#09090b` for less eye strain |
| Pure white backgrounds | Use `#fafafa` for warmth |
| No dark mode tokens | Define semantic colors |

---

## 9. Before/After

### 9.1 Card Component

**Before (Basic):**
```css
.card {
  background: white;
  border: 1px solid #ccc;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  padding: 16px;
}
```

**After (Sajid's Techniques):**
```css
.card {
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: var(--card-radius);
  box-shadow: var(--shadow-card);
  padding: var(--space-lg);
  
  /* Sajid's smooth interaction */
  transition: 
    transform var(--duration-fast) var(--ease-smooth),
    box-shadow var(--duration-fast) var(--ease-smooth);
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: var(--shadow-elevation);
  }
}
```

### 9.2 Form Input

**Before (Basic):**
```css
input {
  padding: 8px 12px;
  border: 1px solid #ccc;
  border-radius: 4px;
}
input:focus {
  border-color: blue;
  outline: none;
}
```

**After (Enhanced):**
```css
.form-input {
  padding: var(--space-sm) var(--space-md);
  font-size: var(--font-size-base);
  color: var(--text-primary);
  background: var(--input-bg);
  border: 1px solid var(--input-border);
  border-radius: var(--input-radius);
  
  transition: 
    border-color var(--duration-fast),
    box-shadow var(--duration-fast),
    background-color var(--duration-fast);
  
  &:hover {
    border-color: var(--color-gray-400);
  }
  
  &:focus {
    outline: none;
    border-color: var(--color-gray-600);
    box-shadow: 0 0 0 3px rgba(100, 116, 139, 0.1);
  }
}
```

### 9.3 Button

**Before (Basic):**
```css
button {
  padding: 8px 16px;
  background: #333;
  color: white;
  border: none;
  border-radius: 4px;
}
```

**After (Enhanced):**
```css
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-sm);
  padding: var(--space-sm) var(--space-md);
  font-size: var(--font-size-sm);
  font-weight: 500;
  border-radius: var(--btn-radius);
  border: none;
  cursor: pointer;
  
  transition: 
    transform var(--duration-fast),
    box-shadow var(--duration-fast),
    background-color var(--duration-fast);
  
  &:hover {
    transform: translateY(-1px);
  }
  
  &:active {
    transform: translateY(0);
    transition-duration: 50ms;
  }
  
  &:focus-visible {
    outline: 2px solid var(--accent-primary);
    outline-offset: 2px;
  }
}
```

---

## 10. Cross-References

### 10.1 Internal Documentation

| Document | Relevance |
|----------|-----------|
| `AGENTS.md` | Project overview, design system tokens |
| `src/app/globals.css` | Current CSS implementation |
| `.planning/specs/LEFT_SIDEBAR.md` | Sidebar component specs |
| `.planning/specs/CONNECTED_MASTER_DETAIL.md` | Patient card patterns |
| `.planning/specs/SETTINGS_PAGE.md` | Form styling examples |
| `components.json` | shadcn/ui configuration |

### 10.2 External Resources

| Resource | Description |
|----------|-------------|
| [iamsajid.com/css-tricks](https://www.iamsajid.com/css-tricks/) | Sajid's CSS tricks page with CodePen demos |
| [Design & CSS Tips (Video)](https://www.youtube.com/watch?v=xyA-1YBXNB4) | Primary source video |
| [The Only CSS Layout Guide You'll Ever Need](https://www.youtube.com/watch?v=i1FeOOhNnwU) | Layout techniques |
| [5 Modern Features That Make CSS Easy](https://www.youtube.com/watch?v=GrX20XT-IcQ) | Modern CSS features |
| [23 Hacks about Building Websites](https://www.youtube.com/watch?v=AmY3db_Qs94) | General web dev tips |
| [Mobbin](https://www.mobbin.com/) | Design reference (mentioned by Sajid) |

### 10.3 Browser Support

| Feature | Chrome | Firefox | Safari | Notes |
|---------|--------|---------|--------|-------|
| CSS Nesting | 120+ | 117+ | 16.5+ | Native support |
| :has() | 105+ | 121+ | 15.4+ | Use with care |
| :is(), :where() | 88+ | 78+ | 14+ | Well supported |
| Container Queries | 105+ | 110+ | 16+ | Progressive enhancement |
| CSS Layers | 99+ | 97+ | 15.4+ | Good support |
| @property | 85+ | 128+ | 16.4+ | For typed properties |

### 10.4 Related Files in Khanect OMNI

```
src/
├── app/
│   └── globals.css              # Main CSS file (update target)
├── components/
│   ├── ui/                      # shadcn/ui components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── input.tsx
│   │   └── table.tsx
│   ├── dashboard/
│   │   ├── PatientList.tsx      # Patient cards
│   │   └── StatsCard.tsx        # Stats widgets
│   └── layout/
│       ├── Sidebar.tsx          # Navigation
│       └── AppShell.tsx         # Layout wrapper
```

---

## Appendix: Quick Reference Card

### Shadow Presets
```css
--shadow-sm: 0 1px 2px rgba(0,0,0,0.02);
--shadow-md: 0 1px 2px rgba(0,0,0,0.02), 0 4px 8px rgba(0,0,0,0.03);
--shadow-lg: 0 1px 2px rgba(0,0,0,0.02), 0 4px 8px rgba(0,0,0,0.03), 0 12px 24px rgba(0,0,0,0.04);
```

### Transition Presets
```css
--transition-fast: 150ms cubic-bezier(0.4, 0, 0.2, 1);
--transition-base: 200ms cubic-bezier(0.4, 0, 0.2, 1);
--transition-slow: 300ms cubic-bezier(0.4, 0, 0.2, 1);
```

### Color Tokens
```css
--color-text-primary: #18181b;
--color-text-secondary: #71717a;
--color-border: #e4e4e7;
--color-accent: #64748b;
--color-critical: #ef4444;
```

### Hover Lift Pattern
```css
.card {
  transition: transform 200ms ease, box-shadow 200ms ease;
}
.card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
}
```

---

*Document Version: 1.0*
*Based on Sajid's YouTube videos and Khanect OMNI design system*
*Last Updated: February 2026*

