# Integration Examples
Last Updated: 2026-02-26

## Khanect OMNI Design System

> **Purpose:** Practical examples showing how Typography, Spacing, Color, Animation, and Layout systems work together in real components.

---

## 🎯 CORE PRINCIPLE

**All five design systems must work together in every component:**

1. **Typography** — Determines content hierarchy
2. **Spacing** — Creates visual rhythm and grouping
3. **Color** — Conveys meaning and state
4. **Animation** — Provides feedback and flow
5. **Layout** — Organizes elements in space

---

## 📦 EXAMPLE 1: PatientCard

### Complete Integration

```tsx
// src/components/organisms/PatientCard.tsx
'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { transitions } from '@/lib/animations';
import { tokens } from '@/lib/tokens';

interface PatientCardProps {
  patient: {
    id: string;
    name: string;
    mrn: string;
    age: number;
    diagnosis: string;
    vitals: {
      bp: string;
      hr: number;
      temp: number;
    };
    priority: 'critical' | 'high' | 'medium' | 'low';
    lastVisit: string;
  };
  isSelected?: boolean;
  onClick?: () => void;
}

export function PatientCard({ patient, isSelected, onClick }: PatientCardProps) {
  // Color system: Priority-based border
  const priorityColors = {
    critical: 'border-l-[var(--priority-critical)]', // Red - life threatening
    high: 'border-l-[var(--priority-high)]',         // Gray-400
    medium: 'border-l-[var(--priority-medium)]',     // Gray-300
    low: 'border-l-[var(--priority-low)]',           // Gray-200
  };

  return (
    <motion.article
      // Animation system: Smooth transitions
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      transition={transitions.fast}
      
      // Layout system: Block element
      className={cn(
        // Spacing system: 16px padding, 8px internal gaps
        'p-4 gap-2',
        
        // Layout system: Flex column
        'flex flex-col',
        
        // Color system: Card background, priority border
        'bg-card border border-border',
        priorityColors[patient.priority],
        'border-l-2',
        
        // Typography system: Base text color
        'text-card-foreground',
        
        // Spacing system: 12px border radius
        'rounded-xl',
        
        // Animation system: Subtle shadow on hover
        'shadow-sm hover:shadow-md',
        
        // Interaction
        'cursor-pointer transition-shadow',
        
        // State: Selected variant
        isSelected && 'ring-2 ring-ring ring-offset-2'
      )}
      onClick={onClick}
      role="listitem"
      aria-label={`Patient ${patient.name}, priority ${patient.priority}`}
    >
      {/* Header Row */}
      <div className="flex items-start justify-between">
        {/* Typography system: Name hierarchy */}
        <div>
          {/* h5 size: 18px, weight 600, tight tracking */}
          <h3 className="text-h5 font-semibold tracking-tight">
            {patient.name}
          </h3>
          
          {/* Typography system: Secondary info, small size */}
          {/* Font mono for medical ID */}
          <p className="text-small text-muted-foreground font-mono">
            MRN: {patient.mrn}
          </p>
        </div>
        
        {/* Spacing system: 4px gap */}
        <div className="flex items-center gap-1">
          {/* Color system: Priority badge */}
          <span className={cn(
            'px-2 py-0.5 rounded-full text-micro font-medium',
            patient.priority === 'critical' && 'bg-destructive/10 text-destructive',
            patient.priority === 'high' && 'bg-muted text-muted-foreground',
            patient.priority === 'medium' && 'bg-muted/50 text-muted-foreground',
            patient.priority === 'low' && 'bg-muted/30 text-muted-foreground'
          )}>
            {patient.priority}
          </span>
        </div>
      </div>
      
      {/* Vitals Row */}
      {/* Spacing system: 16px top margin, 8px gaps */}
      <div className="flex items-center gap-4 mt-4 pt-3 border-t border-border">
        {/* Typography system: Vitals use tabular nums */}
        <div className="flex flex-col">
          <span className="text-micro text-muted-foreground uppercase">BP</span>
          <span className="text-body font-medium tabular-nums">
            {patient.vitals.bp}
          </span>
        </div>
        
        <div className="flex flex-col">
          <span className="text-micro text-muted-foreground uppercase">HR</span>
          <span className="text-body font-medium tabular-nums">
            {patient.vitals.hr} <span className="text-micro">bpm</span>
          </span>
        </div>
        
        <div className="flex flex-col">
          <span className="text-micro text-muted-foreground uppercase">Temp</span>
          <span className="text-body font-medium tabular-nums">
            {patient.vitals.temp}°
          </span>
        </div>
      </div>
      
      {/* Diagnosis */}
      {/* Spacing system: 8px top margin */}
      <p className="mt-2 text-small text-muted-foreground line-clamp-1">
        {patient.diagnosis}
      </p>
    </motion.article>
  );
}
```

