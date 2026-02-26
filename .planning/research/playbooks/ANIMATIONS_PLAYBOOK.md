# 🎬 The Complete Animation Playbook
Last Updated: 2026-02-26

## A Comprehensive Guide to Web Animations Inspired by Sajid (@whosajid)

**For:** Khanect OMNI Health - Hospital Management SaaS  
**Based on:** Research from Sajid's YouTube Channel (@whosajid / @sajidlearning)  
**Last Updated:** February 2026

---

## 📋 Table of Contents

1. [Core Concepts](#1-core-concepts)
2. [Code Examples & Implementation](#2-code-examples--implementation)
3. [Hospital SaaS Context](#3-hospital-saas-context)
4. [Design Specifications](#4-design-specifications)
5. [Checklists](#5-checklists)
6. [Action Steps](#6-action-steps)
7. [Common Mistakes to Avoid](#7-common-mistakes-to-avoid)
8. [Video References](#8-video-references)

---

## 1. Core Concepts

### 1.1 Purpose of Animations in UI

Animations are not just decorative flourishes—they serve critical functional purposes in modern web interfaces. Sajid emphasizes that animations should **guide attention**, **provide feedback**, and **create delightful experiences**.

#### The Three Pillars of UI Animation

| Pillar | Purpose | Example in Khanect OMNI |
|--------|---------|------------------------|
| **Guidance** | Direct user focus to important changes | Alert badge pulsing for critical patient updates |
| **Feedback** | Confirm user actions were registered | Button press state, form submission success |
| **Delight** | Create emotional connection to the product | Smooth page transitions, satisfying micro-interactions |

💡 **Key Insight from Sajid:**  
> "The best animations are the ones users don't notice—they just feel right. If an animation draws attention to itself, it's probably too much."

#### Why Animations Matter in Healthcare SaaS

In hospital management systems like Khanect OMNI, animations serve unique purposes:

1. **Reduce Cognitive Load**: Smooth transitions help users track state changes without mental effort
2. **Establish Hierarchy**: Motion directs attention to critical alerts and high-priority patients
3. **Build Confidence**: Immediate feedback on actions reduces uncertainty in high-stakes environments
4. **Professional Polish**: Subtle animations signal a modern, reliable system

---

### 1.2 Types of Animations

#### Micro-Interactions

Small, single-purpose animations that respond to user actions.

**Characteristics:**
- Duration: 150ms - 300ms
- Trigger: User interaction (hover, click, focus)
- Purpose: Immediate feedback

**Examples:**
- Button hover states
- Checkbox check animations
- Toggle switch sliding
- Input field focus rings

💡 **Key Insight:**  
Micro-interactions should feel instantaneous. If a user notices the animation taking too long, the duration is wrong.

#### Transitions

Animations that bridge state changes in the interface.

**Characteristics:**
- Duration: 200ms - 500ms
- Trigger: State change (route navigation, modal open/close)
- Purpose: Maintain context during change

**Examples:**
- Page route transitions
- Modal/dialog entrances and exits
- Sidebar expand/collapse
- Card expansion (accordion)

#### Loading States

Animations that indicate background processes.

**Characteristics:**
- Duration: Indefinite (until completion)
- Trigger: Async operations
- Purpose: Manage perceived performance

**Examples:**
- Skeleton screens
- Spinner animations
- Progress indicators
- Shimmer effects

#### Ambient Animations

Background animations that add life to the interface.

**Characteristics:**
- Duration: 3s - 20s (loops)
- Trigger: Automatic/continuous
- Purpose: Create atmosphere (use sparingly)

**Examples:**
- Subtle gradient shifts
- Floating background elements
- Breathing/pulsing effects for live indicators

⚠️ **Mistake Alert:**  
Ambient animations can be distracting in healthcare contexts. Use only for non-critical status indicators (e.g., "system online" pulses).

---

### 1.3 Timing and Easing Principles

#### Duration Guidelines

| Animation Type | Recommended Duration | Reasoning |
|----------------|---------------------|-----------|
| Micro-interaction | 150-200ms | Feels instantaneous |
| UI Transition | 250-400ms | Noticeable but not slow |
| Page Transition | 300-500ms | Allows content to settle |
| Loading Animation | 800-1500ms per cycle | Prevents frantic feeling |
| Ambient Loop | 8-20s | Barely perceptible |

#### Easing Functions Explained

Easing functions control the acceleration curve of animations. Sajid emphasizes that **natural motion** follows easing principles from the physical world.

**The Four Essential Easings:**

```
1. Ease Out (Deceleration)
   └── Fast start, slow end
   └── Use for: Elements entering the screen
   └── Feels: Natural arrival

2. Ease In (Acceleration)
   └── Slow start, fast end
   └── Use for: Elements leaving the screen
   └── Feels: Natural departure

3. Ease In Out (Acceleration + Deceleration)
   └── Slow start, fast middle, slow end
   └── Use for: State changes within the screen
   └── Feels: Smooth transition

4. Linear (Constant Speed)
   └── Same speed throughout
   └── Use for: Continuous/looping animations only
   └── Feels: Mechanical (avoid for UI interactions)
```

#### CSS Easing Reference

```css
/* Ease Out - Use for ENTERING elements */
ease-out
cubic-bezier(0, 0, 0.2, 1)

/* Ease In - Use for EXITING elements */
ease-in
cubic-bezier(0.4, 0, 1, 1)

/* Ease In Out - Use for IN-PLACE changes */
ease-in-out
cubic-bezier(0.4, 0, 0.2, 1)

/* Custom Bounce - Use sparingly for delight */
cubic-bezier(0.34, 1.56, 0.64, 1)
```

💡 **Key Insight from Sajid:**  
> "Most animations should use ease-out. Things don't naturally accelerate into existence—they slow down as they arrive."

---

### 1.4 Sajid's Animation Philosophy

Based on analysis of Sajid's content (@whosajid), his approach to animations follows these principles:

#### 1. The "Easy Way" Mindset

Sajid advocates for **simplicity over complexity**:
- Start with CSS transitions before reaching for libraries
- Use native browser capabilities when possible
- Progressive enhancement: core functionality works without JS

#### 2. The 60fps Rule

Every animation must maintain 60 frames per second:
- Animate only `transform` and `opacity` properties
- Avoid animating `width`, `height`, `top`, `left`, `margin`, `padding`
- Use `will-change` sparingly and remove after animation completes

#### 3. Contextual Appropriateness

Animations should match the context:
- **Professional tools** (like Khanect OMNI): Subtle, functional, fast
- **Marketing sites**: More expressive, can be slower
- **Mobile apps**: Snappier, shorter durations

#### 4. The "Don't Make Me Wait" Principle

From "The Easy Way to Fix Boring UIs":
- Perceived performance > Actual performance
- Skeleton screens beat spinners
- Never block user input for animations

#### 5. Progressive Disclosure Through Motion

Use animation to reveal complexity gradually:
- Start with essential information visible
- Animate secondary details on interaction
- Guide the eye through information hierarchy

---

## 2. Code Examples & Implementation

### 2.1 CSS Transitions

#### Basic Syntax

```css
/* The transition shorthand */
.element {
  transition: property duration easing delay;
}

/* Example: Button hover */
.btn {
  background-color: #3b82f6;
  transform: scale(1);
  transition: 
    background-color 200ms ease-out,
    transform 150ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

.btn:hover {
  background-color: #2563eb;
  transform: scale(1.05);
}
```

#### Transition Property Breakdown

```css
/* Individual properties */
.element {
  transition-property: transform, opacity;    /* What animates */
  transition-duration: 300ms;                  /* How long */
  transition-timing-function: ease-out;        /* Acceleration curve */
  transition-delay: 100ms;                     /* Wait before starting */
}

/* Shorthand (recommended) */
.element {
  transition: transform 300ms ease-out 100ms;
}
```

### 2.2 CSS Animations (@keyframes)

#### Basic Keyframe Structure

```css
/* Define the animation */
@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateX(-20px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

/* Apply the animation */
.element {
  animation: slideIn 300ms ease-out forwards;
}
```

#### Complex Keyframes

```css
@keyframes pulse {
  0%, 100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.7;
    transform: scale(1.05);
  }
}

.alert-indicator {
  animation: pulse 2s ease-in-out infinite;
}
```

### 2.3 Tailwind Animation Utilities

#### Built-in Transitions

```jsx
// Basic transitions
<button className="transition-colors duration-200 ease-out hover:bg-blue-600">
  Click Me
</button>

// Multiple properties
<div className="transition-all duration-300 ease-in-out hover:scale-105 hover:shadow-lg">
  Card Content
</div>

// Transform only (most performant)
<div className="transition-transform duration-200 ease-out hover:translate-x-1">
  Slide on hover
</div>
```

#### Built-in Animations

```jsx
// Pulse animation (for live indicators)
<span className="animate-pulse bg-green-500 rounded-full w-3 h-3" />

// Spin animation (for loading)
<svg className="animate-spin h-5 w-5" />

// Bounce animation (for attention)
<span className="animate-bounce">↓</span>
```

#### Custom Tailwind Configuration

```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      animation: {
        'fade-in': 'fadeIn 300ms ease-out',
        'slide-up': 'slideUp 400ms cubic-bezier(0, 0, 0.2, 1)',
        'slide-in-right': 'slideInRight 300ms ease-out',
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
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
      },
      transitionTimingFunction: {
        'bounce-out': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
    },
  },
}
```

### 2.4 React + Framer Motion

#### Basic Animation Component

```tsx
import { motion } from 'framer-motion';

// Simple fade in
<motion.div
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  transition={{ duration: 0.3, ease: 'easeOut' }}
>
  Content
</motion.div>
```

#### Page Transitions (Next.js)

```tsx
// components/PageTransition.tsx
'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { usePathname } from 'next/navigation';

const variants = {
  hidden: { opacity: 0, y: 10 },
  enter: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
};

export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  return (
    <AnimatePresence mode="wait">
      <motion.main
        key={pathname}
        variants={variants}
        initial="hidden"
        animate="enter"
        exit="exit"
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        {children}
      </motion.main>
    </AnimatePresence>
  );
}
```

#### Staggered List Animation

```tsx
const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05, // 50ms between each child
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, x: -20 },
  show: { opacity: 1, x: 0 },
};

// Usage for patient list
<motion.ul
  variants={containerVariants}
  initial="hidden"
  animate="show"
>
  {patients.map((patient) => (
    <motion.li key={patient.id} variants={itemVariants}>
      <PatientCard patient={patient} />
    </motion.li>
  ))}
</motion.ul>
```

#### AnimatePresence for Exit Animations

```tsx
import { AnimatePresence, motion } from 'framer-motion';

// Modal with enter/exit animation
<AnimatePresence>
  {isOpen && (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
    >
      <ModalContent />
    </motion.div>
  )}
</AnimatePresence>
```

### 2.5 GSAP for Complex Animations

#### Basic Timeline

```tsx
import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

function DashboardIntro() {
  const containerRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.stat-card', {
        y: 30,
        opacity: 0,
        duration: 0.5,
        stagger: 0.1,
        ease: 'power2.out',
      });
    }, containerRef);
    
    return () => ctx.revert();
  }, []);
  
  return (
    <div ref={containerRef}>
      <div className="stat-card">...</div>
      <div className="stat-card">...</div>
      <div className="stat-card">...</div>
    </div>
  );
}
```

---

## 3. Hospital SaaS Context

### 3.1 Patient Card Transitions

#### Design Rationale

In Khanect OMNI, patient cards are the primary interface element. Animations must:
- Signal priority changes immediately
- Maintain context when reordering
- Not delay access to critical information

#### Implementation

```tsx
// components/PatientCard.tsx
'use client';

import { motion } from 'framer-motion';

interface PatientCardProps {
  patient: Patient;
  isSelected: boolean;
  index: number;
}

export function PatientCard({ patient, isSelected, index }: PatientCardProps) {
  return (
    <motion.div
      layout // Animate layout changes automatically
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{
        duration: 0.3,
        delay: index * 0.05, // Staggered entrance
        ease: [0, 0, 0.2, 1], // Ease-out
      }}
      whileHover={{ 
        scale: 1.02,
        transition: { duration: 0.15 }
      }}
      whileTap={{ scale: 0.98 }}
      className={`
        relative p-4 rounded-xl border-2 cursor-pointer
        transition-colors duration-200
        ${isSelected 
          ? 'bg-zinc-700/80 border-zinc-600' 
          : 'bg-white border-zinc-200 hover:border-zinc-300'
        }
        ${patient.priority === 'critical' && 'border-l-4 border-l-red-400'}
        ${patient.priority === 'high' && 'border-l-4 border-l-zinc-400'}
      `}
    >
      {/* Card content */}
    </motion.div>
  );
}
```

🏥 **Hospital Context:**  
Critical patient indicators use red left borders with **no animation**—they must be instantly visible. Non-critical priority changes animate subtly over 200ms.

---

### 3.2 Loading States for Medical Data

#### Skeleton Screens vs Spinners

Sajid emphasizes that **skeleton screens** create better perceived performance than spinners:

```tsx
// components/PatientListSkeleton.tsx
export function PatientListSkeleton() {
  return (
    <div className="space-y-3">
      {[...Array(6)].map((_, i) => (
        <div 
          key={i}
          className="p-4 rounded-xl border border-zinc-200"
        >
          <div className="flex items-center gap-3">
            {/* Avatar skeleton */}
            <div className="w-10 h-10 rounded-full bg-zinc-200 animate-pulse" />
            
            {/* Text lines */}
            <div className="flex-1 space-y-2">
              <div className="h-4 w-1/3 bg-zinc-200 rounded animate-pulse" />
              <div className="h-3 w-1/2 bg-zinc-200 rounded animate-pulse" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
```

#### Progressive Loading Pattern

```tsx
// Show critical info immediately, animate secondary details
function PatientDashboard() {
  const { data, isLoading } = usePatientData();
  
  if (isLoading) {
    return <DashboardSkeleton />;
  }
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* Critical: No animation delay */}
      <CriticalAlerts alerts={data.criticalAlerts} />
      
      {/* Secondary: Staggered entrance */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.3 }}
      >
        <PatientStats stats={data.stats} />
      </motion.div>
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.3 }}
      >
        <RecentActivity activities={data.activities} />
      </motion.div>
    </motion.div>
  );
}
```

---

### 3.3 Alert & Notification Animations

#### Priority-Based Animation Strategy

| Alert Type | Animation | Duration | Sound |
|------------|-----------|----------|-------|
| **Critical** (Code Blue) | Slide in + Pulse | 300ms slide, 2s pulse | Yes |
| **High** (Urgent Lab) | Slide in | 300ms | Optional |
| **Medium** (Appt Reminder) | Fade in | 200ms | No |
| **Low** (System Update) | Fade in | 200ms | No |

#### Critical Alert Implementation

```tsx
// components/CriticalAlert.tsx
'use client';

import { motion } from 'framer-motion';

export function CriticalAlert({ message, onDismiss }: CriticalAlertProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 100, scale: 0.95 }}
      animate={{ 
        opacity: 1, 
        x: 0, 
        scale: 1,
      }}
      exit={{ opacity: 0, x: 100 }}
      transition={{ 
        duration: 0.3, 
        ease: [0, 0, 0.2, 1] 
      }}
      className="relative overflow-hidden"
    >
      {/* Pulsing background for attention */}
      <motion.div
        animate={{
          opacity: [0.5, 1, 0.5],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute inset-0 bg-red-500/10"
      />
      
      <div className="relative p-4 bg-red-50 border border-red-200 rounded-lg">
        <div className="flex items-center gap-3">
          {/* Animated icon */}
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 1, repeat: 2 }}
          >
            <AlertTriangle className="w-6 h-6 text-red-600" />
          </motion.div>
          
          <div className="flex-1">
            <h4 className="font-semibold text-red-900">Critical Alert</h4>
            <p className="text-red-700">{message}</p>
          </div>
          
          <button onClick={onDismiss} className="text-red-600 hover:text-red-800">
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
```

---

### 3.4 Sidebar Navigation Transitions

#### Collapsible Sidebar Animation

```tsx
// components/layout/Sidebar.tsx
'use client';

import { motion, AnimatePresence } from 'framer-motion';

interface SidebarProps {
  isCollapsed: boolean;
}

export function Sidebar({ isCollapsed }: SidebarProps) {
  return (
    <motion.aside
      animate={{ 
        width: isCollapsed ? 80 : 256 
      }}
      transition={{ 
        duration: 0.3, 
        ease: [0.4, 0, 0.2, 1] // Ease-in-out
      }}
      className="bg-zinc-900 text-white overflow-hidden"
    >
      <nav className="p-4">
        {navItems.map((item) => (
          <NavItem 
            key={item.id} 
            item={item} 
            isCollapsed={isCollapsed} 
          />
        ))}
      </nav>
    </motion.aside>
  );
}

function NavItem({ item, isCollapsed }: NavItemProps) {
  return (
    <motion.a
      href={item.href}
      whileHover={{ x: 4 }}
      transition={{ duration: 0.15 }}
      className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-zinc-800"
    >
      <item.icon className="w-5 h-5 flex-shrink-0" />
      
      <AnimatePresence>
        {!isCollapsed && (
          <motion.span
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            className="whitespace-nowrap"
          >
            {item.label}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.a>
  );
}
```

---

### 3.5 Modal/Dialog Animations

#### Focus Trap + Backdrop Pattern

```tsx
// components/ui/Dialog.tsx
'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useEffect } from 'react';

interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title: string;
}

export function Dialog({ isOpen, onClose, children, title }: DialogProps) {
  // Lock body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);
  
  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);
  
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          />
          
          {/* Dialog */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ 
              duration: 0.2, 
              ease: [0, 0, 0.2, 1] 
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="dialog-title"
            className="relative w-full max-w-lg mx-4 bg-white rounded-xl shadow-2xl"
          >
            <header className="flex items-center justify-between p-4 border-b">
              <h2 id="dialog-title" className="text-lg font-semibold">
                {title}
              </h2>
              <button 
                onClick={onClose}
                className="p-1 rounded-lg hover:bg-zinc-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </header>
            
            <div className="p-4">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
```

---

### 3.6 Real-Time Data Updates

#### Smooth Number Transitions

```tsx
// components/AnimatedNumber.tsx
'use client';

import { useEffect, useState } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';

interface AnimatedNumberProps {
  value: number;
  duration?: number;
}

export function AnimatedNumber({ value, duration = 0.5 }: AnimatedNumberProps) {
  const [displayValue, setDisplayValue] = useState(value);
  
  const spring = useSpring(value, { 
    stiffness: 100, 
    damping: 30,
    duration: duration * 1000,
  });
  
  useEffect(() => {
    spring.set(value);
  }, [value, spring]);
  
  useEffect(() => {
    const unsubscribe = spring.on('change', (latest) => {
      setDisplayValue(Math.round(latest));
    });
    return unsubscribe;
  }, [spring]);
  
  return (
    <motion.span
      key={value}
      initial={{ scale: 1.1, color: '#22c55e' }}
      animate={{ scale: 1, color: '#18181b' }}
      transition={{ duration: 0.3 }}
    >
      {displayValue.toLocaleString()}
    </motion.span>
  );
}
```

#### Live Indicator Animation

```tsx
// Live indicator for real-time updates
function LiveIndicator() {
  return (
    <div className="flex items-center gap-2 text-sm text-zinc-500">
      <span className="relative flex h-2 w-2">
        {/* Pulsing rings */}
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
      </span>
      Live updates
    </div>
  );
}
```

---

### 3.7 Accessibility: Respect prefers-reduced-motion

#### CSS Implementation

```css
/* Default: animations enabled */
.animated-element {
  transition: transform 0.3s ease-out;
}

/* Respect user preference */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

#### React Hook for Motion Preference

```tsx
// hooks/useReducedMotion.ts
'use client';

import { useEffect, useState } from 'react';

export function useReducedMotion(): boolean {
  const [reducedMotion, setReducedMotion] = useState(false);
  
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mediaQuery.matches);
    
    const handler = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
    };
    
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);
  
  return reducedMotion;
}
```

#### Framer Motion with Accessibility

```tsx
// components/AccessibleMotion.tsx
import { motion, useReducedMotion } from 'framer-motion';

export function AccessibleFadeIn({ children }: { children: React.ReactNode }) {
  const shouldReduceMotion = useReducedMotion();
  
  if (shouldReduceMotion) {
    return <>{children}</>;
  }
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {children}
    </motion.div>
  );
}
```

---

## 4. Design Specifications

### 4.1 Animation Timing Standards

#### Duration Scale

```
Tokens:
├── instant: 0ms      (No animation)
├── fast: 150ms       (Micro-interactions)
├── normal: 200ms     (Standard transitions)
├── slow: 300ms       (Page transitions)
└── xslow: 500ms      (Emphasis animations)
```

#### Duration by Context

| Context | Duration | Rationale |
|---------|----------|-----------|
| Button hover | 150ms | Feels instant |
| Input focus | 200ms | Noticeable but quick |
| Card hover | 200ms | Smooth elevation |
| Modal open | 300ms | Allows attention shift |
| Modal close | 200ms | Faster exit (no attention needed) |
| Page transition | 300-400ms | Content feels connected |
| Toast notification | 300ms | Alert without disruption |
| Loading spinner | 1000ms loop | Calm, not frantic |
| Skeleton pulse | 2000ms loop | Subtle activity indication |

### 4.2 Easing Functions Guide

#### Standard Easings

```
┌─────────────────────────────────────────────────────────────┐
│  NAME          │  CSS VALUE                    │  USE FOR   │
├─────────────────────────────────────────────────────────────┤
│  Linear        │  linear                       │  Loops only│
│  Ease          │  ease                         │  General   │
│  Ease In       │  ease-in / cubic-bezier(0.4,  │  Exiting   │
│                │  0, 1, 1)                     │            │
│  Ease Out      │  ease-out / cubic-bezier(0,   │  Entering  │
│                │  0, 0.2, 1)                   │            │
│  Ease In Out   │  ease-in-out / cubic-bezier(  │  In-place  │
│                │  0.4, 0, 0.2, 1)              │            │
│  Spring        │  cubic-bezier(0.34, 1.56,     │  Delight   │
│                │  0.64, 1)                     │            │
└─────────────────────────────────────────────────────────────┘
```

#### Khanect OMNI Easing Standards

```typescript
// lib/animations.ts
export const easings = {
  // For elements entering the viewport
  enter: [0, 0, 0.2, 1] as const,      // ease-out
  
  // For elements leaving the viewport  
  exit: [0.4, 0, 1, 1] as const,       // ease-in
  
  // For state changes within viewport
  change: [0.4, 0, 0.2, 1] as const,   // ease-in-out
  
  // For playful interactions (use sparingly)
  spring: [0.34, 1.56, 0.64, 1] as const,
};

export const durations = {
  instant: 0,
  fast: 0.15,
  normal: 0.2,
  slow: 0.3,
  xslow: 0.5,
};
```

### 4.3 Animation Categories by Purpose

#### Functional Animations

| Animation | Purpose | Implementation |
|-----------|---------|----------------|
| **Focus Ring** | Show keyboard navigation | CSS transition on outline/box-shadow |
| **Loading Skeleton** | Manage perceived performance | CSS pulse animation |
| **Progress Bar** | Show operation status | Width transition with ease-out |
| **Validation Shake** | Indicate input error | CSS keyframes (translateX oscillation) |
| **Reorder** | Show list reordering | Framer Motion layout prop |

#### Delight Animations (Use Sparingly)

| Animation | Purpose | Implementation |
|-----------|---------|----------------|
| **Success Check** | Celebrate completion | SVG stroke-dashoffset animation |
| **Stagger Reveal** | Create visual flow | Framer Motion staggerChildren |
| **Hover Lift** | Indicate interactivity | CSS transform: translateY(-2px) |
| **Subtle Scale** | Show active state | CSS transform: scale(0.98) on active |

### 4.4 Performance Budgets

#### Maximum Simultaneous Animations

| Device Class | Max Concurrent Animations |
|--------------|---------------------------|
| High-end desktop | 10-15 |
| Standard desktop | 5-8 |
| Tablet | 3-5 |
| Mobile | 2-3 |

#### Frame Rate Targets

```
Target: 60fps (16.67ms per frame)
Budget: 10ms for JavaScript + 6ms for rendering

Allowed Properties:
✅ transform (translate, scale, rotate)
✅ opacity

Avoid:
❌ width, height
❌ top, left, right, bottom
❌ margin, padding
❌ border-width
❌ box-shadow ( animating spread only is OK)
```

#### will-change Guidelines

```css
/* Add before animation */
.animating {
  will-change: transform, opacity;
}

/* Remove after animation completes */
.animation-complete {
  will-change: auto;
}
```

---

## 5. Checklists

### 5.1 Animation Audit Checklist

Use this checklist when reviewing animations in Khanect OMNI:

#### Performance
- [ ] Animations run at 60fps (no jank)
- [ ] Only `transform` and `opacity` are animated
- [ ] `will-change` is used sparingly and removed after
- [ ] No layout thrashing (reading then writing DOM properties)
- [ ] Animations are GPU-accelerated (check in DevTools)

#### Timing
- [ ] Micro-interactions are 150-200ms
- [ ] Transitions are 250-400ms
- [ ] Easing functions match the action (enter = ease-out, exit = ease-in)
- [ ] Stagger delays are consistent (50-100ms between items)

#### Visual
- [ ] Animations feel natural (not mechanical)
- [ ] Motion follows logical direction (enter from relevant side)
- [ ] No jarring color flashes during transitions
- [ ] Animations enhance, not distract from, content

#### Functionality
- [ ] Animations don't block user interaction
- [ ] Critical information is visible immediately (not after animation)
- [ ] Form inputs remain functional during animations
- [ ] Scroll position is maintained through transitions

### 5.2 Accessibility Compliance Checklist

- [ ] `prefers-reduced-motion` media query is implemented
- [ ] Critical alerts don't rely solely on animation
- [ ] Animations don't auto-play for more than 5 seconds
- [ ] Users can pause/stop moving content
- [ ] Focus indicators remain visible during animations
- [ ] No flashing content (>3 flashes per second)
- [ ] Screen readers announce state changes

### 5.3 Performance Verification Checklist

#### DevTools Audit
- [ ] Open Chrome DevTools > Performance tab
- [ ] Record while triggering animations
- [ ] Check for dropped frames (red bars in timeline)
- [ ] Verify no "Forced Reflow" warnings
- [ ] Confirm GPU layers are used (green bars)

#### Real Device Testing
- [ ] Test on mid-range mobile device
- [ ] Verify smooth performance on 3-year-old laptop
- [ ] Check battery impact (animations shouldn't drain excessively)
- [ ] Test with low power mode enabled

---

## 6. Action Steps

### 6.1 Step-by-Step Implementation Guide

#### Phase 1: Foundation (Week 1)

1. **Set up animation utilities**
   ```bash
   npm install framer-motion
   # or
   npm install gsap @gsap/react
   ```

2. **Create animation constants file**
   ```typescript
   // lib/animations.ts
   export const transitions = {
     fast: { duration: 0.15, ease: [0, 0, 0.2, 1] },
     default: { duration: 0.2, ease: [0, 0, 0.2, 1] },
     slow: { duration: 0.3, ease: [0, 0, 0.2, 1] },
   };
   ```

3. **Implement reduced motion support**
   - Add media query to global CSS
   - Create `useReducedMotion` hook
   - Test with system preferences

#### Phase 2: Core Components (Week 2)

4. **Animate page transitions**
   - Wrap pages in `AnimatePresence`
   - Implement fade + slide pattern
   - Test back button behavior

5. **Add loading states**
   - Create skeleton components
   - Replace spinners where possible
   - Implement progressive loading

6. **Enhance interactive elements**
   - Add hover states to buttons
   - Animate card interactions
   - Implement focus transitions

#### Phase 3: Polish (Week 3)

7. **Add micro-interactions**
   - Toggle switches
   - Checkbox animations
   - Input focus effects

8. **Implement real-time updates**
   - Smooth number transitions
   - List reorder animations
   - Live indicator pulses

9. **Performance optimization**
   - Audit with DevTools
   - Optimize slow animations
   - Add `will-change` strategically

### 6.2 Prioritizing Which Elements to Animate

#### Priority 1: Critical (Do First)
- [ ] Page transitions
- [ ] Loading states
- [ ] Modal/dialog open/close
- [ ] Critical alert notifications

#### Priority 2: Important (Do Next)
- [ ] Button hover states
- [ ] Card interactions
- [ ] Sidebar collapse/expand
- [ ] Form validation feedback

#### Priority 3: Nice-to-Have (Do Last)
- [ ] Staggered list reveals
- [ ] Success animations
- [ ] Ambient background effects
- [ ] Complex gesture responses

### 6.3 Testing Animations

#### Manual Testing Protocol

1. **Visual Testing**
   - Test all animations at 0.5x speed (Chrome DevTools)
   - Verify smoothness at normal speed
   - Check animations complete fully (no mid-animation cuts)

2. **Interaction Testing**
   - Rapidly click buttons (animation shouldn't queue up)
   - Navigate quickly between pages
   - Test with slow network (throttling)

3. **Accessibility Testing**
   - Enable `prefers-reduced-motion` in OS settings
   - Navigate with keyboard only
   - Test with screen reader

#### Automated Testing

```typescript
// Example: Animation timing test
import { render, waitFor } from '@testing-library/react';

test('modal opens within 300ms', async () => {
  const startTime = performance.now();
  const { getByRole } = render(<Modal isOpen={true} />);
  
  await waitFor(() => {
    expect(getByRole('dialog')).toBeVisible();
  });
  
  const endTime = performance.now();
  expect(endTime - startTime).toBeLessThan(350);
});
```

---

## 7. Common Mistakes to Avoid

### 7.1 Over-Animation Pitfalls

⚠️ **Mistake Alert: Animation Overload**  
**Problem:** Every element animates, creating a chaotic experience.  
**Solution:** Follow the 80/20 rule—animate only 20% of elements that provide 80% of value.

#### Signs of Over-Animation
- Users wait for animations to complete before acting
- Interface feels "heavy" or sluggish
- Animations distract from content
- Motion sickness complaints

#### Prevention Guidelines
1. **Limit simultaneous animations** (see performance budgets)
2. **Use consistent patterns** (don't invent new animations for every element)
3. **Provide reduced motion alternative**
4. **Ask: Does this animation serve a purpose?**

### 7.2 Performance Killers

⚠️ **Mistake Alert: Layout Thrashing**  
**Problem:** Animating `width`, `height`, `top`, `left` triggers expensive layout calculations.  
**Solution:** Use `transform` and `opacity` exclusively.

```css
/* ❌ BAD: Triggers layout */
.box {
  transition: width 0.3s ease;
}
.box:hover {
  width: 200px;
}

/* ✅ GOOD: GPU accelerated */
.box {
  transition: transform 0.3s ease;
}
.box:hover {
  transform: scaleX(1.2);
}
```

⚠️ **Mistake Alert: will-change Abuse**  
**Problem:** Adding `will-change` to everything consumes GPU memory.  
**Solution:** Add dynamically before animation, remove after.

### 7.3 Accessibility Violations

⚠️ **Mistake Alert: Motion-Only Feedback**  
**Problem:** Critical information conveyed only through animation.  
**Solution:** Always pair animation with persistent visual indicator.

```tsx
/* ❌ BAD: Only animated */
<motion.div 
  animate={{ scale: [1, 1.2, 1] }} // Only way to see error
/>

/* ✅ GOOD: Persistent + animated */
<div className="border-2 border-red-500"> {/* Persistent */}
  <motion.div 
    initial={{ x: 0 }}
    animate={{ x: [-5, 5, -5, 5, 0] }} // Additional emphasis
  />
</div>
```

⚠️ **Mistake Alert: No Reduced Motion Support**  
**Problem:** Animations can't be disabled for users with vestibular disorders.  
**Solution:** Always implement `prefers-reduced-motion`.

### 7.4 Hospital Context: Don't Delay Critical Info

🏥 **Hospital Context: Critical Information First**  
In healthcare SaaS, information hierarchy can impact patient care.

#### The Golden Rules

1. **Critical alerts appear instantly** (0ms delay)
   ```tsx
   // ❌ BAD: Animation delays critical info
   <motion.div animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
     <CriticalAlert />
   </motion.div>
   
   // ✅ GOOD: Immediate visibility
   <motion.div 
     initial={{ opacity: 1 }} // No fade-in
     animate={{ opacity: 1 }}
   >
     <CriticalAlert />
   </motion.div>
   ```

2. **Don't block interaction during animations**
   ```tsx
   // ❌ BAD: Modal blocks clicks during animation
   <motion.div 
     animate={{ scale: 1 }}
     onAnimationComplete={() => setCanInteract(true)}
   />
   
   // ✅ GOOD: Interaction available immediately
   <motion.div animate={{ scale: 1 }} />
   ```

3. **Loading states preserve information hierarchy**
   ```tsx
   // ❌ BAD: Blank screen during load
   {isLoading ? <Spinner /> : <PatientData />}
   
   // ✅ GOOD: Skeleton maintains layout
   {isLoading ? <PatientSkeleton /> : <PatientData />}
   ```

#### Emergency Scenarios

| Scenario | Animation Rule |
|----------|---------------|
| Code Blue alert | No animation—immediate display |
| Critical lab results | 0ms entrance, persistent red border |
| System downtime | Modal with 0ms delay, cannot be dismissed |
| Patient vital change | Subtle pulse on changed value only |

---

## 8. Video References

### 8.1 Sajid's Core Animation Videos

#### "The Easy Way to Do Web Animations" (27K views)
- **Channel:** @whosajid
- **URL:** https://www.youtube.com/watch?v=hZh-CiPt91w
- **Key Topics:**
  - CSS transitions basics
  - Timing and easing principles
  - Performance considerations
  - "Animate only transform and opacity"

**Key Quotes:**
> "The best animations are invisible—they just make the interface feel responsive."

> "Start with CSS. Only reach for JavaScript animation libraries when you need complex sequencing."

> "Every animation should answer: What is this telling the user?"

---

#### "Design & CSS Tips" (51K views)
- **Channel:** @whosajid  
- **URL:** https://www.youtube.com/watch?v=xyA-1YBXNB4
- **Key Topics:**
  - CSS tricks for better UX
  - Hover effects
  - Transition optimization
  - Mobbin design references

**Key Insights:**
- Use subtle transitions (150-200ms) for hover states
- Consistent easing creates professional feel
- Color transitions should be smooth, not jarring

---

#### "The Easy Way to Fix Boring UIs" (218K views)
- **Channel:** @whosajid
- **URL:** https://www.youtube.com/watch?v=[search for full URL]
- **Key Topics:**
  - Adding life to static interfaces
  - Micro-interactions
  - Progressive enhancement
  - When NOT to animate

**Key Quotes:**
> "A boring UI that works is better than a fancy UI that confuses."

> "Animations should guide, not entertain."

---

#### "23 Hacks about Building Websites"
- **Channel:** @whosajid
- **Key Topics:**
  - Quick wins for better UX
  - Performance hacks
  - Animation shortcuts

---

### 8.2 Supplementary Resources

#### Related Channels/Resources Mentioned

| Resource | Topic | Relevance |
|----------|-------|-----------|
| Mobbin | Design references | Animation patterns from top apps |
| GSAP Documentation | Advanced animations | Complex sequencing |
| Framer Motion | React animations | Component-based animation |
| web.dev | Performance | Animation best practices |

### 8.3 Recommended Viewing Order

For learning animations Sajid-style:

1. **Start:** "The Easy Way to Do Web Animations"
   - Foundations of CSS animations
   - Timing and easing principles

2. **Next:** "Design & CSS Tips"
   - Practical implementation
   - Real-world examples

3. **Apply:** "The Easy Way to Fix Boring UIs"
   - Integration into full interfaces
   - When to add/remove animations

---

## 🏥 Khanect OMNI Animation Standards Summary

### Quick Reference Card

```
┌─────────────────────────────────────────────────────────────────┐
│  KHANECT OMNI ANIMATION STANDARDS                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  DURATIONS                                                       │
│  ├── Micro-interactions: 150-200ms                              │
│  ├── UI Transitions: 250-400ms                                  │
│  └── Page Transitions: 300-500ms                                │
│                                                                  │
│  EASINGS                                                         │
│  ├── Enter: cubic-bezier(0, 0, 0.2, 1)                          │
│  ├── Exit: cubic-bezier(0.4, 0, 1, 1)                           │
│  └── Change: cubic-bezier(0.4, 0, 0.2, 1)                       │
│                                                                  │
│  PROPERTIES (Animate only these)                                │
│  ✅ transform: translate, scale, rotate                          │
│  ✅ opacity                                                      │
│  ❌ width, height, top, left, margin                            │
│                                                                  │
│  CRITICAL RULES                                                  │
│  1. Critical alerts: 0ms delay                                  │
│  2. Always support prefers-reduced-motion                       │
│  3. Use skeletons over spinners                                 │
│  4. Test at 60fps on mid-range devices                          │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Conclusion

This playbook distills Sajid's animation philosophy—**simplicity, performance, and purpose**—into actionable guidelines for Khanect OMNI. Remember:

1. **Start simple:** CSS transitions before JS libraries
2. **Respect the user:** Always support reduced motion
3. **Serve the content:** Animations enhance, never delay critical information
4. **Test thoroughly:** 60fps on real devices

### Next Steps

1. Review existing Khanect OMNI components against the audit checklist
2. Implement `useReducedMotion` hook globally
3. Prioritize animation updates (see Section 6.2)
4. Schedule performance audit after implementation

---

*This playbook was created by researching Sajid's YouTube channel (@whosajid) and adapting his principles to the healthcare SaaS context of Khanect OMNI Health.*

**Resources:**
- Sajid's Channel: https://www.youtube.com/@whosajid
- Website: https://www.iamsajid.com/
- Khanect OMNI Design System: See AGENTS.md

