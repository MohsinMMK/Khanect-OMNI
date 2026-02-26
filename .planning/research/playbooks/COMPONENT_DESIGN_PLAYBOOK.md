# 📚 Component Design Playbook
Last Updated: 2026-02-26

## A Comprehensive Guide to Building Scalable UI Components

> **Based on:** Sajid's Design Philosophy (@whosajid) + Modern Design System Best Practices  
> **Context:** Khanect OMNI Hospital SaaS Platform  
> **Version:** 1.0  
> **Last Updated:** February 2026

---

## Table of Contents

1. [Core Concepts](#1-core-concepts)
2. [Code Examples & Patterns](#2-code-examples--patterns)
3. [Hospital SaaS Context](#3-hospital-saas-context)
4. [Design Specifications](#4-design-specifications)
5. [Checklists](#5-checklists)
6. [Action Steps](#6-action-steps)
7. [Common Mistakes to Avoid](#7-common-mistakes-to-avoid)
8. [Video References & Resources](#8-video-references--resources)

---

## 1. Core Concepts

### 1.1 Component-Driven Design (CDD)

Component-Driven Design is an approach where UIs are built from the "bottom up"—starting with small, isolated components and progressively combining them into larger features and pages.

```
┌─────────────────────────────────────────────────────────┐
│                    PAGE (Container)                     │
├─────────────────────────────────────────────────────────┤
│  ┌─────────────────┐    ┌──────────────────────────┐   │
│  │   ORGANISM      │    │      ORGANISM            │   │
│  │  (Dashboard)    │    │   (Sidebar)              │   │
│  └────────┬────────┘    └───────────┬──────────────┘   │
│           │                         │                  │
│     ┌─────┴─────┐            ┌──────┴──────┐          │
│     │ MOLECULES │            │  MOLECULES  │          │
│     │ StatsCard │            │  NavItem    │          │
│     │ Chart     │            │  UserBadge  │          │
│     └─────┬─────┘            └──────┬──────┘          │
│           │                         │                  │
│     ┌─────┴─────┐            ┌──────┴──────┐          │
│     │   ATOMS   │            │    ATOMS    │          │
│     │  Button   │            │   Avatar    │          │
│     │   Text    │            │    Icon     │          │
│     │   Badge   │            │   Label     │          │
│     └───────────┘            └─────────────┘          │
└─────────────────────────────────────────────────────────┘
```

#### Why CDD Matters

| Benefit | Description | Impact |
|---------|-------------|--------|
| **Isolation** | Components exist independently | Easier testing, debugging |
| **Reusability** | Build once, use everywhere | Faster development |
| **Consistency** | Same patterns across app | Better UX, brand cohesion |
| **Scalability** | Add features without chaos | Team velocity increases |
| **Maintainability** | Changes propagate predictably | Lower technical debt |

💡 **Key Insight:**  
> "The best components are those that don't know where they live." — A component should work the same whether it's in a modal, sidebar, or main content area.

---

### 1.2 Atomic Design Methodology

Created by Brad Frost, Atomic Design provides a mental model for organizing components into five distinct levels:

#### The Five Stages

```
ATOMS → MOLECULES → ORGANISMS → TEMPLATES → PAGES
  │        │           │            │         │
  │        │           │            │         └─ Specific instance with real data
  │        │           │            └─────────── Layout structure (wireframes)
  │        │           └──────────────────────── Complex UI sections
  │        └──────────────────────────────────── Simple component groups
  └───────────────────────────────────────────── Basic building blocks
```

#### Stage 1: Atoms

The smallest indivisible units of your UI.

```typescript
// Atoms: Button, Input, Label, Icon
// src/components/ui/button.tsx

import { cva, type VariantProps } from "class-variance-authority"

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-md text-sm font-medium",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive: "bg-destructive text-destructive-foreground",
        outline: "border border-input bg-background",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)
```

**Atoms in Khanect OMNI:**
- `Button` - Actions, CTAs, form submissions
- `Input` - Text entry, search, filters
- `Badge` - Status indicators, labels
- `Avatar` - User/patient photos
- `Icon` - Visual affordances (Lucide)
- `Label` - Form field labels
- `Separator` - Visual dividers

#### Stage 2: Molecules

Simple groups of atoms working together.

```typescript
// Molecule: Search Input (Input + Icon + Button)
// src/components/dashboard/SearchBar.tsx

interface SearchBarProps {
  placeholder?: string
  onSearch: (query: string) => void
  className?: string
}

export function SearchBar({ 
  placeholder = "Search patients...", 
  onSearch,
  className 
}: SearchBarProps) {
  const [query, setQuery] = React.useState("")
  
  return (
    <div className={cn("relative flex items-center", className)}>
      <Search className="absolute left-3 h-4 w-4 text-muted-foreground" />
      <Input
        type="search"
        placeholder={placeholder}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="pl-10 pr-12"
      />
      <Button 
        size="sm" 
        className="absolute right-1"
        onClick={() => onSearch(query)}
      >
        Go
      </Button>
    </div>
  )
}
```

**Molecules in Khanect OMNI:**
- `PatientListItem` - Avatar + Name + Status + Time
- `StatCard` - Icon + Value + Label + Trend
- `NavItem` - Icon + Label + Badge (optional)
- `FilterChip` - Label + Remove button

#### Stage 3: Organisms

Complex components composed of molecules and atoms.

```typescript
// Organism: Patient Card
// src/components/provider/PatientCard.tsx

interface PatientCardProps {
  patient: PatientData
  isActive?: boolean
  onAction?: (action: 'notes' | 'orders' | 'vitals') => void
}

export function PatientCard({ patient, isActive, onAction }: PatientCardProps) {
  return (
    <Card className={cn(
      'transition-all duration-300 border-2',
      isActive 
        ? 'border-accent shadow-lg' 
        : 'border-transparent hover:border-accent/50'
    )}>
      <CardContent className="p-5">
        {/* Header: Atoms (Text) + Molecules (Badge) */}
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="font-semibold text-lg">{patient.name}</h3>
            <p className="text-sm text-muted-foreground">
              {patient.age} yrs • {patient.gender}
            </p>
          </div>
          <Badge variant={patient.diagnosisCategory}>
            {patient.diagnosis}
          </Badge>
        </div>
        
        {/* Vitals: Molecule (Grid of Atoms) */}
        <VitalsGrid vitals={patient.vitals} />
        
        {/* Actions: Molecule (Button Group) */}
        <div className="flex gap-2">
          <ActionButton icon={FileText} label="Notes" onClick={() => onAction?.('notes')} />
          <ActionButton icon={Pill} label="Orders" onClick={() => onAction?.('orders')} />
          <ActionButton icon={Stethoscope} label="Vitals" onClick={() => onAction?.('vitals')} />
        </div>
      </CardContent>
    </Card>
  )
}
```

**Organisms in Khanect OMNI:**
- `PatientCard` - Full patient preview with vitals
- `KanbanBoard` - Columns with draggable cards
- `Sidebar` - Navigation with sections and items
- `JobStream` - List of job cards with filters

#### Stage 4: Templates

Page-level layouts without real data.

```typescript
// Template: Dashboard Layout
// src/components/layout/AppShell.tsx

interface AppShellProps {
  children: React.ReactNode
  sidebar?: React.ReactNode
  header?: React.ReactNode
  rightSidebar?: React.ReactNode
}

export function AppShell({ 
  children, 
  sidebar, 
  header,
  rightSidebar 
}: AppShellProps) {
  return (
    <div className="flex h-screen bg-background">
      {/* Left Sidebar: Organism */}
      <aside className="w-64 flex-shrink-0">
        {sidebar}
      </aside>
      
      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Header: Organism */}
        {header}
        
        {/* Content: Organisms arranged in template */}
        <div className="flex-1 overflow-auto p-6">
          <div className="grid grid-cols-12 gap-6">
            {children}
          </div>
        </div>
      </main>
      
      {/* Right Sidebar: Organism (optional) */}
      {rightSidebar && (
        <aside className="w-80 flex-shrink-0">
          {rightSidebar}
        </aside>
      )}
    </div>
  )
}
```

#### Stage 5: Pages

Specific instances of templates with real data.

```typescript
// Page: Provider Dashboard
// src/app/(provider)/provider/page.tsx

export default function ProviderDashboardPage() {
  const { patients, isLoading } = usePatients()
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null)
  
  return (
    <AppShell
      sidebar={<ProviderSidebar />}
      header={<GreetingHeader user={currentUser} />}
    >
      {/* Real data flows into organisms */}
      <div className="col-span-8">
        <PatientCardStack 
          patients={patients} 
          onSelect={setSelectedPatient}
        />
        <TaskStream tasks={todayTasks} />
      </div>
      
      <div className="col-span-4">
        <SmartAlerts alerts={criticalAlerts} />
        <PatientDetail patient={selectedPatient} />
      </div>
    </AppShell>
  )
}
```

---

### 1.3 Component Hierarchy & Composition

#### The Composition Pattern

Composition allows components to be flexible by accepting children or render props rather than being prescriptive about their content.

```typescript
// ❌ Bad: Prescriptive - can't customize content
function AlertCard({ title, message, type }) {
  return (
    <div className={`alert alert-${type}`}>
      <h4>{title}</h4>
      <p>{message}</p>
    </div>
  )
}

// ✅ Good: Composable - flexible content
interface AlertCardProps {
  children: React.ReactNode
  className?: string
}

function AlertCard({ children, className }: AlertCardProps) {
  return (
    <div className={cn("rounded-lg border p-4", className)}>
      {children}
    </div>
  )
}

// Usage: Complete flexibility
<AlertCard className="bg-red-50 border-red-200">
  <div className="flex items-center gap-2">
    <AlertIcon className="text-red-500" />
    <div>
      <h4 className="font-semibold text-red-900">Critical Alert</h4>
      <p className="text-sm text-red-700">Patient vitals abnormal</p>
    </div>
  </div>
  <Button variant="outline" size="sm" className="mt-3">
    View Details
  </Button>
</AlertCard>
```

#### Compound Components Pattern

Related components that work together, sharing implicit state.

```typescript
// Compound Component: Tabs
// src/components/ui/tabs.tsx (simplified)

const TabsContext = React.createContext<{
  activeTab: string
  setActiveTab: (id: string) => void
} | null>(null)

export function Tabs({ children, defaultTab }: TabsProps) {
  const [activeTab, setActiveTab] = useState(defaultTab)
  
  return (
    <TabsContext.Provider value={{ activeTab, setActiveTab }}>
      <div className="w-full">{children}</div>
    </TabsContext.Provider>
  )
}

export function TabList({ children }: { children: React.ReactNode }) {
  return <div className="flex border-b">{children}</div>
}

export function Tab({ id, children }: { id: string; children: React.ReactNode }) {
  const ctx = useContext(TabsContext)
  const isActive = ctx?.activeTab === id
  
  return (
    <button
      onClick={() => ctx?.setActiveTab(id)}
      className={cn(
        "px-4 py-2 border-b-2 transition-colors",
        isActive 
          ? "border-primary text-primary" 
          : "border-transparent text-muted-foreground"
      )}
    >
      {children}
    </button>
  )
}

export function TabPanel({ id, children }: { id: string; children: React.ReactNode }) {
  const ctx = useContext(TabsContext)
  if (ctx?.activeTab !== id) return null
  return <div className="py-4">{children}</div>
}

// Usage
<Tabs defaultTab="overview">
  <TabList>
    <Tab id="overview">Overview</Tab>
    <Tab id="vitals">Vitals</Tab>
    <Tab id="history">History</Tab>
  </TabList>
  <TabPanel id="overview">...</TabPanel>
  <TabPanel id="vitals">...</TabPanel>
  <TabPanel id="history">...</TabPanel>
</Tabs>
```

---

### 1.4 Variants and States

#### State Matrix for Components

Every interactive component must handle these states:

| State | Visual Cue | Interaction |
|-------|------------|-------------|
| **Default** | Base styling | Fully functional |
| **Hover** | Slight elevation/color change | Mouse over |
| **Active/Pressed** | Scale down, darker shade | Click/tap down |
| **Focus** | Ring outline | Keyboard navigation |
| **Disabled** | Opacity 50%, no pointer | Not interactive |
| **Loading** | Spinner, reduced opacity | Processing |
| **Error** | Red border/icon | Invalid state |
| **Success** | Green check/icon | Valid/completed |

```typescript
// Button with comprehensive states
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'destructive' | 'outline' | 'ghost' | 'link'
  size?: 'sm' | 'md' | 'lg' | 'icon'
  loading?: boolean
  fullWidth?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, loading, disabled, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          // Base
          "inline-flex items-center justify-center rounded-lg font-medium transition-all",
          
          // Variants
          variant === 'default' && "bg-primary text-primary-foreground",
          variant === 'destructive' && "bg-destructive text-white",
          variant === 'outline' && "border-2 border-input bg-transparent",
          
          // Sizes
          size === 'sm' && "h-8 px-3 text-sm",
          size === 'md' && "h-10 px-4",
          size === 'lg' && "h-12 px-6 text-lg",
          
          // States
          !disabled && !loading && "hover:opacity-90 active:scale-[0.98]",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          (disabled || loading) && "opacity-50 cursor-not-allowed",
          
          className
        )}
        {...props}
      >
        {loading && (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        )}
        {children}
      </button>
    )
  }
)
```

#### Variant-Driven Design with CVA

Class Variance Authority (CVA) is the gold standard for managing component variants.

```typescript
import { cva, type VariantProps } from "class-variance-authority"

// Define all variants in one place
const cardVariants = cva(
  // Base classes applied to all variants
  "rounded-xl border transition-all duration-200",
  {
    variants: {
      // Visual priority/importance
      priority: {
        default: "bg-card border-border shadow-sm",
        critical: "bg-red-50 border-red-200 shadow-md shadow-red-100",
        warning: "bg-amber-50 border-amber-200",
        success: "bg-emerald-50 border-emerald-200",
        info: "bg-blue-50 border-blue-200",
      },
      // Size variants
      size: {
        sm: "p-3",
        md: "p-5",
        lg: "p-6",
      },
      // Interaction states
      interactive: {
        true: "cursor-pointer hover:shadow-md hover:-translate-y-0.5",
        false: "",
      },
      // Selection state
      selected: {
        true: "ring-2 ring-primary ring-offset-2",
        false: "",
      },
    },
    // Default values
    defaultVariants: {
      priority: "default",
      size: "md",
      interactive: false,
      selected: false,
    },
    // Compound variants for specific combinations
    compoundVariants: [
      {
        priority: "critical",
        interactive: true,
        class: "hover:bg-red-100",
      },
    ],
  }
)

// Type inference from CVA
type CardVariants = VariantProps<typeof cardVariants>

interface StatusCardProps extends CardVariants {
  children: React.ReactNode
  onClick?: () => void
}

export function StatusCard({ 
  children, 
  onClick,
  ...variants 
}: StatusCardProps) {
  return (
    <div 
      className={cardVariants(variants)}
      onClick={onClick}
    >
      {children}
    </div>
  )
}

// Usage examples
<StatusCard priority="critical" size="lg" interactive>
  Emergency Alert
</StatusCard>

<StatusCard priority="default" size="sm">
  Regular Information
</StatusCard>
```

---

### 1.5 Sajid's Component Philosophy

Based on Sajid's design approach (@whosajid), these principles are emphasized:

#### 1. Typography-First Design
> "The 80% of UI Design is Typography"

Components should prioritize readable, well-spaced text:

```typescript
// Typography-first component structure
function PatientSummary({ patient }: { patient: Patient }) {
  return (
    <div className="space-y-1">
      {/* Primary text: High contrast, larger */}
      <h3 className="text-base font-semibold text-foreground leading-tight">
        {patient.name}
      </h3>
      
      {/* Secondary text: Muted, smaller */}
      <p className="text-sm text-muted-foreground">
        {patient.id} • {patient.age} years
      </p>
      
      {/* Tertiary text: Very subtle */}
      <p className="text-xs text-muted-foreground/60">
        Last updated {patient.lastUpdated}
      </p>
    </div>
  )
}
```

#### 2. Consistent Spacing Scale

Use a limited, consistent spacing system:

```typescript
// Spacing scale (Tailwind)
const spacing = {
  xs: '0.5rem',   // 8px  - Tight groupings
  sm: '0.75rem',  // 12px - Related elements
  md: '1rem',     // 16px - Standard padding
  lg: '1.5rem',   // 24px - Section breaks
  xl: '2rem',     // 32px - Major sections
  '2xl': '3rem',  // 48px - Page-level spacing
}

// Component using consistent spacing
function InfoBlock({ title, children }: InfoBlockProps) {
  return (
    <div className="space-y-3">           {/* sm gap between elements */}
      <h4 className="font-medium">{title}</h4>
      <div className="p-4 bg-muted rounded-lg">  {/* md padding */}
        {children}
      </div>
    </div>
  )
}
```

#### 3. Restraint in Color

Sajid's minimal approach uses color purposefully:

```typescript
// Color strategy
const colorStrategy = {
  // 90% of UI
  neutral: {
    background: '#fafafa',
    foreground: '#18181b',
    muted: '#71717a',
    border: '#e4e4e7',
  },
  // 10% for emphasis
  accent: {
    primary: '#64748b',    // Single accent
    destructive: '#ef4444', // Only for errors/alerts
  }
}

// Component using restrained color
function PriorityBadge({ level }: { level: PriorityLevel }) {
  // Monochromatic with single red for critical
  const styles = {
    critical: 'border-l-2 border-red-400 bg-red-50',
    high: 'border-l-2 border-zinc-400 bg-zinc-100', 
    medium: 'border-l-2 border-zinc-300 bg-zinc-50',
    low: 'border-l-2 border-zinc-200 bg-white',
  }
  
  return (
    <span className={cn("px-3 py-1.5 rounded text-sm", styles[level])}>
      {level}
    </span>
  )
}
```

---

## 2. Code Examples & Patterns

### 2.1 React Component Patterns

#### Pattern 1: The Polymorphic Component

Components that can render as different HTML elements while maintaining type safety.

```typescript
import { Slot } from "@radix-ui/react-slot"

interface PolymorphicProps {
  asChild?: boolean
  children: React.ReactNode
}

// Can render as button OR wrap child element
function Button({ asChild, children, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : "button"
  return <Comp {...props}>{children}</Comp>
}

// Usage: Renders as anchor tag but with button styling
<Button asChild>
  <a href="/dashboard">Go to Dashboard</a>
</Button>
```

#### Pattern 2: Render Props for Flexibility

```typescript
interface DataTableProps<T> {
  data: T[]
  columns: Array<{
    key: keyof T
    header: string
    render?: (value: T[keyof T], row: T) => React.ReactNode
  }>
}

function DataTable<T>({ data, columns }: DataTableProps<T>) {
  return (
    <table>
      <thead>
        <tr>
          {columns.map(col => <th key={String(col.key)}>{col.header}</th>)}
        </tr>
      </thead>
      <tbody>
        {data.map((row, i) => (
          <tr key={i}>
            {columns.map(col => (
              <td key={String(col.key)}>
                {/* Custom render or default */}
                {col.render 
                  ? col.render(row[col.key], row)
                  : String(row[col.key])
                }
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

// Usage with custom rendering
<DataTable
  data={patients}
  columns={[
    { key: 'name', header: 'Patient' },
    { 
      key: 'status', 
      header: 'Status',
      render: (value) => (
        <Badge variant={value === 'critical' ? 'destructive' : 'default'}>
          {value}
        </Badge>
      )
    },
    {
      key: 'lastVisit',
      header: 'Last Visit',
      render: (value) => formatRelativeTime(value as string)
    }
  ]}
/>
```

#### Pattern 3: Controlled vs Uncontrolled

```typescript
interface InputProps {
  // Uncontrolled: Component manages state
  defaultValue?: string
  
  // Controlled: Parent manages state  
  value?: string
  onChange?: (value: string) => void
}

function SmartInput({ defaultValue, value, onChange }: InputProps) {
  // Determine mode
  const isControlled = value !== undefined
  
  // Internal state for uncontrolled mode
  const [internalValue, setInternalValue] = useState(defaultValue || '')
  
  // Unified value getter
  const currentValue = isControlled ? value : internalValue
  
  // Unified change handler
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value
    
    if (!isControlled) {
      setInternalValue(newValue)
    }
    
    onChange?.(newValue)
  }
  
  return (
    <input 
      value={currentValue}
      onChange={handleChange}
    />
  )
}
```

#### Pattern 4: Component with Forwarded Ref

```typescript
import * as React from "react"

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'outline'
}

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = 'default', ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "rounded-lg",
          variant === 'default' && "bg-card border shadow-sm",
          variant === 'outline' && "border-2 border-dashed",
          className
        )}
        {...props}
      />
    )
  }
)
Card.displayName = "Card"  // Important for debugging!

export { Card }
```

---

### 2.2 Tailwind Component Classes

#### The `cn()` Utility Pattern

```typescript
// lib/utils.ts
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Why this matters:
// clsx: Conditionally joins class names
// twMerge: Resolves Tailwind class conflicts (e.g., px-2 px-4 → px-4)
```

#### Semantic Token Classes

Always use design tokens instead of hardcoded values:

```typescript
// ✅ CORRECT: Semantic tokens
<div className="bg-card text-foreground border-border">

// ❌ WRONG: Hardcoded values  
<div className="bg-white text-zinc-900 border-zinc-200">
```

#### Component Token Reference

| Use Case | Token Class | Variable |
|----------|-------------|----------|
| Card background | `bg-card` | `--card` |
| Page background | `bg-background` | `--background` |
| Muted/secondary bg | `bg-muted` | `--muted` |
| Primary text | `text-foreground` | `--foreground` |
| Secondary text | `text-muted-foreground` | `--muted-foreground` |
| Borders | `border-border` | `--border` |
| Accent color | `bg-accent` / `text-accent` | `--accent` |
| Destructive | `text-destructive` | `--destructive` |

#### Responsive Component Pattern

```typescript
function ResponsiveStatsGrid({ stats }: { stats: Stat[] }) {
  return (
    <div className="grid gap-4
      grid-cols-1      /* Mobile: 1 column */
      sm:grid-cols-2   /* Tablet: 2 columns */
      lg:grid-cols-4   /* Desktop: 4 columns */
    ">
      {stats.map(stat => (
        <StatCard 
          key={stat.id}
          className="h-auto sm:h-32 lg:h-40"  /* Responsive heights */
          {...stat} 
        />
      ))}
    </div>
  )
}
```

---

### 2.3 Props and Variants Architecture

#### Props Naming Conventions

| Prop Type | Convention | Example |
|-----------|------------|---------|
| Boolean flags | `is*` or `has*` | `isActive`, `hasError` |
| Event handlers | `on*` + Verb | `onSelect`, `onDismiss` |
| Render functions | `render*` | `renderItem`, `renderEmpty` |
| Content | Simple nouns | `title`, `description`, `icon` |
| Variants | Category name | `size`, `variant`, `color` |
| Refs | `*Ref` | `triggerRef`, `containerRef` |

#### Complete Props Interface Template

```typescript
interface ComponentProps {
  // Content
  children?: React.ReactNode
  label?: string
  description?: string
  
  // Appearance
  variant?: 'default' | 'outline' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  className?: string
  
  // State
  isLoading?: boolean
  isDisabled?: boolean
  isActive?: boolean
  
  // Interaction
  onClick?: (event: React.MouseEvent) => void
  onFocus?: () => void
  onBlur?: () => void
  
  // Ref forwarding
  ref?: React.Ref<HTMLButtonElement>
}
```

---

### 2.4 Composition Patterns

#### The "Slots" Pattern

```typescript
interface PageHeaderSlots {
  title?: React.ReactNode
  subtitle?: React.ReactNode
  actions?: React.ReactNode
  breadcrumbs?: React.ReactNode
}

function PageHeader({ 
  title, 
  subtitle, 
  actions, 
  breadcrumbs 
}: PageHeaderSlots) {
  return (
    <header className="border-b pb-6 mb-6">
      {breadcrumbs && (
        <nav className="mb-2">{breadcrumbs}</nav>
      )}
      <div className="flex items-start justify-between">
        <div>
          {title && (
            <h1 className="text-2xl font-bold">{title}</h1>
          )}
          {subtitle && (
            <p className="text-muted-foreground mt-1">{subtitle}</p>
          )}
        </div>
        {actions && (
          <div className="flex items-center gap-2">{actions}</div>
        )}
      </div>
    </header>
  )
}

// Flexible usage
<PageHeader
  breadcrumbs={<Breadcrumb items={path} />}
  title="Patient Dashboard"
  subtitle="View and manage patient records"
  actions={
    <>
      <Button variant="outline">Export</Button>
      <Button>Add Patient</Button>
    </>
  }
/>
```

---

### 2.5 Storybook Documentation

#### Component Story Structure

```typescript
// Button.stories.tsx
import type { Meta, StoryObj } from '@storybook/react'
import { Button } from './Button'

const meta: Meta<typeof Button> = {
  title: 'UI/Button',
  component: Button,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'destructive', 'outline', 'ghost', 'link'],
    },
    size: {
      control: 'select', 
      options: ['default', 'sm', 'lg', 'icon'],
    },
  },
}

export default meta
type Story = StoryObj<typeof meta>

// Base story
export const Default: Story = {
  args: {
    children: 'Button',
  },
}

// Variant stories
export const Destructive: Story = {
  args: {
    variant: 'destructive',
    children: 'Delete',
  },
}

export const Loading: Story = {
  args: {
    loading: true,
    children: 'Saving...',
  },
}

// Interaction testing
export const Clickable: Story = {
  args: {
    children: 'Click me',
    onClick: () => alert('Clicked!'),
  },
}
```

---

## 3. Hospital SaaS Context (Khanect OMNI)

### 3.1 Patient Card Components

#### Patient List Item (Connected Pattern)

```typescript
// src/components/dashboard/PatientList.tsx

interface PatientListItemProps {
  patient: Patient
  isSelected?: boolean
  onSelect?: (patient: Patient) => void
  index: number
  totalCount: number
}

export function PatientListItem({
  patient,
  isSelected,
  onSelect,
  index,
  totalCount
}: PatientListItemProps) {
  const config = visitTypeConfig[patient.visitType]
  const IconComponent = config.icon
  
  // Determine which inverted corners to show based on position
  const showTopCorner = isSelected && index > 0
  const showBottomCorner = isSelected && index < totalCount - 1
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      onClick={() => onSelect?.(patient)}
      className={cn(
        'group flex items-center gap-4 p-4 cursor-pointer transition-all',
        'relative overflow-visible',
        isSelected
          ? 'bg-zinc-700/80 backdrop-blur-xl rounded-2xl rounded-r-none z-10'
          : 'bg-card hover:bg-muted border border-border rounded-2xl'
      )}
    >
      {/* Inverted corners for connection effect */}
      {showTopCorner && (
        <InvertedCorner position="top-right" color="bg-zinc-700/80" />
      )}
      {showBottomCorner && (
        <InvertedCorner position="bottom-right" color="bg-zinc-700/80" />
      )}
      
      {/* Priority indicator - subtle left border */}
      {!isSelected && (
        <div className={cn(
          'absolute left-0 top-3 bottom-3 w-0.5 rounded-full',
          patient.priority === 'critical' && 'bg-red-400',
          patient.priority === 'high' && 'bg-zinc-400',
          patient.priority === 'medium' && 'bg-zinc-300',
          patient.priority === 'low' && 'bg-zinc-200',
        )} />
      )}
      
      {/* Avatar with dynamic icon */}
      <div className={cn(
        'h-10 w-10 rounded-full flex items-center justify-center shrink-0',
        isSelected ? 'bg-white/90' : config.iconBg
      )}>
        <IconComponent className={cn(
          'h-4 w-4',
          isSelected ? 'text-zinc-800' : 'text-white'
        )} />
      </div>
      
      {/* Patient info */}
      <div className="flex-1 min-w-0">
        <p className={cn(
          "text-sm font-medium truncate",
          isSelected ? "text-white" : "text-foreground"
        )}>
          {patient.name}
        </p>
        <p className={cn(
          "text-xs truncate mt-0.5",
          isSelected ? "text-white/70" : "text-muted-foreground"
        )}>
          {patient.visitType}
        </p>
      </div>
      
      {/* Time badge */}
      <div className={cn(
        'px-3 py-1.5 rounded-full text-center bg-card border border-border',
        isSelected ? 'absolute right-8' : 'absolute right-4'
      )}>
        <span className="text-xs font-medium text-muted-foreground">
          {patient.time}
        </span>
      </div>
    </motion.div>
  )
}
```

🏥 **Hospital Context:**  
Patient cards prioritize **scannability** and **priority recognition**. The subtle left border immediately communicates urgency without overwhelming the interface with color. The connected card pattern (with inverted corners) visually links the list item to its detail panel.

---

### 3.2 Alert/Notification Components

#### Smart Alerts for Clinical Context

```typescript
// src/components/provider/SmartAlerts.tsx

type AlertLevel = 'critical' | 'warning' | 'info'
type AlertType = 'vitals' | 'medication' | 'lab' | 'scheduling'

interface SmartAlert {
  id: string
  level: AlertLevel
  type: AlertType
  title: string
  message: string
  patientName?: string
  patientId?: string
  timestamp: Date
  actions?: Array<{
    label: string
    onClick: () => void
  }>
}

const alertStyles: Record<AlertLevel, {
  container: string
  icon: string
  iconBg: string
  border: string
}> = {
  critical: {
    container: 'bg-red-50 border-red-200',
    icon: 'text-red-600',
    iconBg: 'bg-red-100',
    border: 'border-red-200',
  },
  warning: {
    container: 'bg-amber-50 border-amber-200',
    icon: 'text-amber-600',
    iconBg: 'bg-amber-100',
    border: 'border-amber-200',
  },
  info: {
    container: 'bg-blue-50 border-blue-200',
    icon: 'text-blue-600',
    iconBg: 'bg-blue-100',
    border: 'border-blue-200',
  },
}

const alertIcons: Record<AlertType, LucideIcon> = {
  vitals: Activity,
  medication: Pill,
  lab: FlaskConical,
  scheduling: Calendar,
}

export function SmartAlertCard({ 
  alert, 
  onDismiss 
}: { 
  alert: SmartAlert
  onDismiss?: (id: string) => void 
}) {
  const styles = alertStyles[alert.level]
  const Icon = alertIcons[alert.type]
  
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className={cn(
        "rounded-lg border p-4 relative",
        styles.container
      )}
    >
      {/* Pulsing indicator for critical */}
      {alert.level === 'critical' && (
        <span className="absolute top-4 right-4 flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
        </span>
      )}
      
      <div className="flex gap-3">
        {/* Icon */}
        <div className={cn("h-10 w-10 rounded-full flex items-center justify-center shrink-0", styles.iconBg)}>
          <Icon className={cn("h-5 w-5", styles.icon)} />
        </div>
        
        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 className={cn("font-semibold text-sm", styles.icon)}>
              {alert.title}
            </h4>
            <span className="text-xs text-muted-foreground">
              {formatDistanceToNow(alert.timestamp, { addSuffix: true })}
            </span>
          </div>
          
          {alert.patientName && (
            <p className="text-xs font-medium mt-0.5">
              {alert.patientName} 
              <span className="text-muted-foreground">({alert.patientId})</span>
            </p>
          )}
          
          <p className="text-sm text-foreground/80 mt-1">
            {alert.message}
          </p>
          
          {/* Actions */}
          {alert.actions && (
            <div className="flex gap-2 mt-3">
              {alert.actions.map((action, i) => (
                <Button
                  key={i}
                  size="sm"
                  variant={i === 0 ? "default" : "outline"}
                  onClick={action.onClick}
                >
                  {action.label}
                </Button>
              ))}
            </div>
          )}
        </div>
        
        {/* Dismiss button */}
        {onDismiss && (
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0 h-8 w-8"
            onClick={() => onDismiss(alert.id)}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>
    </motion.div>
  )
}
```

🏥 **Hospital Context:**  
Alerts in medical interfaces follow strict visual hierarchy:
- **Critical (Red)**: Life-threatening situations requiring immediate action
- **Warning (Amber)**: Attention needed soon
- **Info (Blue)**: FYI, non-urgent notifications

The pulsing animation on critical alerts draws attention without being distracting.

---

### 3.3 Data Table Components

#### Medical Data Table with Sorting and Filtering

```typescript
// src/components/ui/data-table.tsx

interface Column<T> {
  key: keyof T | string
  header: string
  width?: string
  sortable?: boolean
  align?: 'left' | 'center' | 'right'
  render?: (row: T) => React.ReactNode
}

interface DataTableProps<T> {
  data: T[]
  columns: Column<T>[]
  keyExtractor: (row: T) => string
  isLoading?: boolean
  onRowClick?: (row: T) => void
  selectedIds?: Set<string>
  emptyMessage?: string
}

export function DataTable<T>({
  data,
  columns,
  keyExtractor,
  isLoading,
  onRowClick,
  selectedIds,
  emptyMessage = "No data available"
}: DataTableProps<T>) {
  const [sortConfig, setSortConfig] = useState<{
    key: string
    direction: 'asc' | 'desc'
  } | null>(null)
  
  // Sort handler
  const handleSort = (key: string) => {
    setSortConfig(current => {
      if (!current || current.key !== key) {
        return { key, direction: 'asc' }
      }
      if (current.direction === 'asc') {
        return { key, direction: 'desc' }
      }
      return null
    })
  }
  
  // Loading skeleton
  if (isLoading) {
    return (
      <div className="rounded-lg border">
        <div className="p-4 space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex gap-4">
              <Skeleton className="h-4 flex-1" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-32" />
            </div>
          ))}
        </div>
      </div>
    )
  }
  
  // Empty state
  if (data.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center">
        <p className="text-muted-foreground">{emptyMessage}</p>
      </div>
    )
  }
  
  return (
    <div className="rounded-lg border overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            {columns.map(column => (
              <TableHead
                key={String(column.key)}
                className={cn(
                  column.sortable && "cursor-pointer hover:bg-muted",
                  column.align === 'center' && "text-center",
                  column.align === 'right' && "text-right"
                )}
                style={{ width: column.width }}
                onClick={() => column.sortable && handleSort(String(column.key))}
              >
                <div className="flex items-center gap-1">
                  {column.header}
                  {column.sortable && sortConfig?.key === column.key && (
                    sortConfig.direction === 'asc' 
                      ? <ChevronUp className="h-4 w-4" />
                      : <ChevronDown className="h-4 w-4" />
                  )}
                </div>
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map(row => {
            const rowId = keyExtractor(row)
            const isSelected = selectedIds?.has(rowId)
            
            return (
              <TableRow
                key={rowId}
                className={cn(
                  onRowClick && "cursor-pointer hover:bg-muted/50",
                  isSelected && "bg-primary/5"
                )}
                onClick={() => onRowClick?.(row)}
              >
                {columns.map(column => (
                  <TableCell
                    key={`${rowId}-${String(column.key)}`}
                    className={cn(
                      column.align === 'center' && "text-center",
                      column.align === 'right' && "text-right"
                    )}
                  >
                    {column.render 
                      ? column.render(row)
                      : String(row[column.key as keyof T] ?? '')
                    }
                  </TableCell>
                ))}
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}

// Usage for patient list
<DataTable
  data={patients}
  keyExtractor={p => p.id}
  columns={[
    {
      key: 'name',
      header: 'Patient Name',
      sortable: true,
      render: (p) => (
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarFallback>{p.name[0]}</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium">{p.name}</p>
            <p className="text-xs text-muted-foreground">{p.id}</p>
          </div>
        </div>
      )
    },
    {
      key: 'status',
      header: 'Status',
      render: (p) => (
        <Badge variant={p.status === 'critical' ? 'destructive' : 'default'}>
          {p.status}
        </Badge>
      )
    },
    {
      key: 'room',
      header: 'Room',
      align: 'center'
    },
    {
      key: 'admissionDate',
      header: 'Admitted',
      sortable: true,
      render: (p) => formatDate(p.admissionDate)
    }
  ]}
  onRowClick={handlePatientSelect}
/>
```

---

### 3.4 Form Inputs for Medical Data

#### Specialized Medical Input Components

```typescript
// Form input with validation states
interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  helperText?: string
  unit?: string
  icon?: LucideIcon
}

export function FormInput({
  label,
  error,
  helperText,
  unit,
  icon: Icon,
  className,
  ...props
}: FormInputProps) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={props.id} className="text-sm font-medium">
        {label}
      </Label>
      
      <div className="relative">
        {Icon && (
          <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        )}
        
        <Input
          className={cn(
            Icon && "pl-10",
            unit && "pr-12",
            error && "border-destructive focus-visible:ring-destructive",
            className
          )}
          aria-invalid={!!error}
          aria-describedby={error ? `${props.id}-error` : undefined}
          {...props}
        />
        
        {unit && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
            {unit}
          </span>
        )}
      </div>
      
      {error ? (
        <p id={`${props.id}-error`} className="text-xs text-destructive flex items-center gap-1">
          <AlertCircle className="h-3 w-3" />
          {error}
        </p>
      ) : helperText ? (
        <p className="text-xs text-muted-foreground">{helperText}</p>
      ) : null}
    </div>
  )
}

// Vital sign input with range validation
interface VitalInputProps {
  label: string
  value: number | ''
  unit: string
  min: number
  max: number
  normalRange: [number, number]
  onChange: (value: number | '') => void
}

export function VitalInput({
  label,
  value,
  unit,
  min,
  max,
  normalRange,
  onChange
}: VitalInputProps) {
  const isAbnormal = value !== '' && (value < normalRange[0] || value > normalRange[1])
  const isCritical = value !== '' && (value < min || value > max)
  
  return (
    <div className={cn(
      "p-4 rounded-lg border transition-colors",
      isCritical && "border-destructive bg-red-50",
      isAbnormal && !isCritical && "border-amber-400 bg-amber-50",
      !isAbnormal && "border-border bg-card"
    )}>
      <div className="flex items-center justify-between mb-2">
        <Label className="text-sm font-medium">{label}</Label>
        <span className="text-xs text-muted-foreground">
          Normal: {normalRange[0]}-{normalRange[1]} {unit}
        </span>
      </div>
      
      <div className="flex items-center gap-2">
        <Input
          type="number"
          value={value}
          onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))}
          className={cn(
            "text-lg font-semibold",
            isCritical && "border-destructive text-destructive",
            isAbnormal && !isCritical && "border-amber-400 text-amber-600"
          )}
        />
        <span className="text-sm font-medium text-muted-foreground">{unit}</span>
      </div>
      
      {isCritical && (
        <p className="text-xs text-destructive mt-2 flex items-center gap-1">
          <AlertCircle className="h-3 w-3" />
          Critical value - immediate attention required
        </p>
      )}
    </div>
  )
}
```

---

### 3.5 Button Patterns

#### Action Button Hierarchy

```typescript
// Button hierarchy for medical interfaces
const buttonHierarchy = {
  // Primary: Main action on the page
  primary: {
    style: "bg-primary text-primary-foreground hover:bg-primary/90",
    usage: "Save, Submit, Create, Confirm"
  },
  
  // Secondary: Alternative to primary
  secondary: {
    style: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
    usage: "Edit, Update, Change"
  },
  
  // Outline: Less prominent actions
  outline: {
    style: "border border-input bg-background hover:bg-accent",
    usage: "Cancel, Back, Filter"
  },
  
  // Ghost: Minimal visual presence
  ghost: {
    style: "hover:bg-accent hover:text-accent-foreground",
    usage: "Close, Dismiss, Menu"
  },
  
  // Destructive: Dangerous actions
  destructive: {
    style: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
    usage: "Delete, Remove, Discharge"
  }
}

// Action button group for patient actions
interface PatientActionButtonsProps {
  onView: () => void
  onEdit: () => void
  onDelete: () => void
  onPrint?: () => void
  deleteConfirm?: boolean
}

export function PatientActionButtons({
  onView,
  onEdit,
  onDelete,
  onPrint,
  deleteConfirm = true
}: PatientActionButtonsProps) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  
  return (
    <div className="flex items-center gap-2">
      <Button variant="outline" size="sm" onClick={onView}>
        <Eye className="mr-2 h-4 w-4" />
        View
      </Button>
      
      <Button variant="outline" size="sm" onClick={onEdit}>
        <Edit className="mr-2 h-4 w-4" />
        Edit
      </Button>
      
      {onPrint && (
        <Button variant="ghost" size="icon" onClick={onPrint}>
          <Printer className="h-4 w-4" />
        </Button>
      )}
      
      {deleteConfirm ? (
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
              <Trash2 className="h-4 w-4" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Patient Record?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. The patient record will be permanently removed.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={onDelete} className="bg-destructive">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      ) : (
        <Button variant="ghost" size="icon" onClick={onDelete} className="text-destructive">
          <Trash2 className="h-4 w-4" />
        </Button>
      )}
    </div>
  )
}
```

---

### 3.6 Modal/Dialog Components

#### Medical Dialog Patterns

```typescript
// Confirm dialog for critical actions
interface ConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  confirmLabel?: string
  cancelLabel?: string
  variant?: 'default' | 'destructive'
  onConfirm: () => void
  requireText?: string  // Require typing text to confirm
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = 'default',
  onConfirm,
  requireText
}: ConfirmDialogProps) {
  const [confirmText, setConfirmText] = useState('')
  const canConfirm = !requireText || confirmText === requireText
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className={cn(
            "flex items-center gap-2",
            variant === 'destructive' && "text-destructive"
          )}>
            {variant === 'destructive' && <AlertTriangle className="h-5 w-5" />}
            {title}
          </DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        
        {requireText && (
          <div className="space-y-2 py-4">
            <Label>
              Type "<strong>{requireText}</strong>" to confirm
            </Label>
            <Input
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder={`Type ${requireText}`}
            />
          </div>
        )}
        
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {cancelLabel}
          </Button>
          <Button
            variant={variant === 'destructive' ? 'destructive' : 'default'}
            onClick={onConfirm}
            disabled={!canConfirm}
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// Side panel for patient details
interface SidePanelProps {
  open: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
  footer?: React.ReactNode
}

export function SidePanel({ open, onClose, title, children, footer }: SidePanelProps) {
  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader className="pb-4 border-b">
          <SheetTitle>{title}</SheetTitle>
        </SheetHeader>
        
        <div className="py-6">
          {children}
        </div>
        
        {footer && (
          <SheetFooter className="border-t pt-4">
            {footer}
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  )
}
```

---

### 3.7 Status Badges and Indicators

```typescript
// Priority badge with icon
type Priority = 'critical' | 'high' | 'medium' | 'low' | 'routine'

interface PriorityBadgeProps {
  priority: Priority
  showIcon?: boolean
  size?: 'sm' | 'md' | 'lg'
}

const priorityConfig: Record<Priority, {
  label: string
  variant: BadgeProps['variant']
  icon: LucideIcon
  pulse?: boolean
}> = {
  critical: {
    label: 'Critical',
    variant: 'destructive',
    icon: AlertOctagon,
    pulse: true
  },
  high: {
    label: 'High',
    variant: 'default',
    icon: AlertCircle
  },
  medium: {
    label: 'Medium',
    variant: 'secondary',
    icon: AlertTriangle
  },
  low: {
    label: 'Low',
    variant: 'outline',
    icon: Info
  },
  routine: {
    label: 'Routine',
    variant: 'outline',
    icon: CheckCircle2
  }
}

export function PriorityBadge({ priority, showIcon = true, size = 'md' }: PriorityBadgeProps) {
  const config = priorityConfig[priority]
  const Icon = config.icon
  
  return (
    <Badge 
      variant={config.variant}
      className={cn(
        "font-medium",
        size === 'sm' && "text-xs",
        size === 'lg' && "text-sm px-3 py-1",
        config.pulse && "animate-pulse"
      )}
    >
      {showIcon && <Icon className="mr-1 h-3 w-3" />}
      {config.label}
    </Badge>
  )
}

// Status dot indicator
interface StatusDotProps {
  status: 'online' | 'offline' | 'busy' | 'away'
  label?: string
}

const statusColors = {
  online: 'bg-emerald-500',
  offline: 'bg-zinc-400',
  busy: 'bg-red-500',
  away: 'bg-amber-500'
}

export function StatusDot({ status, label }: StatusDotProps) {
  return (
    <div className="flex items-center gap-2">
      <span className="relative flex h-2.5 w-2.5">
        {status === 'online' && (
          <span className={cn(
            "animate-ping absolute inline-flex h-full w-full rounded-full opacity-75",
            statusColors[status]
          )} />
        )}
        <span className={cn(
          "relative inline-flex rounded-full h-2.5 w-2.5",
          statusColors[status]
        )} />
      </span>
      {label && <span className="text-xs text-muted-foreground">{label}</span>}
    </div>
  )
}
```

---

### 3.8 Consistency Across Personas

Each persona in Khanect OMNI shares core components but with context-specific configurations:

```typescript
// Shared component with persona-specific defaults
interface ActionCardProps {
  title: string
  description: string
  actionLabel: string
  onAction: () => void
  persona: 'admin' | 'provider' | 'fulfillment' | 'facilities'
  priority?: 'normal' | 'high' | 'urgent'
}

const personaConfig = {
  admin: {
    iconBg: 'bg-blue-100',
    iconColor: 'text-blue-600',
    actionVariant: 'outline' as const
  },
  provider: {
    iconBg: 'bg-emerald-100', 
    iconColor: 'text-emerald-600',
    actionVariant: 'default' as const
  },
  fulfillment: {
    iconBg: 'bg-purple-100',
    iconColor: 'text-purple-600', 
    actionVariant: 'default' as const
  },
  facilities: {
    iconBg: 'bg-orange-100',
    iconColor: 'text-orange-600',
    actionVariant: 'default' as const
  }
}

export function PersonaActionCard({
  title,
  description,
  actionLabel,
  onAction,
  persona,
  priority = 'normal'
}: ActionCardProps) {
  const config = personaConfig[persona]
  
  return (
    <Card className={cn(
      priority === 'urgent' && "border-red-200 shadow-red-100"
    )}>
      <CardContent className="p-5">
        <div className="flex items-start gap-4">
          <div className={cn("h-10 w-10 rounded-lg flex items-center justify-center", config.iconBg)}>
            {persona === 'admin' && <BarChart3 className={cn("h-5 w-5", config.iconColor)} />}
            {persona === 'provider' && <Stethoscope className={cn("h-5 w-5", config.iconColor)} />}
            {persona === 'fulfillment' && <Package className={cn("h-5 w-5", config.iconColor)} />}
            {persona === 'facilities' && <Wrench className={cn("h-5 w-5", config.iconColor)} />}
          </div>
          
          <div className="flex-1">
            <h3 className="font-semibold">{title}</h3>
            <p className="text-sm text-muted-foreground mt-1">{description}</p>
          </div>
        </div>
        
        <Button 
          variant={config.actionVariant}
          className="w-full mt-4"
          onClick={onAction}
        >
          {actionLabel}
        </Button>
      </CardContent>
    </Card>
  )
}
```

---

## 4. Design Specifications

### 4.1 Component Taxonomy

```
src/components/
├── ui/                    # Atoms - Primitive shadcn components
│   ├── button.tsx
│   ├── card.tsx
│   ├── input.tsx
│   ├── badge.tsx
│   └── ...
│
├── molecules/             # Simple combinations
│   ├── SearchBar.tsx
│   ├── FilterChip.tsx
│   ├── StatCard.tsx
│   └── ...
│
├── organisms/             # Complex sections
│   ├── PatientCard.tsx
│   ├── KanbanBoard.tsx
│   ├── Sidebar.tsx
│   └── ...
│
├── templates/             # Page layouts
│   ├── AppShell.tsx
│   ├── DashboardLayout.tsx
│   └── ...
│
└── feature-specific/      # Domain components
    ├── provider/
    ├── fulfillment/
    ├── facilities/
    └── admin/
```

### 4.2 Naming Conventions

| Element | Convention | Example |
|---------|------------|---------|
| Components | PascalCase | `PatientCard`, `DataTable` |
| Props interfaces | ComponentName + Props | `PatientCardProps` |
| Types | PascalCase | `PatientStatus`, `AlertLevel` |
| Constants | UPPER_SNAKE | `PRIORITY_CONFIG`, `ALERT_TYPES` |
| Utilities | camelCase | `formatDate`, `cn` |
| Hooks | use + camelCase | `usePatients`, `useAuth` |
| CSS classes | kebab-case | `patient-card`, `is-active` |
| Files | PascalCase for components | `PatientCard.tsx` |

### 4.3 State Definitions

```typescript
// Comprehensive state types
interface ComponentState {
  // Visual states
  visual: 'default' | 'hover' | 'active' | 'focus'
  
  // Data states
  data: 'empty' | 'loading' | 'loaded' | 'error' | 'stale'
  
  // Selection states
  selection: 'unselected' | 'selected' | 'indeterminate' | 'disabled'
  
  // Validation states (forms)
  validation: 'pristine' | 'dirty' | 'valid' | 'invalid'
  
  // Interaction states
  interaction: 'idle' | 'submitting' | 'success' | 'error'
}

// Implementation pattern
function useComponentState() {
  const [state, setState] = useState<{
    visual: ComponentState['visual']
    data: ComponentState['data']
  }>({
    visual: 'default',
    data: 'empty'
  })
  
  // State machine transitions
  const transition = {
    hover: () => setState(s => ({ ...s, visual: 'hover' })),
    activate: () => setState(s => ({ ...s, visual: 'active' })),
    focus: () => setState(s => ({ ...s, visual: 'focus' })),
    reset: () => setState(s => ({ ...s, visual: 'default' })),
    load: () => setState(s => ({ ...s, data: 'loading' })),
    succeed: () => setState(s => ({ ...s, data: 'loaded' })),
    fail: () => setState(s => ({ ...s, data: 'error' }))
  }
  
  return { state, transition }
}
```

### 4.4 Size Variants

| Size | Height | Padding | Font | Use Case |
|------|--------|---------|------|----------|
| **xs** | 24px | px-2 py-1 | text-xs | Tags, inline buttons |
| **sm** | 32px | px-3 py-1.5 | text-sm | Dense tables, toolbars |
| **md** | 40px | px-4 py-2 | text-sm | Default, most uses |
| **lg** | 48px | px-6 py-3 | text-base | Primary CTAs, mobile touch |
| **xl** | 56px | px-8 py-4 | text-lg | Hero sections, facilities |

### 4.5 Component Composition Rules

```typescript
// Rule 1: Components should be composable
// ✅ Good
<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
    <CardDescription>Description</CardDescription>
  </CardHeader>
  <CardContent>Content</CardContent>
  <CardFooter>Footer</CardFooter>
</Card>

// ❌ Bad - prescriptive
<DashboardCard 
  title="Title"
  description="Description"
  content={<div>Content</div>}
  footer={<div>Footer</div>}
/>

// Rule 2: Use data attributes for styling states
// ✅ Good
<button 
  data-state={isOpen ? 'open' : 'closed'}
  data-disabled={isDisabled}
>
  Toggle
</button>

// In CSS/Tailwind
// [data-state="open"]:animate-in
// [data-disabled="true"]:opacity-50

// Rule 3: Forward refs always
const Component = React.forwardRef<HTMLDivElement, Props>(
  (props, ref) => <div ref={ref} {...props} />
)
Component.displayName = "Component"

// Rule 4: Support asChild for polymorphism
function Button({ asChild, ...props }) {
  const Comp = asChild ? Slot : "button"
  return <Comp {...props} />
}

// Rule 5: Use semantic HTML
// ✅ Good
<button onClick={handleClick}>Action</button>

// ❌ Bad
<div onClick={handleClick}>Action</div>
```

---

## 5. Checklists

### 5.1 Component Audit Checklist

- [ ] **Purpose** - Does this component have a single, clear purpose?
- [ ] **Naming** - Is the name clear, descriptive, and following conventions?
- [ ] **Props** - Are props minimal, typed, and well-documented?
- [ ] **Defaults** - Are sensible defaults provided?
- [ ] **Composition** - Can this component be composed with others?
- [ ] **Accessibility** - Does it meet WCAG 2.1 AA standards?
- [ ] **Responsiveness** - Does it work on all screen sizes?
- [ ] **States** - Are all states (hover, focus, disabled, loading) handled?
- [ ] **Error Handling** - Are errors gracefully handled?
- [ ] **Performance** - Is it optimized (memoization, lazy loading)?
- [ ] **Tests** - Are there unit and integration tests?
- [ ] **Documentation** - Is it documented in Storybook?

### 5.2 Accessibility Checklist Per Component

- [ ] **Keyboard Navigation** - All functionality available via keyboard
- [ ] **Focus Management** - Clear focus indicator, logical tab order
- [ ] **ARIA Labels** - Appropriate roles, states, and properties
- [ ] **Color Contrast** - 4.5:1 minimum for text, 3:1 for large text
- [ ] **Screen Readers** - Meaningful text alternatives for non-text content
- [ ] **Motion** - Respect `prefers-reduced-motion`
- [ ] **Error Identification** - Clear error messages with suggestions

```typescript
// Accessibility pattern example
interface AccessibleButtonProps {
  children: React.ReactNode
  onClick: () => void
  isLoading?: boolean
  loadingText?: string
  ariaLabel?: string
}

function AccessibleButton({
  children,
  onClick,
  isLoading,
  loadingText = 'Loading',
  ariaLabel
}: AccessibleButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={isLoading}
      aria-label={ariaLabel}
      aria-busy={isLoading}
      aria-live="polite"
    >
      {isLoading ? (
        <>
          <Spinner aria-hidden="true" />
          <span className="sr-only">{loadingText}</span>
          <span aria-hidden="true">{children}</span>
        </>
      ) : (
        children
      )}
    </button>
  )
}
```

### 5.3 Consistency Verification

- [ ] **Visual** - Colors, spacing, typography match design system
- [ ] **Behavior** - Similar components behave the same way
- [ ] **Naming** - Props and functions use consistent naming
- [ ] **Structure** - File organization follows conventions
- [ ] **Documentation** - All components documented the same way
- [ ] **Testing** - All components have similar test coverage

---

## 6. Action Steps

### 6.1 Step-by-Step Component Creation

```
Step 1: Define the API
  └─ What props does it need?
  └─ What are the default values?
  └─ What's the composition pattern?

Step 2: Create the TypeScript interface
  └─ Export the props interface
  └─ Define variant types
  └─ Add JSDoc comments

Step 3: Implement the base component
  └─ Start with semantic HTML
  └─ Add Tailwind classes
  └─ Forward refs

Step 4: Add variant support
  └─ Use CVA for complex variants
  └─ Test all combinations

Step 5: Handle all states
  └─ Default, hover, active, focus
  └─ Loading, disabled, error

Step 6: Add accessibility
  └─ ARIA attributes
  └─ Keyboard navigation
  └─ Screen reader testing

Step 7: Write tests
  └─ Unit tests for logic
  └─ Integration tests for interactions
  └─ Visual regression tests

Step 8: Create Storybook stories
  └─ Default story
  └─ All variant stories
  └─ Interaction tests

Step 9: Document usage
  └─ Add README or MDX
  └─ Include code examples
  └─ Document props

Step 10: Code review
  └─ Check against this playbook
  └─ Performance review
  └─ Accessibility audit
```

### 6.2 Building a Component Library

```typescript
// index.ts - Public API
export { Button, buttonVariants } from './components/ui/button'
export { Card, CardHeader, CardContent, CardFooter } from './components/ui/card'
export { Input } from './components/ui/input'
export { Badge, badgeVariants } from './components/ui/badge'

// Domain-specific exports
export { PatientCard } from './components/provider/PatientCard'
export { KanbanBoard } from './components/fulfillment/KanbanBoard'
export { JobCard } from './components/facilities/JobCard'

// Utility exports
export { cn } from './lib/utils'
export * from './hooks'
export * from './types'
```

### 6.3 Documentation Process

```markdown
## Component Documentation Template

### [ComponentName]

**Purpose:** One-line description of what this component does.

#### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| ... | ... | ... | ... |

#### Usage

```tsx
// Basic usage
<ComponentName prop="value" />

// With variants
<ComponentName variant="outline" size="lg" />

// Composed
<ComponentName>
  <ChildComponent />
</ComponentName>
```

#### Accessibility

- Keyboard navigation: ...
- ARIA roles: ...
- Screen reader: ...
```

---

## 7. Common Mistakes to Avoid

### 7.1 Over-Engineering Components

⚠️ **Mistake Alert:**  
> Creating a component that tries to do everything and ends up doing nothing well.

```typescript
// ❌ Over-engineered
function UniversalCard({
  title,
  subtitle,
  content,
  image,
  actions,
  expandable,
  collapsible,
  draggable,
  selectable,
  // ... 50 more props
}) {
  // Complex logic handling all cases
}

// ✅ Focused components
function Card({ children }) {
  return <div className="rounded-lg border">{children}</div>
}

function CardTitle({ children }) {
  return <h3 className="font-semibold">{children}</h3>
}

// Compose as needed
<Card>
  <CardTitle>Title</CardTitle>
  <CardContent>Content</CardContent>
  <CardActions>
    <Button>Action</Button>
  </CardActions>
</Card>
```

### 7.2 Prop Explosion

⚠️ **Mistake Alert:**  
> Having too many props makes components hard to use and maintain.

```typescript
// ❌ Too many props
<Button
  variant="primary"
  size="large"
  color="blue"
  rounded="full"
  shadow="md"
  isLoading={false}
  isDisabled={false}
  leftIcon={<Icon />}
  rightIcon={<Icon />}
  fullWidth={false}
  uppercase={false}
  // ... more
/>

// ✅ Use composition and sensible defaults
<Button variant="default" size="lg">
  <Icon className="mr-2" />
  Click me
</Button>
```

### 7.3 Inconsistent Naming

⚠️ **Mistake Alert:**  
> Mixing naming conventions confuses developers.

```typescript
// ❌ Inconsistent
interface Props {
  isActive: boolean      // is prefix
  disabled: boolean      // no prefix  
  hasError: boolean      // has prefix
  loading_state: string  // snake_case
  onClickHandler: () => void  // Handler suffix
  handleSubmit: () => void     // handle prefix
}

// ✅ Consistent
interface Props {
  isActive: boolean
  isDisabled: boolean
  isLoading: boolean
  loadingState: string   // camelCase
  onClick: () => void    // on prefix, no Handler
  onSubmit: () => void
}
```

### 7.4 Hospital Context: Don't Make Critical Actions Hard to Find

🏥 **Hospital Context:**  
In medical interfaces, certain mistakes can have serious consequences:

```typescript
// ❌ Dangerous: Critical actions hidden in menus
<DropdownMenu>
  <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem>Edit</DropdownMenuItem>
    <DropdownMenuItem>View History</DropdownMenuItem>
    <DropdownMenuItem>EMERGENCY STOP</DropdownMenuItem> {/* Hidden! */}
  </DropdownMenuContent>
</DropdownMenu>

// ✅ Safe: Critical actions are prominent
<div className="flex gap-2">
  <Button variant="outline">Edit</Button>
  <Button variant="outline">History</Button>
</div>

<Alert variant="destructive" className="mt-4">
  <AlertTriangle className="h-4 w-4" />
  <AlertTitle>Emergency Stop</AlertTitle>
  <AlertDescription>
    Immediately halt all operations
  </AlertDescription>
  <Button 
    variant="destructive" 
    size="lg"
    className="mt-2 w-full"
  >
    ACTIVATE EMERGENCY STOP
  </Button>
</Alert>
```

### 7.5 Other Common Mistakes

| Mistake | Solution |
|---------|----------|
| Not forwarding refs | Always use `React.forwardRef` |
| Hardcoded strings | Use constants or i18n |
| No loading states | Show skeletons or spinners |
| Missing error boundaries | Wrap components in ErrorBoundary |
| Inline styles | Use CSS-in-JS or Tailwind |
| Not memoizing | Use `React.memo` for expensive renders |
| Props drilling | Use context or composition |
| No prop types/interfaces | Always type your props |
| Ignoring accessibility | Audit with axe or Lighthouse |

---

## 8. Video References & Resources

### 8.1 Sajid's Channel (@whosajid)

Based on available information about Sajid's YouTube channel (@whosajid):

| Video Title | Key Concepts |
|-------------|--------------|
| "The 80% of UI Design" | Typography-first approach, spacing fundamentals |
| Design System Series | Component architecture, consistency patterns |
| "Don't ask AI to..." | Human-centered design thinking |

💡 **Key Insight from Sajid's Philosophy:**  
> Focus on the fundamentals—typography, spacing, and consistency—before adding complexity.

**Channel:** https://www.youtube.com/@whosajid

### 8.2 Additional Authoritative Resources

#### Books
- **"Atomic Design" by Brad Frost** - The foundational methodology
- **"Refactoring UI" by Adam Wathan & Steve Schoger** - Practical design tips
- **"Design Systems" by Alla Kholmatova** - Building scalable systems

#### Online Resources
- [Atomic Design Methodology](https://atomicdesign.bradfrost.com/) - Brad Frost's original work
- [Radix UI Primitives](https://www.radix-ui.com/) - Headless accessible components
- [shadcn/ui](https://ui.shadcn.com/) - Component architecture patterns
- [Tailwind CSS Documentation](https://tailwindcss.com/) - Utility-first styling

#### Tools
- **Storybook** - Component documentation and testing
- **Figma** - Design system management
- **axe DevTools** - Accessibility testing
- **Lighthouse** - Performance and accessibility auditing

### 8.3 Khanect OMNI Specific References

| Document | Location | Purpose |
|----------|----------|---------|
| AGENTS.md | Project Root | Project overview, conventions |
| Design System | `src/app/globals.css` | Tokens, utilities |
| UI Components | `src/components/ui/` | Base components |
| Layout Components | `src/components/layout/` | App shell, sidebars |

---

## Summary

This playbook provides a comprehensive guide to component design based on:

1. **Atomic Design Methodology** - Building from atoms to pages
2. **Component-Driven Development** - Bottom-up construction
3. **Sajid's Philosophy** - Typography-first, minimal, consistent
4. **Hospital SaaS Context** - Safety, accessibility, and clarity
5. **Best Practices** - TypeScript, Tailwind, React patterns

💡 **Key Takeaways:**

- Start with atoms, build up to pages
- Use composition over configuration
- Prioritize accessibility and safety in medical contexts
- Keep it minimal and consistent
- Document everything

---

*Last Updated: February 2026*  
*For Khanect OMNI Hospital SaaS Platform*