### Token Breakdown

| System | Token Used | Value | Purpose |
|--------|------------|-------|---------|
| **Spacing** | `p-4` | 16px | Card padding |
| **Spacing** | `gap-2` | 8px | Internal element gaps |
| **Spacing** | `rounded-xl` | 12px | Card corners |
| **Typography** | `text-h5` | 18px/600 | Patient name |
| **Typography** | `text-small` | 13px/400 | Secondary text |
| **Typography** | `text-micro` | 11px/500 | Labels |
| **Typography** | `tabular-nums` | — | Aligned vitals |
| **Typography** | `font-mono` | — | Medical IDs |
| **Color** | `bg-card` | #ffffff | Card background |
| **Color** | `border-border` | #e4e4e7 | Subtle borders |
| **Color** | `text-card-foreground` | #18181b | Primary text |
| **Color** | `text-muted-foreground` | #71717a | Secondary text |
| **Color** | `border-l-[var(--priority-critical)]` | #ef4444 | Critical alert |
| **Animation** | `transitions.fast` | 200ms ease-out | Hover/tap feedback |
| **Layout** | `flex flex-col` | — | Vertical stacking |
| **Accessibility** | `role="listitem"` | — | Screen reader |

---

## 📊 EXAMPLE 2: StatsCard (Bento Grid)

### Complete Integration

```tsx
// src/components/molecules/StatsCard.tsx
'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { transitions } from '@/lib/animations';
import {
  LineChart,
  Line,
  ResponsiveContainer,
  YAxis,
} from 'recharts';

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  data?: Array<{ value: number }>;
  className?: string;
}

export function StatsCard({
  title,
  value,
  subtitle,
  trend,
  trendValue,
  data,
  className,
}: StatsCardProps) {
  return (
    <motion.div
      // Animation system: Entrance animation
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={transitions.normal}
      
      className={cn(
        // Layout system: Fixed height for bento grid
        'h-[242px]',
        
        // Spacing system: 24px padding
        'p-6',
        
        // Color system: Card styling
        'bg-card rounded-xl border border-border',
        
        // Layout system: Flex column for content
        'flex flex-col',
        
        // Animation system: Hover state
        'hover:shadow-md transition-shadow duration-300',
        
        className
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          {/* Typography system: Card title */}
          <h3 className="text-h4 font-semibold text-card-foreground">
            {title}
          </h3>
          
          {/* Spacing system: 4px margin top */}
          {/* Typography system: Large value */}
          <p className="mt-1 text-hero font-semibold tracking-tight text-foreground">
            {value}
          </p>
        </div>
        
        {/* Trend Indicator */}
        {trend && (
          <div className={cn(
            'flex items-center gap-1 px-2 py-1 rounded-full',
            // Color system: Neutral gray for all trends (minimal design)
            'bg-muted text-muted-foreground'
          )}>
            <span className="text-micro font-medium">
              {trend === 'up' && '↑'}
              {trend === 'down' && '↓'}
              {trend === 'neutral' && '→'}
              {' '}
              {trendValue}
            </span>
          </div>
        )}
      </div>
      
      {/* Subtitle */}
      {subtitle && (
        <p className="mt-1 text-small text-muted-foreground">
          {subtitle}
        </p>
      )}
      
      {/* Chart */}
      {/* Spacing system: 16px top margin, fills remaining space */}
      <div className="mt-4 flex-1 min-h-0">
        {data && (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              {/* Color system: Grayscale only */}
              <Line
                type="monotone"
                dataKey="value"
                stroke="var(--muted-foreground)"
                strokeWidth={2}
                dot={false}
              />
              <YAxis hide domain={['auto', 'auto']} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </motion.div>
  );
}
```

### Bento Grid Layout

