# Sajid Animations Playbook
Last Updated: 2026-02-26


> **Ultra-Detailed Research on Purposeful Web Animations**  
> Based on Sajid's YouTube Content (@whosajid / @sajidlearning)  
> **Target Application:** Khanect OMNI - Hospital Management SaaS  
> **Stack:** Next.js 16 | Tailwind CSS v4 | Framer Motion | GSAP

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Core Concepts from Sajid](#2-core-concepts-from-sajid)
3. [Technical Implementation](#3-technical-implementation)
4. [Hospital SaaS Application](#4-hospital-saas-application)
5. [Design Specs](#5-design-specs)
6. [Implementation Checklist](#6-implementation-checklist)
7. [Action Steps](#7-action-steps)
8. [Common Mistakes](#8-common-mistakes)
9. [Before/After](#9-beforeafter)
10. [Cross-References](#10-cross-references)

---

## 1. Executive Summary

### Purposeful Animation in Medical Interfaces

**Key Philosophy:** *"The best animation is the one users barely notice."*

In hospital management systems, animations serve critical functional purposes:

| Purpose | Medical Context Example |
|---------|------------------------|
| **Reduce Anxiety** | Smooth loading states during patient record retrieval |
| **Guide Attention** | Alert pulse for critical patient status changes |
| **Confirm Actions** | Subtle feedback when marking medication as administered |
| **Maintain Context** | Seamless transitions between patient views |
| **Prevent Errors** | Clear state changes for high-stakes actions |

### The Sajid Approach

Sajid's "The Easy Way to Do Web Animations" video (27K+ views) emphasizes:

1. **Animation should be invisible** - Users should feel the effect, not see the technique
2. **Purpose over spectacle** - Every motion must serve a functional goal
3. **Timing is everything** - 200-300ms is the sweet spot for most interactions
4. **Easing makes it natural** - `ease-out` for entering, `ease-in` for exiting

---

## 2. Core Concepts from Sajid

### 2.1 Animation Philosophy

#### The "Invisible Design" Principle

```
❌ WRONG: "Let's add a cool spinning animation!"
✅ RIGHT: "How do we guide the user's eye to the critical alert?"
```

**Sajid's Hierarchy of Animation Purpose:**

1. **Functional** - Clarifies relationships, provides feedback, prevents errors
2. **Navigational** - Shows where elements come from, where they go
3. **Emotional** - Reduces stress, creates confidence (critical in medical UIs)
4. **Aesthetic** - Only if all above are satisfied

#### The Medical Context Rule

> In healthcare interfaces, animation errors can compound stress. A loading spinner that spins too long feels like a system failure. A jarring alert animation increases anxiety.

### 2.2 Timing & Easing Principles

#### The 200-300-500 Rule

| Duration | Use Case | Example in Khanect OMNI |
|----------|----------|------------------------|
| **150-200ms** | Micro-interactions | Button hovers, toggle switches, checkbox feedback |
| **200-300ms** | State changes | Card selection, tab switching, dropdown menus |
| **300-500ms** | Page/Modal transitions | Opening patient details, switching dashboards |
| **500ms+** | Emphasis animations | Critical alerts, onboarding highlights |

#### Sajid's Easing Recommendations

```css
/* For elements ENTERING the screen */
--ease-enter: cubic-bezier(0, 0, 0.58, 1);      /* ease-out */

/* For elements EXITING the screen */
--ease-exit: cubic-bezier(0.42, 0, 1, 1);       /* ease-in */

/* For elements MOVING within the screen */
--ease-move: cubic-bezier(0.25, 0.1, 0.25, 1);  /* ease */

/* For BOUNCY/PLAYFUL elements (use sparingly in medical UIs) */
--ease-elastic: cubic-bezier(0.68, -0.55, 0.265, 1.55);
```

**Key Insight from Sajid:**
> "Objects in the real world don't start at full speed. They accelerate and decelerate. `ease-out` feels natural because it matches how real objects move."

### 2.3 When to Animate (And When NOT To)

#### ✅ DO Animate

| Scenario | Animation Type | Rationale |
|----------|---------------|-----------|
| User triggers action | Micro-interaction | Confirms the system received input |
| Content loads progressively | Skeleton → Content | Reduces perceived wait time |
| State changes | Smooth transition | Maintains context, prevents disorientation |
| Critical alerts | Subtle pulse/glow | Draws attention without alarming |
| Data updates | Fade/number count | Shows change without jarring |

#### ❌ DON'T Animate

| Scenario | Why Not | Alternative |
|----------|---------|-------------|
| First paint/content | Delays usefulness | Show immediately, animate subsequent changes |
| Critical emergency info | Every millisecond counts | Instant display with sound/haptic backup |
| During user reading | Interrupts focus | Static display, subtle highlight if needed |
| Form input fields | Distracts from accuracy | Immediate feedback only on error/success |
| Print layouts | Not visible | Disable all animations |

#### The Prefers-Reduced-Motion Mandate

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 3. Technical Implementation

### 3.1 CSS Transitions (The Foundation)

#### Sajid's Recommended Shorthand Pattern

```css
/* Instead of verbose separate properties */
.element {
  transition-property: transform, opacity, box-shadow;
  transition-duration: 200ms, 150ms, 300ms;
  transition-timing-function: ease-out, ease, ease;
}

/* Use the shorthand - more maintainable */
.element {
  transition: transform 200ms ease-out, 
              opacity 150ms ease, 
              box-shadow 300ms ease;
}

/* Or for simple cases */
.element {
  transition: all 200ms ease-out;
}
```

#### The Transform + Opacity Rule

> **Sajid emphasizes:** "Only animate `transform` and `opacity` for 60fps performance. Everything else triggers layout recalculation."

```css
/* ✅ GOOD - GPU accelerated */
.card:hover {
  transform: translateY(-4px);
  opacity: 0.9;
}

/* ❌ BAD - Triggers layout thrashing */
.card:hover {
  margin-top: -4px;
  visibility: hidden;
}
```

### 3.2 CSS Animations (Keyframes)

#### Skeleton Loading Pattern

```css
@keyframes shimmer {
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
}

.skeleton {
  background: linear-gradient(
    90deg,
    var(--muted) 25%,
    var(--muted-foreground) 50%,
    var(--muted) 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}
```

#### Alert Pulse (Medical Context)

```css
@keyframes critical-pulse {
  0%, 100% {
    box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4);
  }
  50% {
    box-shadow: 0 0 0 8px rgba(239, 68, 68, 0);
  }
}

.critical-alert {
  animation: critical-pulse 2s ease-in-out infinite;
}

/* Stop pulsing after acknowledgment */
.critical-alert.acknowledged {
  animation: none;
}
```

### 3.3 Framer Motion Patterns (React)

#### Page Transitions in Next.js

```tsx
// src/components/layout/PageTransition.tsx
'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { usePathname } from 'next/navigation';

const variants = {
  hidden: { opacity: 0, y: 8 },
  enter: { 
    opacity: 1, 
    y: 0,
    transition: {
      duration: 0.25,
      ease: [0, 0, 0.58, 1] // ease-out
    }
  },
  exit: { 
    opacity: 0, 
    y: -8,
    transition: {
      duration: 0.2,
      ease: [0.42, 0, 1, 1] // ease-in
    }
  }
};

export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={pathname}
        variants={variants}
        initial="hidden"
        animate="enter"
        exit="exit"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
```

#### Staggered List Animation

```tsx
// Patient list stagger effect
const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05, // 50ms between each
      delayChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, x: -10 },
  show: { 
    opacity: 1, 
    x: 0,
    transition: {
      duration: 0.2,
      ease: 'easeOut'
    }
  }
};

function PatientList({ patients }: { patients: Patient[] }) {
  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
      {patients.map((patient) => (
        <motion.div key={patient.id} variants={itemVariants}>
          <PatientCard patient={patient} />
        </motion.div>
      ))}
    </motion.div>
  );
}
```

#### AnimatePresence for Exit Animations

```tsx
// Modal/Dialog with exit animation
function AlertModal({ isOpen, onClose, alert }: AlertModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 bg-black/50"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="fixed inset-0 m-auto max-w-lg h-fit bg-card p-6 rounded-xl"
          >
            <AlertContent alert={alert} />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
```

### 3.4 GSAP Patterns (Complex Sequences)

#### Timeline for Patient Detail Reveal

```tsx
// src/components/dashboard/VisitDetails.tsx
import { useEffect, useRef } from 'react';
import gsap from 'gsap';

function VisitDetails({ patient }: { patient: Patient }) {
  const containerRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (!containerRef.current) return;
    
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: {
          ease: 'power2.out', // Similar to ease-out
          duration: 0.2
        }
      });
      
      // Subtle fade in for container
      tl.fromTo(containerRef.current, 
        { opacity: 0.8 },
        { opacity: 1 }
      );
      
      // Staggered content reveal
      tl.fromTo('.detail-header',
        { opacity: 0, y: 5 },
        { opacity: 1, y: 0 },
        '-=0.1'
      );
      
      tl.fromTo('.detail-badge',
        { opacity: 0, scale: 0.95 },
        { opacity: 1, scale: 1, stagger: 0.03 },
        '-=0.1'
      );
      
      tl.fromTo('.detail-row',
        { opacity: 0, x: -5 },
        { opacity: 1, x: 0, stagger: 0.05 },
        '-=0.1'
      );
    }, containerRef);
    
    return () => ctx.revert();
  }, [patient.id]); // Re-run when patient changes
  
  return (
    <div ref={containerRef} className="p-6 space-y-5">
      <h2 className="detail-header text-xl font-semibold">
        {patient.name}
      </h2>
      {/* ... */}
    </div>
  );
}
```

---

## 4. Hospital SaaS Application

### 4.1 Loading States (Skeletons)

#### Skeleton Patterns

```tsx
// src/components/ui/Skeleton.tsx
function Skeleton({ className }: { className?: string }) {
  return (
    <div 
      className={cn(
        "animate-pulse bg-muted rounded-md",
        className
      )} 
    />
  );
}

// Patient card skeleton
function PatientCardSkeleton() {
  return (
    <div className="flex items-center gap-4 p-4 rounded-xl border border-border">
      <Skeleton className="w-12 h-12 rounded-full" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-3 w-24" />
      </div>
      <Skeleton className="h-6 w-16 rounded-full" />
    </div>
  );
}
```

**Sajid's Skeleton Principles:**
1. Match the shape of final content exactly
2. Use subtle pulse (opacity 0.5 → 1) not shimmer for medical UIs (less distracting)
3. Never show skeleton for >3 seconds - switch to error state

### 4.2 Page Transitions

#### Dashboard → Patient Detail

```tsx
// Smooth crossfade with subtle slide
const pageTransition = {
  initial: { opacity: 0, x: 20 },
  animate: { 
    opacity: 1, 
    x: 0,
    transition: { duration: 0.25, ease: 'easeOut' }
  },
  exit: { 
    opacity: 0, 
    x: -20,
    transition: { duration: 0.2, ease: 'easeIn' }
  }
};
```

### 4.3 Hover Feedback

#### Medical-Specific Hover Patterns

```tsx
// Patient row - subtle lift
<motion.div
  whileHover={{ 
    y: -2,
    transition: { duration: 0.15, ease: 'easeOut' }
  }}
  whileTap={{ scale: 0.995 }}
  className="p-4 rounded-xl cursor-pointer"
>
  {/* Content */}
</motion.div>

// Critical action button - scale + glow
<motion.button
  whileHover={{ 
    scale: 1.02,
    boxShadow: '0 0 20px rgba(239, 68, 68, 0.3)'
  }}
  whileTap={{ scale: 0.98 }}
  transition={{ duration: 0.15 }}
  className="bg-destructive text-destructive-foreground px-4 py-2 rounded-lg"
>
  Emergency Protocol
</motion.button>
```

### 4.4 Alert Animations

#### Critical Alert Entry

```tsx
const alertVariants = {
  initial: { 
    opacity: 0, 
    x: 100,
    scale: 0.95 
  },
  animate: { 
    opacity: 1, 
    x: 0,
    scale: 1,
    transition: { 
      duration: 0.3,
      ease: [0, 0, 0.58, 1]
    }
  },
  exit: { 
    opacity: 0, 
    x: 50,
    transition: { duration: 0.2 }
  }
};

// With attention pulse for unacknowledged alerts
function CriticalAlert({ alert }: { alert: Alert }) {
  return (
    <motion.div
      variants={alertVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className={cn(
        "relative p-4 rounded-xl border-2",
        "border-destructive bg-destructive/10",
        !alert.acknowledged && "animate-pulse-border"
      )}
    >
      {/* Alert content */}
    </motion.div>
  );
}
```

### 4.5 Data Refresh Animations

#### Subtle Update Indicator

```tsx
// Number that counts up when data changes
import { useSpring, animated } from '@react-spring/web';

function AnimatedNumber({ value }: { value: number }) {
  const spring = useSpring({
    from: { number: value },
    to: { number: value },
    config: { duration: 500 }
  });
  
  return (
    <animated.span>
      {spring.number.to(n => Math.floor(n))}
    </animated.span>
  );
}

// Row highlight on data update
function DataRow({ data }: { data: Data }) {
  const [isUpdated, setIsUpdated] = useState(false);
  const prevData = usePrevious(data);
  
  useEffect(() => {
    if (prevData && !isEqual(prevData, data)) {
      setIsUpdated(true);
      const timer = setTimeout(() => setIsUpdated(false), 1000);
      return () => clearTimeout(timer);
    }
  }, [data]);
  
  return (
    <motion.div
      animate={{
        backgroundColor: isUpdated ? 'rgba(100, 116, 139, 0.1)' : 'transparent'
      }}
      transition={{ duration: 0.3 }}
    >
      {/* Row content */}
    </motion.div>
  );
}
```

### 4.6 Modal/Dialog Animations

#### Confirmation Dialog

```tsx
const overlayVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.15 } }
};

const dialogVariants = {
  hidden: { 
    opacity: 0, 
    scale: 0.95,
    y: 10 
  },
  visible: { 
    opacity: 1, 
    scale: 1,
    y: 0,
    transition: { 
      duration: 0.2,
      ease: 'easeOut'
    }
  },
  exit: { 
    opacity: 0, 
    scale: 0.95,
    y: 10,
    transition: { duration: 0.15 }
  }
};

function ConfirmDialog({ isOpen, onConfirm, onCancel, title }: ConfirmDialogProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <motion.div
            variants={overlayVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="absolute inset-0 bg-black/50"
            onClick={onCancel}
          />
          <motion.div
            variants={dialogVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="relative bg-card p-6 rounded-xl shadow-2xl max-w-md w-full mx-4"
          >
            <h3 className="text-lg font-semibold mb-4">{title}</h3>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={onCancel}>Cancel</button>
              <button onClick={onConfirm}>Confirm</button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
```

---

## 5. Design Specs

### 5.1 Duration Guidelines

| Animation Type | Duration | Easing | Notes |
|---------------|----------|--------|-------|
| Button hover | 150-200ms | ease-out | Snappy feedback |
| Card hover | 200ms | ease-out | Subtle lift |
| Tab switch | 200-250ms | ease-in-out | Smooth transition |
| Modal open | 250-300ms | ease-out | Dramatic entrance |
| Modal close | 200ms | ease-in | Quick dismissal |
| Page transition | 300-400ms | ease-in-out | Context switch |
| Skeleton pulse | 1500ms | ease-in-out | Continuous |
| Alert pulse | 2000ms | ease-in-out | Looping |
| Stagger delay | 30-50ms | - | Between items |

### 5.2 Easing Curves Reference

```css
/* Tailwind CSS v4 Custom Easing Extensions */
@theme {
  --ease-out-expo: cubic-bezier(0.19, 1, 0.22, 1);
  --ease-out-quart: cubic-bezier(0.25, 1, 0.5, 1);
  --ease-in-expo: cubic-bezier(0.7, 0, 0.84, 0);
  --ease-in-out-circ: cubic-bezier(0.85, 0, 0.15, 1);
  --ease-spring: cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
```

### 5.3 Stagger Patterns

```tsx
// Standard stagger - 50ms between items
const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.1
    }
  }
};

// Wave stagger - items flow in waves
const waveStagger = {
  animate: {
    transition: {
      staggerChildren: 0.03,
      staggerDirection: 1
    }
  }
};

// Random stagger - feels more organic
const randomStagger = (baseDelay = 0.1) => ({
  animate: {
    transition: {
      staggerChildren: 0.04,
      delayChildren: baseDelay + Math.random() * 0.1
    }
  }
});
```

### 5.4 Performance Considerations

#### The GPU-Accelerated Properties

| Property | Can Animate | Performance |
|----------|-------------|-------------|
| `transform` | ✅ Yes | Excellent (GPU) |
| `opacity` | ✅ Yes | Excellent (GPU) |
| `filter` | ⚠️ Carefully | Good (GPU but heavy) |
| `width` | ❌ Avoid | Poor (layout recalc) |
| `height` | ❌ Avoid | Poor (layout recalc) |
| `top/left` | ❌ Avoid | Poor (layout recalc) |
| `margin` | ❌ Avoid | Poor (layout recalc) |
| `padding` | ❌ Avoid | Poor (layout recalc) |

#### The `will-change` Rule

```css
/* Add before animation starts */
.animated-element {
  will-change: transform, opacity;
}

/* Remove after animation completes */
.animated-element.animation-complete {
  will-change: auto;
}
```

> **Warning:** Overusing `will-change` consumes GPU memory. Use sparingly.

---

## 6. Implementation Checklist

### Before Adding Any Animation

- [ ] Does this serve a functional purpose?
- [ ] Will it reduce cognitive load or user anxiety?
- [ ] Is the duration between 150-500ms?
- [ ] Does it respect `prefers-reduced-motion`?
- [ ] Can it be achieved with only `transform` and `opacity`?

### For Loading States

- [ ] Skeleton matches final layout exactly?
- [ ] Shown immediately (no delay)?
- [ ] Has maximum duration before error state?
- [ ] Accessible (announced to screen readers)?

### For Page Transitions

- [ ] Exit animation is shorter than entrance?
- [ ] Content is preserved during transition?
- [ ] Focus management is handled?
- [ ] URL updates at appropriate time?

### For Alert Animations

- [ ] Critical alerts are immediately visible?
- [ ] Pulsing stops after acknowledgment?
- [ ] Sound/haptic feedback accompanies visual?
- [ ] Alert doesn't block critical interactions?

---

## 7. Action Steps

### Immediate (This Sprint)

1. **Audit current animations** - List all animations in the app
2. **Add `prefers-reduced-motion` support** - Global media query
3. **Standardize durations** - Pick 3 values: 150ms, 200ms, 300ms
4. **Document easing curves** - Create theme tokens

### Short Term (Next 2 Sprints)

1. **Implement skeleton loading** - Replace spinners with skeletons
2. **Refine hover states** - Ensure all interactive elements have feedback
3. **Add page transitions** - Smooth dashboard navigation
4. **Create alert animation system** - Consistent critical notification handling

### Long Term (Next Quarter)

1. **Micro-interaction library** - Standardized component animations
2. **Performance audit** - Chrome DevTools Performance tab analysis
3. **User testing** - Validate animations reduce anxiety in medical context
4. **Documentation** - Team animation guidelines

---

## 8. Common Mistakes

### ❌ The "Cool Effect" Trap

```tsx
// Wrong: Animation for the sake of it
<motion.div
  animate={{
    rotate: [0, 360],
    scale: [1, 1.5, 1],
    borderRadius: ["20%", "50%", "20%"]
  }}
  transition={{ duration: 2, repeat: Infinity }}
>
```

### ❌ Inconsistent Timing

```css
/* Wrong: Different durations for same action type */
.button-primary { transition: all 0.3s; }
.button-secondary { transition: all 0.5s; }
.link-button { transition: all 0.15s; }
```

### ❌ Blocking Interactions

```tsx
// Wrong: Long animation prevents clicking
<motion.div
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  transition={{ duration: 1 }} // Too slow!
>
```

### ❌ Layout Thrashing

```css
/* Wrong: Animating layout properties */
.card {
  transition: width 0.3s, height 0.3s, margin 0.3s;
}
```

### ❌ Missing Exit Animations

```tsx
// Wrong: Elements disappear instantly
{isOpen && <Modal />} // No exit animation
```

### ✅ Correct Patterns

```tsx
// Purposeful: Guides attention to new alert
<motion.div
  initial={{ opacity: 0, x: 20 }}
  animate={{ opacity: 1, x: 0 }}
  transition={{ duration: 0.2, ease: 'easeOut' }}
>

// Consistent: All buttons use same timing
const buttonTransition = 'all 200ms ease-out';

// Non-blocking: Short duration
<motion.div transition={{ duration: 0.15 }}>

// GPU-accelerated: Only transform/opacity
<motion.div
  animate={{ scale: 1.02, opacity: 0.9 }}
>

// Complete: Proper enter/exit
<AnimatePresence>
  {isOpen && <motion.div exit={{ opacity: 0 }} />}
</AnimatePresence>
```

---

## 9. Before/After

### Loading State

| Before | After |
|--------|-------|
| Spinner in center | Skeleton matching content layout |
| Generic "Loading..." | Progressive content reveal |
| No indication of progress | Skeleton shows structure immediately |

```tsx
// BEFORE
<div className="flex justify-center p-8">
  <Loader className="animate-spin" />
</div>

// AFTER
<div className="space-y-4">
  <Skeleton className="h-12 w-full" />
  <Skeleton className="h-12 w-full" />
  <Skeleton className="h-12 w-3/4" />
</div>
```

### Button Feedback

| Before | After |
|--------|-------|
| Instant color change | Subtle 150ms color transition |
| No indication of click | Slight scale down on active state |
| Static cursor | Pointer cursor on hover |

```css
/* BEFORE */
.button { background: blue; }
.button:hover { background: darkblue; }

/* AFTER */
.button {
  background: var(--primary);
  transition: background-color 150ms ease-out,
              transform 100ms ease-out;
}
.button:hover {
  background: var(--primary-hover);
}
.button:active {
  transform: scale(0.98);
}
```

### Page Transition

| Before | After |
|--------|-------|
| Instant jump | Subtle fade with 20px slide |
| Loss of context | Direction indicates navigation flow |
| Jarring content swap | Smooth 300ms transition |

---

## 10. Cross-References

### Animation + Spacing

| Spacing Principle | Animation Application |
|------------------|----------------------|
| Consistent spacing scale | Consistent duration scale (150/200/300ms) |
| White space creates hierarchy | Stagger creates visual hierarchy |
| Proximity implies relationship | Shared timing implies relationship |

> **Reference:** See `.planning/research/sajid-spacing.md` (if available)

### Animation + Component Design

| Component | Animation Integration |
|-----------|----------------------|
| Cards | Hover lift + shadow depth change |
| Buttons | Scale feedback + color transition |
| Forms | Focus state transitions + error shake |
| Modals | Enter/exit with backdrop fade |
| Lists | Staggered entry for new items |
| Tabs | Content crossfade on switch |

### Animation + Typography

| Typography Element | Animation Approach |
|-------------------|-------------------|
| Headings | Fade in on page load (first paint = no animation) |
| Body text | No animation (readability priority) |
| Links | Underline slide or color shift on hover |
| Numbers | Count-up animation for changing stats |
| Error messages | Slide in + subtle shake |

### Animation + Color

| Color Usage | Animation Consideration |
|-------------|------------------------|
| Primary actions | Color transition on hover/active |
| Alerts/Errors | Pulse animation for unacknowledged |
| Success states | Green flash then fade to normal |
| Disabled states | Opacity fade, not grayscale |
| Dark mode | Smooth theme transition (avoid instant flash) |

---

## Video Summary

### "The Easy Way to Do Web Animations" - Key Takeaways

**Channel:** Sajid (@whosajid)  
**Views:** 27K+  
**Core Message:** Animation is about purpose, not spectacle

#### Main Points:

1. **Start with CSS Transitions**
   - Master `transition` before `@keyframes`
   - Understand `transition-property`, `duration`, `timing-function`

2. **The 200ms Rule**
   - Most UI animations should be 150-300ms
   - Too fast = jarring, too slow = annoying

3. **Easing is Critical**
   - `ease-out` for things entering/appearing
   - `ease-in` for things exiting/disappearing
   - `ease-in-out` for things moving within the screen

4. **Animate Only Transform & Opacity**
   - Everything else triggers layout recalculation
   - Results in janky 30fps instead of smooth 60fps

5. **Purpose First**
   - Ask: "What is this animation communicating?"
   - If the answer is "it looks cool", reconsider

#### Recommended Learning Path:

1. CSS Transitions (1-2 hours practice)
2. CSS Animations @keyframes (2-3 hours)
3. Framer Motion for React (1-2 days)
4. GSAP for complex sequences (as needed)

---

## Resources

### Sajid's Content

- **YouTube:** https://www.youtube.com/@whosajid
- **Website:** https://www.iamsajid.com/
- **CSS Tricks:** https://www.iamsajid.com/css-tricks/

### Additional References

- **Framer Motion Docs:** https://www.framer.com/motion/
- **GSAP Docs:** https://greensock.com/docs/
- **CSS Transitions Spec:** https://www.w3.org/TR/css-transitions-1/
- **Prefers Reduced Motion:** https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion

---

## Changelog

| Date | Version | Changes |
|------|---------|---------|
| 2026-02-13 | 1.0 | Initial playbook creation based on Sajid's content |

---

*This playbook was created as a UI/UX research deliverable for Khanect OMNI Hospital Management SaaS. All principles adapted from Sajid's YouTube content and general animation best practices.*