```tsx
// src/app/(dashboard)/dashboard/page.tsx
import { StatsCard } from '@/components/molecules/StatsCard';

export default function DashboardPage() {
  return (
    {/* Layout system: 12-column grid, 20px gaps */}
    <section className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:auto-rows-[242px] lg:grid-cols-12">
      {/* Stats Card: 4 columns wide */}
      <StatsCard
        title="Total Patients"
        value="1,284"
        subtitle="+12% from last month"
        trend="up"
        trendValue="12%"
        data={generateTrendData()}
        className="lg:col-span-4"
      />
      
      {/* Media Card: 4 columns × 2 rows */}
      <BentoMediaCard className="lg:col-span-4 lg:row-span-2" />
      
      {/* Devices Card: 4 columns */}
      <DevicesDonutCard className="lg:col-span-4" />
      
      {/* More cards... */}
    </section>
  );
}
```

### Token Breakdown

| System | Token Used | Value | Purpose |
|--------|------------|-------|---------|
| **Layout** | `h-[242px]` | 242px | Bento row height |
| **Layout** | `lg:grid-cols-12` | 12 columns | Grid foundation |
| **Layout** | `lg:auto-rows-[242px]` | 242px | Consistent rows |
| **Spacing** | `p-6` | 24px | Card padding |
| **Spacing** | `gap-5` | 20px | Grid gaps |
| **Spacing** | `rounded-xl` | 12px | Card corners |
| **Typography** | `text-hero` | 48px | Main stat value |
| **Typography** | `text-h4` | 20px | Card title |
| **Typography** | `text-small` | 13px | Subtitle |
| **Typography** | `tracking-tight` | -0.02em | Large number style |
| **Color** | `stroke="var(--muted-foreground)"` | #71717a | Grayscale chart |
| **Animation** | `transitions.normal` | 300ms | Entrance |
| **Animation** | `duration-300` | 300ms | Hover shadow |

---

## 🧭 EXAMPLE 3: Sidebar Navigation

### Complete Integration

```tsx
// src/components/layout/Sidebar.tsx
'use client';

import { useState, useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { cn } from '@/lib/utils';
import { tokens } from '@/lib/tokens';
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  Settings,
  ChevronLeft 
} from 'lucide-react';

interface NavItem {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  href: string;
}

const navItems: NavItem[] = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard' },
  { icon: Users, label: 'Patients', href: '/patients' },
  { icon: Calendar, label: 'Schedule', href: '/schedule' },
  { icon: Settings, label: 'Settings', href: '/settings' },
];

export function Sidebar() {
  const [isExpanded, setIsExpanded] = useState(true);
  const sidebarRef = useRef<HTMLElement>(null);
  
  // Animation system: GSAP for smooth expand/collapse
  useEffect(() => {
    if (sidebarRef.current) {
      gsap.to(sidebarRef.current, {
        width: isExpanded ? 272 : 64,
        duration: 0.8,
        ease: 'circ.out', // Smooth easing
      });
    }
  }, [isExpanded]);
  
  return (
    <aside
      ref={sidebarRef}
      className={cn(
        // Layout system: Fixed sidebar
        'fixed left-0 top-0 h-screen',
        
        // Spacing system: Widths (272px expanded, 64px collapsed)
        'w-[272px]',
        
        // Color system: Dark sidebar
        'bg-sidebar text-sidebar-foreground',
        
        // Layout system: Flex column
        'flex flex-col',
        
        // Spacing system: 16px vertical padding
        'py-4',
        
        // Layout system: Z-index above content
        'z-fixed'
      )}
    >
      {/* Logo Area */}
      <div className="px-4 mb-8">
        {isExpanded ? (
          <h1 className="text-h4 font-semibold tracking-tight">
            Khanect
          </h1>
        ) : (
          <span className="text-h4 font-semibold">K</span>
        )}
      </div>
      
      {/* Navigation */}
      <nav className="flex-1 px-2" role="navigation">
        <ul className="space-y-1">
          {navItems.map((item) => (
            <NavItemComponent
              key={item.href}
              item={item}
              isExpanded={isExpanded}
            />
          ))}
        </ul>
      </nav>
      
      {/* Collapse Toggle */}
      <div className="px-2 mt-auto">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className={cn(
            // Spacing system: 40px height (5×8pt)
            'h-10',
            
            // Spacing system: Full width when expanded
            'w-full',
            
            // Layout system: Center content
            'flex items-center justify-center',
            
            // Color system: Subtle hover
            'hover:bg-sidebar-accent rounded-lg',
            
            // Animation system: Fast transition
            'transition-colors duration-fast'
          )}
          aria-label={isExpanded ? 'Collapse sidebar' : 'Expand sidebar'}
        >
          <ChevronLeft 
            className={cn(
              'w-5 h-5',
              // Animation system: Rotate icon
              'transition-transform duration-normal',
              !isExpanded && 'rotate-180'
            )} 
          />
        </button>
      </div>
    </aside>
  );
}

function NavItemComponent({ item, isExpanded }: { item: NavItem; isExpanded: boolean }) {
  const Icon = item.icon;
  const isActive = false; // Would check current route
  
  return (
    <li>
      <a
        href={item.href}
        className={cn(
          // Spacing system: 40px height, 12px horizontal padding
          'h-10 px-3',
          
          // Layout system: Flex row, centered
          'flex items-center gap-3',
          
          // Spacing system: 8px border radius
          'rounded-lg',
          
          // Color system: Active state
          isActive && 'bg-sidebar-accent text-sidebar-accent-foreground',
          
          // Color system: Hover state
          !isActive && 'hover:bg-sidebar-accent/50',
          
          // Animation system: Color transition
          'transition-colors duration-fast'
        )}
      >
        {/* Icon: 20px when collapsed, 16px inline */}
        <Icon className={cn(
          'shrink-0',
          isExpanded ? 'w-4 h-4' : 'w-5 h-5'
        )} />
        
        {/* Label: Hidden when collapsed */}
        {isExpanded && (
          <span className="text-body font-medium truncate">
            {item.label}
          </span>
        )}
      </a>
    </li>
  );
}
```

### Token Breakdown

| System | Token Used | Value | Purpose |
|--------|------------|-------|---------|
| **Layout** | `w-[272px]` / `64px` | 272px / 64px | Sidebar widths |
| **Layout** | `h-screen` | 100vh | Full height |
| **Layout** | `z-fixed` | 300 | Stack order |
| **Spacing** | `py-4` | 16px | Vertical padding |
| **Spacing** | `px-2` / `px-3` | 8px / 12px | Horizontal padding |
| **Spacing** | `h-10` | 40px | Nav item height |
| **Spacing** | `gap-3` | 12px | Icon-text gap |
| **Spacing** | `rounded-lg` | 8px | Button corners |
| **Typography** | `text-h4` | 20px | Logo |
| **Typography** | `text-body` | 14px | Nav labels |
| **Typography** | `font-medium` | 500 | Nav weight |
| **Typography** | `truncate` | — | Long labels |
| **Color** | `bg-sidebar` | #09090b | Dark background |
| **Color** | `text-sidebar-foreground` | #fafafa | Light text |
| **Color** | `bg-sidebar-accent` | #27272a | Active/hover |
| **Animation** | `duration: 0.8` | 800ms | GSAP expand |
| **Animation** | `ease: 'circ.out'` | — | Smooth easing |
| **Animation** | `duration-fast` | 150ms | Hover feedback |
| **Accessibility** | `role="navigation"` | — | Screen reader |

---

## 🔔 EXAMPLE 4: Critical Alert Banner

### Complete Integration (Medical Context)

```tsx
// src/components/molecules/CriticalAlert.tsx
'use client';

import { cn } from '@/lib/utils';
import { AlertTriangle, X } from 'lucide-react';

interface CriticalAlertProps {
  title: string;
  message: string;
  patientName?: string;
  room?: string;
  onDismiss?: () => void;
}

export function CriticalAlert({
  title,
  message,
  patientName,
  room,
  onDismiss,
}: CriticalAlertProps) {
  return (
    <div
      role="alert"
      aria-live="assertive"
      className={cn(
        // Layout system: Fixed top, full width
        'fixed top-0 left-0 right-0 z-critical',
        
        // Spacing system: 16px padding
        'p-4',
        
        // Color system: Destructive background (red)
        'bg-destructive text-destructive-foreground',
        
        // Layout system: Flex row
        'flex items-start gap-4',
        
        // Animation system: NO ANIMATION (0ms)
        // Critical alerts must appear immediately
      )}
    >
      {/* Icon */}
      <AlertTriangle className="w-6 h-6 shrink-0" aria-hidden="true" />
      
      {/* Content */}
      <div className="flex-1 min-w-0">
        {/* Typography system: Bold title */}
        <h2 className="text-h5 font-semibold">
          {title}
        </h2>
        
        {/* Typography system: Body message */}
        <p className="mt-1 text-body">
          {message}
        </p>
        
        {/* Patient Info */}
        {(patientName || room) && (
          <div className="mt-2 flex items-center gap-4 text-small">
            {patientName && (
              <span className="font-medium">
                Patient: {patientName}
              </span>
            )}
            {room && (
              <span>
                Room: {room}
              </span>
            )}
          </div>
        )}
      </div>
      
      {/* Dismiss Button */}
      {onDismiss && (
        <button
          onClick={onDismiss}
          className={cn(
            // Spacing system: 40px touch target
            'w-10 h-10',
            
            // Layout system: Center icon
            'flex items-center justify-center',
            
            // Spacing system: 8px radius
            'rounded-lg',
            
            // Color system: Subtle hover on red
            'hover:bg-destructive-foreground/10',
            
            // Accessibility
            'focus:outline-none focus:ring-2 focus:ring-destructive-foreground'
          )}
          aria-label="Dismiss alert"
        >
          <X className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}
```

### Critical Alert Rules

| Rule | Implementation | Reason |
|------|----------------|--------|
| **No animation delay** | No `transition`, no Framer Motion | Medical emergency visibility |
| **z-critical** | `z-index: 900` | Above all content |
| **aria-live="assertive"** | Screen reader announces immediately | Accessibility |
| **Destructive color only** | `bg-destructive` | Life-threatening only |
| **Icon + text** | AlertTriangle + message | Never color alone |

---

## 📋 EXAMPLE 5: Form Input

### Complete Integration

```tsx
// src/components/atoms/Input.tsx
import { forwardRef } from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
  label?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, error, label, ...props }, ref) => {
    return (
      <div className="space-y-1-5">
        {/* Label */}
        {label && (
          <label className="text-small font-medium text-foreground">
            {label}
          </label>
        )}
        
        {/* Input */}
        <input
          ref={ref}
          className={cn(
            // Spacing system: Height and padding
            'h-10 px-3',
            
            // Typography system: Input text
            'text-body',
            
            // Color system: Background and border
            'bg-background border border-input',
            
            // Spacing system: Border radius
            'rounded-md',
            
            // Color system: Text and placeholder
            'text-foreground placeholder:text-muted-foreground',
            
            // Focus state
            'focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring',
            
            // Error state
            error && 'border-destructive focus:ring-destructive',
            
            // Animation system: Transition
            'transition-colors duration-fast',
            
            // Disabled state
            'disabled:opacity-50 disabled:cursor-not-allowed',
            
            className
          )}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? `${props.id}-error` : undefined}
          {...props}
        />
        
        {/* Error Message */}
        {error && (
          <p
            id={`${props.id}-error`}
            className="text-small text-destructive"
            role="alert"
          >
            {error}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
```

---

## 🔄 COMBINING SYSTEMS: Page Template

```tsx
// src/app/(dashboard)/layout.tsx
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar: Layout + Animation + Color */}
      <Sidebar />
      
      {/* Main Content: Spacing + Layout */}
      <main className={cn(
        // Layout: Account for sidebar width
        'ml-[272px]',
        
        // Spacing: Page padding
        'p-8',
        
        // Layout: Transition when sidebar collapses
        'transition-[margin] duration-normal'
      )}>
        {/* Header: Typography + Spacing */}
        <header className="mb-8">
          <h1 className="text-h1 font-semibold tracking-tight text-foreground">
            Dashboard
          </h1>
          <p className="mt-2 text-body text-muted-foreground">
            Welcome back, Dr. Smith
          </p>
        </header>
        
        {/* Content */}
        {children}
      </main>
    </div>
  );
}
```

---

## ✅ INTEGRATION CHECKLIST

For every component, verify:

- [ ] **Typography** — Correct token for each text element (h1-h6, body, small, micro)
- [ ] **Spacing** — All values from 4px, 8px, 12px, 16px, 24px, 32px, 48px scale
- [ ] **Color** — Semantic tokens only (no hardcoded hex values)
- [ ] **Animation** — Duration from 150-500ms, easing functions used
- [ ] **Layout** — Grid/flexbox patterns consistent with 12-column system
- [ ] **Accessibility** — ARIA labels, focus states, contrast ratios

---

## 📚 RELATED DOCUMENTS

| Document | Purpose |
|----------|---------|
| `../guides/DESIGN_TOKENS_REFERENCE.md` | All token values and CSS |
| `../guides/IMPLEMENTATION_CHECKLIST.md` | Prioritized tasks |
| `../playbooks/` | Detailed design guidance |

---

> **Version:** 1.0.0  
> **Last Updated:** 2026-02-13

