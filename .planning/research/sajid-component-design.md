# Component Design Playbook
Last Updated: 2026-02-26


> **Source:** Sajid's YouTube Channel + Jan Marshal (shadcn/ui deep-dive)  
> **Target:** Khanect OMNI Hospital SaaS  
> **Stack:** shadcn/ui, React 19, Tailwind CSS v4, TypeScript  
> **Last Updated:** 2026-02-13

---

## 1. Executive Summary

### Core Philosophy

> *"Only noobs design beautiful websites. Professionals build user-friendly websites."* — Sajid

Design is not art. Design solves problems, serves a purpose, and is objective. The best websites in the world (Google, Facebook, YouTube, Amazon) prioritize **function over form**. This playbook translates Sajid's functional design principles into component architecture patterns for the Khanect OMNI Hospital SaaS.

### shadcn/ui ≠ Component Library

As Jan Marshal emphasizes: **shadcn/ui is not a component library**—it's a foundation for building your own design system. The trap most developers fall into is using shadcn components out-of-the-box without customization, resulting in the "Bootstrap problem"—every website looks identical.

### Component Architecture Pillars

```
┌─────────────────────────────────────────────────────────────────┐
│                    COMPONENT ARCHITECTURE                        │
├─────────────────────────────────────────────────────────────────┤
│  1. FUNCTION FIRST    →  Components serve clinical workflows    │
│  2. COMPOSITION       →  Slot patterns for flexibility          │
│  3. TYPE SAFETY       →  CVA variants with TypeScript           │
│  4. SEMANTIC TOKENS   →  Design tokens, no hardcoded colors     │
│  5. MINIMAL SURFACE   →  Reduce props, maximize composition     │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. Core Component Principles

### 2.1 Reusable Component Design

#### The 5-Pillar Layout System (Sajid's Rule)

Every component rests on five foundational pillars:

| Pillar | Purpose | Implementation |
|--------|---------|----------------|
| **Layout** | Structure & responsiveness | Flexbox/Grid with 4px divisible spacing |
| **Typography** | Readability & hierarchy | Inter font, weights 400-600 |
| **Colors** | Semantic meaning | Design tokens only (no hex codes) |
| **Images** | Supportive, not decorative | Purpose-driven visuals |
| **Content** | The actual information | Clear, scannable, actionable |

#### The Rule of 4 (Spacing System)

```css
/* Every spacing value must be divisible by 4 */
--space-1: 4px;    /* gap-1 */
--space-2: 8px;    /* gap-2 */
--space-3: 12px;   /* gap-3 */
--space-4: 16px;   /* gap-4 */
--space-5: 20px;   /* gap-5 */
--space-6: 24px;   /* gap-6 */
--space-8: 32px;   /* gap-8 */
--space-10: 40px;  /* gap-10 */
--space-12: 48px;  /* gap-12 */

/* DON'T use: 15px, 23px, 35px */
/* DO use: 16px, 24px, 36px */
```

**Example: Patient Card Spacing**

```tsx
// ❌ Bad - Arbitrary spacing
<div className="p-[15px] gap-[23px]">

// ✅ Good - Rule of 4
<div className="p-4 gap-6">
```

### 2.2 Variants and Props (CVA Pattern)

shadcn/ui uses **Class Variance Authority (CVA)** for type-safe variant management.

#### Anatomy of a CVA Component

```tsx
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

// 1. Define variants with CVA
const componentVariants = cva(
  // Base styles (always applied)
  "base-class-1 base-class-2",
  {
    variants: {
      // Variant groups
      variant: {
        default: "variant-default-classes",
        secondary: "variant-secondary-classes",
        destructive: "variant-destructive-classes",
      },
      size: {
        default: "size-default-classes",
        sm: "size-sm-classes",
        lg: "size-lg-classes",
      },
    },
    // Compound variants (combinations)
    compoundVariants: [
      {
        variant: "destructive",
        size: "lg",
        class: "compound-specific-classes",
      },
    ],
    // Default when variant not specified
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

// 2. Create TypeScript interface
type ComponentVariantProps = VariantProps<typeof componentVariants>

export interface ComponentProps 
  extends React.HTMLAttributes<HTMLElement>,
          ComponentVariantProps {
  asChild?: boolean  // Slot pattern support
}

// 3. Forward ref for composition
const Component = React.forwardRef<HTMLElement, ComponentProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(componentVariants({ variant, size, className }))}
        {...props}
      />
    )
  }
)
Component.displayName = "Component"
```

#### Hospital SaaS Variant Examples

```tsx
// Patient Priority Badge Variants
const priorityVariants = cva(
  "inline-flex items-center border-l-4 px-3 py-1.5 text-sm font-medium",
  {
    variants: {
      priority: {
        critical: "border-destructive bg-destructive/5 text-destructive",
        high: "border-zinc-400 bg-muted text-foreground",
        medium: "border-zinc-300 bg-background text-muted-foreground",
        low: "border-zinc-200 bg-background/50 text-muted-foreground",
      },
    },
    defaultVariants: {
      priority: "medium",
    },
  }
)

// Stats Card Variants
const statsCardVariants = cva(
  "rounded-xl p-6 transition-all duration-200",
  {
    variants: {
      trend: {
        up: "border-l-4 border-emerald-400",
        down: "border-l-4 border-destructive",
        neutral: "border-l-4 border-zinc-300",
      },
      size: {
        default: "w-full",
        compact: "w-fit min-w-[200px]",
      },
    },
    defaultVariants: {
      trend: "neutral",
      size: "default",
    },
  }
)
```

### 2.3 Composition Patterns

#### Pattern 1: The Slot Pattern (@radix-ui/react-slot)

The Slot pattern allows a component to render as a different element while maintaining its styling and behavior.

```tsx
import { Slot } from "@radix-ui/react-slot"

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean  // When true, renders as the child element
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return <Comp ref={ref} {...props} />
  }
)

// Usage examples:
<Button>Default Button</Button>  // Renders as <button>

<Button asChild>
  <Link href="/patients">Link Button</Link>  // Renders as <a>
</Button>

<Button asChild>
  <DialogTrigger>Open Dialog</DialogTrigger>  // Renders as DialogTrigger
</Button>
```

**Benefits:**
- No wrapper elements (cleaner DOM)
- Inherits all props from the child
- Preserves component behavior
- Better accessibility (keeps semantic HTML)

#### Pattern 2: Compound Components

Compound components share implicit state while maintaining flexibility.

```tsx
// Card compound component pattern
const Card = Object.assign(
  CardRoot,
  {
    Header: CardHeader,
    Title: CardTitle,
    Description: CardDescription,
    Content: CardContent,
    Footer: CardFooter,
  }
)

// Usage:
<Card>
  <Card.Header>
    <Card.Title>Patient Overview</Card.Title>
    <Card.Description>ID: #12345</Card.Description>
  </Card.Header>
  <Card.Content>
    {/* Patient data */}
  </Card.Content>
  <Card.Footer>
    <Button>View Details</Button>
  </Card.Footer>
</Card>
```

#### Pattern 3: Render Props (Data Components)

```tsx
interface PatientListProps {
  patients: Patient[]
  renderItem: (patient: Patient) => React.ReactNode
  emptyState?: React.ReactNode
}

function PatientList({ patients, renderItem, emptyState }: PatientListProps) {
  if (patients.length === 0) {
    return emptyState || <EmptyState />
  }
  
  return (
    <ul className="space-y-2">
      {patients.map((patient) => (
        <li key={patient.id}>{renderItem(patient)}</li>
      ))}
    </ul>
  )
}

// Usage:
<PatientList
  patients={patients}
  renderItem={(patient) => (
    <PatientCard patient={patient} variant="compact" />
  )}
  emptyState={<NoPatientsState />}
/>
```

### 2.4 State Handling

#### Controlled vs Uncontrolled Components

```tsx
// Controlled - State managed by parent
interface ControlledInputProps {
  value: string
  onChange: (value: string) => void
}

// Uncontrolled - State managed internally
interface UncontrolledInputProps {
  defaultValue?: string
  onChange?: (value: string) => void
}
```

#### State Composition with Hooks

```tsx
// Custom hook for patient selection state
function usePatientSelection(patients: Patient[]) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  
  const selectedPatient = patients.find(p => p.id === selectedId)
  
  const selectPatient = useCallback(async (id: string) => {
    setIsLoading(true)
    setSelectedId(id)
    // Fetch additional data if needed
    setIsLoading(false)
  }, [])
  
  const clearSelection = useCallback(() => {
    setSelectedId(null)
  }, [])
  
  return {
    selectedId,
    selectedPatient,
    isLoading,
    selectPatient,
    clearSelection,
  }
}
```

---

## 3. Hospital SaaS Components

### 3.1 Patient Cards

#### Priority-Based Patient Card (Khanect OMNI Pattern)

```tsx
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Clock, User } from "lucide-react"

// Variant definitions
const patientCardVariants = cva(
  "relative flex items-center gap-4 rounded-xl border p-4 transition-all duration-200 cursor-pointer",
  {
    variants: {
      priority: {
        critical: "border-destructive/30 bg-card border-l-4 border-l-destructive",
        high: "border-border bg-card border-l-4 border-l-zinc-400",
        medium: "border-border/60 bg-card border-l-4 border-l-zinc-300",
        low: "border-border/40 bg-card/50 border-l-4 border-l-zinc-200",
      },
      selected: {
        true: "bg-zinc-700/80 backdrop-blur-xl border-transparent",
        false: "hover:bg-muted/50",
      },
      status: {
        active: "",
        discharged: "opacity-60",
        pending: "animate-pulse",
      },
    },
    compoundVariants: [
      {
        selected: true,
        priority: "critical",
        class: "bg-zinc-700/80",
      },
    ],
    defaultVariants: {
      priority: "medium",
      selected: false,
      status: "active",
    },
  }
)

interface PatientCardProps 
  extends VariantProps<typeof patientCardVariants> {
  patient: {
    id: string
    name: string
    age: number
    gender: string
    diagnosis: string
    waitTime: string
    appointmentTime: string
  }
  onSelect?: (id: string) => void
}

export function PatientCard({ 
  patient, 
  priority, 
  selected, 
  status,
  onSelect 
}: PatientCardProps) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect?.(patient.id)}
      onKeyDown={(e) => e.key === "Enter" && onSelect?.(patient.id)}
      className={cn(patientCardVariants({ priority, selected, status }))}
    >
      {/* Avatar */}
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-muted">
        <User className="h-6 w-6 text-muted-foreground" />
      </div>
      
      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <h4 className="font-medium text-foreground truncate">
            {patient.name}
          </h4>
          <span className="text-sm text-muted-foreground">
            {patient.age}y • {patient.gender}
          </span>
        </div>
        <p className="text-sm text-muted-foreground truncate">
          {patient.diagnosis}
        </p>
      </div>
      
      {/* Time Badge */}
      <div className="flex items-center gap-1.5 text-sm text-muted-foreground shrink-0">
        <Clock className="h-4 w-4" />
        <span>{patient.waitTime}</span>
      </div>
    </div>
  )
}
```

### 3.2 Stats Cards

#### Metric Card with Trend

```tsx
import { cva } from "class-variance-authority"
import { TrendingUp, TrendingDown, Minus } from "lucide-react"
import { cn } from "@/lib/utils"

const trendVariants = cva("flex items-center gap-1 text-sm font-medium", {
  variants: {
    direction: {
      up: "text-emerald-600",
      down: "text-destructive",
      neutral: "text-muted-foreground",
    },
  },
})

interface StatsCardProps {
  title: string
  value: string | number
  description?: string
  trend?: {
    direction: "up" | "down" | "neutral"
    value: string
    label: string
  }
  icon?: React.ReactNode
  className?: string
}

export function StatsCard({
  title,
  value,
  description,
  trend,
  icon,
  className,
}: StatsCardProps) {
  const TrendIcon = {
    up: TrendingUp,
    down: TrendingDown,
    neutral: Minus,
  }[trend?.direction || "neutral"]

  return (
    <div className={cn(
      "rounded-xl border border-border bg-card p-6",
      className
    )}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">
            {title}
          </p>
          <h3 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
            {value}
          </h3>
        </div>
        {icon && (
          <div className="rounded-lg bg-muted p-2.5">
            {icon}
          </div>
        )}
      </div>
      
      {(trend || description) && (
        <div className="mt-4 flex items-center gap-2">
          {trend && (
            <span className={cn(trendVariants({ direction: trend.direction }))}>
              <TrendIcon className="h-4 w-4" />
              {trend.value}
            </span>
          )}
          <span className="text-sm text-muted-foreground">
            {trend ? trend.label : description}
          </span>
        </div>
      )}
    </div>
  )
}

// Usage:
<StatsCard
  title="Total Patients"
  value="1,284"
  description="Across all departments"
  trend={{ direction: "up", value: "+12%", label: "from last month" }}
  icon={<Users className="h-5 w-5 text-muted-foreground" />}
/>
```

### 3.3 Form Elements

#### Patient Form with shadcn/ui Patterns

```tsx
"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

// Zod schema for validation
const patientFormSchema = z.object({
  firstName: z.string().min(2, "First name must be at least 2 characters"),
  lastName: z.string().min(2, "Last name must be at least 2 characters"),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format"),
  gender: z.enum(["male", "female", "other"]),
  phone: z.string().regex(/^\+?[\d\s-]{10,}$/, "Invalid phone number"),
  email: z.string().email("Invalid email address").optional(),
  priority: z.enum(["critical", "high", "medium", "low"]),
})

type PatientFormValues = z.infer<typeof patientFormSchema>

interface PatientFormProps {
  onSubmit: (values: PatientFormValues) => Promise<void>
  defaultValues?: Partial<PatientFormValues>
}

export function PatientForm({ onSubmit, defaultValues }: PatientFormProps) {
  const form = useForm<PatientFormValues>({
    resolver: zodResolver(patientFormSchema),
    defaultValues: {
      priority: "medium",
      ...defaultValues,
    },
  })

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Name Fields - Grid Layout */}
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="firstName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>First Name</FormLabel>
                <FormControl>
                  <Input placeholder="John" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="lastName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Last Name</FormLabel>
                <FormControl>
                  <Input placeholder="Doe" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Priority Select */}
        <FormField
          control={form.control}
          name="priority"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Priority Level</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
              <FormDescription>
                Determines patient queue position
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Submit */}
        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline">
            Cancel
          </Button>
          <Button type="submit">Save Patient</Button>
        </div>
      </form>
    </Form>
  )
}
```

### 3.4 Data Tables

#### Hospital Data Table with Sorting & Filtering

```tsx
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react"
import { useState, useMemo } from "react"

interface Column<T> {
  key: keyof T | string
  header: string
  width?: string
  sortable?: boolean
  render?: (row: T) => React.ReactNode
}

interface DataTableProps<T> {
  data: T[]
  columns: Column<T>[]
  keyExtractor: (row: T) => string
  onRowClick?: (row: T) => void
  rowClassName?: (row: T) => string
}

type SortDirection = "asc" | "desc" | null

export function DataTable<T>({
  data,
  columns,
  keyExtractor,
  onRowClick,
  rowClassName,
}: DataTableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(null)
  const [sortDirection, setSortDirection] = useState<SortDirection>(null)

  const sortedData = useMemo(() => {
    if (!sortKey || !sortDirection) return data
    
    return [...data].sort((a, b) => {
      const aVal = (a as Record<string, unknown>)[sortKey]
      const bVal = (b as Record<string, unknown>)[sortKey]
      
      if (aVal === bVal) return 0
      
      const comparison = aVal > bVal ? 1 : -1
      return sortDirection === "asc" ? comparison : -comparison
    })
  }, [data, sortKey, sortDirection])

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDirection(prev => 
        prev === "asc" ? "desc" : prev === "desc" ? null : "asc"
      )
      if (sortDirection === "desc") setSortKey(null)
    } else {
      setSortKey(key)
      setSortDirection("asc")
    }
  }

  const getSortIcon = (key: string) => {
    if (sortKey !== key) return <ArrowUpDown className="h-4 w-4" />
    if (sortDirection === "asc") return <ArrowUp className="h-4 w-4" />
    return <ArrowDown className="h-4 w-4" />
  }

  return (
    <div className="rounded-xl border border-border">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50 hover:bg-muted/50">
            {columns.map((col) => (
              <TableHead
                key={String(col.key)}
                className={cn(
                  col.width,
                  col.sortable && "cursor-pointer select-none"
                )}
                onClick={() => col.sortable && handleSort(String(col.key))}
              >
                <div className="flex items-center gap-2">
                  {col.header}
                  {col.sortable && getSortIcon(String(col.key))}
                </div>
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedData.map((row) => (
            <TableRow
              key={keyExtractor(row)}
              onClick={() => onRowClick?.(row)}
              className={cn(
                onRowClick && "cursor-pointer hover:bg-muted/50",
                rowClassName?.(row)
              )}
            >
              {columns.map((col) => (
                <TableCell key={`${keyExtractor(row)}-${String(col.key)}`}>
                  {col.render
                    ? col.render(row)
                    : String((row as Record<string, unknown>)[col.key] ?? "-")
                  }
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

// Usage:
interface Patient {
  id: string
  name: string
  age: number
  diagnosis: string
  priority: "critical" | "high" | "medium" | "low"
  admissionDate: string
}

<DataTable<Patient>
  data={patients}
  keyExtractor={(p) => p.id}
  columns={[
    { key: "name", header: "Patient Name", sortable: true },
    { key: "age", header: "Age", sortable: true },
    { 
      key: "priority", 
      header: "Priority",
      render: (row) => (
        <Badge variant={row.priority === "critical" ? "destructive" : "secondary"}>
          {row.priority}
        </Badge>
      )
    },
    { key: "admissionDate", header: "Admitted", sortable: true },
  ]}
  onRowClick={(patient) => router.push(`/patients/${patient.id}`)}
/>
```

### 3.5 Alert Components

#### Clinical Alert System

```tsx
import { cva, type VariantProps } from "class-variance-authority"
import { AlertCircle, AlertTriangle, Info, X, Bell } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useState } from "react"

const alertVariants = cva(
  "relative w-full rounded-xl border p-4 [&>svg]:absolute [&>svg]:left-4 [&>svg]:top-4",
  {
    variants: {
      variant: {
        default: "bg-card text-foreground border-border",
        critical: "border-destructive/50 bg-destructive/5 text-foreground [&>svg]:text-destructive",
        warning: "border-amber-500/50 bg-amber-50 text-foreground [&>svg]:text-amber-500",
        info: "border-blue-500/50 bg-blue-50 text-foreground [&>svg]:text-blue-500",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

interface AlertProps 
  extends React.HTMLAttributes<HTMLDivElement>,
          VariantProps<typeof alertVariants> {
  title: string
  description?: string
  dismissible?: boolean
  onDismiss?: () => void
  action?: {
    label: string
    onClick: () => void
  }
}

const icons = {
  default: Bell,
  critical: AlertCircle,
  warning: AlertTriangle,
  info: Info,
}

export function ClinicalAlert({
  title,
  description,
  variant,
  dismissible,
  onDismiss,
  action,
  className,
  ...props
}: AlertProps) {
  const [isVisible, setIsVisible] = useState(true)
  const Icon = icons[variant || "default"]

  const handleDismiss = () => {
    setIsVisible(false)
    onDismiss?.()
  }

  if (!isVisible) return null

  return (
    <div
      role="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    >
      <Icon className="h-5 w-5" />
      <div className="pl-8">
        <div className="flex items-start justify-between gap-4">
          <h5 className="font-medium leading-none tracking-tight">
            {title}
          </h5>
          {dismissible && (
            <Button
              variant="ghost"
              size="icon"
              className="-mr-2 -mt-2 h-8 w-8"
              onClick={handleDismiss}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
        {description && (
          <div className="mt-1.5 text-sm text-muted-foreground">
            {description}
          </div>
        )}
        {action && (
          <div className="mt-3">
            <Button
              size="sm"
              variant={variant === "critical" ? "destructive" : "secondary"}
              onClick={action.onClick}
            >
              {action.label}
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
```

---

## 4. Design Specs

### 4.1 Spacing Scale (Rule of 4)

| Token | Value | Usage |
|-------|-------|-------|
| `space-1` | 4px | Tight inline spacing |
| `space-2` | 8px | Icon gaps, small padding |
| `space-3` | 12px | Button padding, compact gaps |
| `space-4` | 16px | Card padding, section gaps |
| `space-5` | 20px | Large gaps, section separation |
| `space-6` | 24px | Container padding |
| `space-8` | 32px | Major section gaps |
| `space-10` | 40px | Page-level spacing |
| `space-12` | 48px | Large container padding |

### 4.2 Border Radius Scale

| Component | Token | Value |
|-----------|-------|-------|
| Buttons | `rounded-lg` | 8px |
| Inputs | `rounded-lg` | 8px |
| Cards | `rounded-xl` | 12px |
| Badges | `rounded-full` | 9999px |
| Dialogs | `rounded-xl` | 12px |
| Avatars | `rounded-full` | 9999px |

### 4.3 Color Tokens (Minimal Monochromatic)

```css
:root {
  --background: #fafafa;
  --foreground: #18181b;
  --card: #ffffff;
  --card-foreground: #18181b;
  --popover: #ffffff;
  --popover-foreground: #18181b;
  --primary: #18181b;
  --primary-foreground: #fafafa;
  --secondary: #f4f4f5;
  --secondary-foreground: #18181b;
  --muted: #f4f4f5;
  --muted-foreground: #71717a;
  --accent: #64748b;
  --accent-foreground: #ffffff;
  --destructive: #ef4444;
  --destructive-foreground: #ffffff;
  --border: #e4e4e7;
  --input: #e4e4e7;
  --ring: #18181b;
  --radius: 0.5rem;
}
```

### 4.4 Typography Scale

| Element | Size | Weight | Line Height | Letter Spacing |
|---------|------|--------|-------------|----------------|
| H1 | 36px | 600 | 1.1 | -0.02em |
| H2 | 30px | 600 | 1.2 | -0.02em |
| H3 | 24px | 600 | 1.3 | -0.02em |
| H4 | 20px | 600 | 1.4 | -0.02em |
| Body | 14px | 400 | 1.5 | 0 |
| Small | 12px | 400 | 1.4 | 0 |
| Label | 12px | 500 | 1 | 0.02em |

### 4.5 Shadow Scale

| Token | Value | Usage |
|-------|-------|-------|
| `shadow-sm` | 0 1px 2px rgb(0 0 0 / 0.05) | Subtle elevation |
| `shadow` | 0 1px 3px rgb(0 0 0 / 0.1) | Default cards |
| `shadow-md` | 0 4px 6px -1px rgb(0 0 0 / 0.1) | Dropdowns |
| `shadow-lg` | 0 10px 15px -3px rgb(0 0 0 / 0.1) | Modals |
| `shadow-xl` | 0 20px 25px -5px rgb(0 0 0 / 0.1) | Overlays |

### 4.6 Animation Tokens

| Animation | Duration | Easing |
|-----------|----------|--------|
| `transition-fast` | 150ms | ease-out |
| `transition-base` | 200ms | ease-out |
| `transition-slow` | 300ms | ease-out |
| `ease-in-out` | 200ms | cubic-bezier(0.4, 0, 0.2, 1) |
| `ease-spring` | 300ms | cubic-bezier(0.34, 1.56, 0.64, 1) |

---

## 5. Implementation Checklist

### Component Creation Flow

```
┌─────────────────────────────────────────────────────────────────┐
│  COMPONENT CREATION CHECKLIST                                   │
├─────────────────────────────────────────────────────────────────┤
│  □ Define Purpose                                               │
│    └─ What clinical workflow does this support?                 │
│                                                                 │
│  □ Design Interface (Props)                                     │
│    └─ Minimal props, maximum composition                        │
│    └─ Use variants for visual states                            │
│                                                                 │
│  □ Create CVA Variants                                          │
│    └─ Base styles first                                         │
│    └─ Variant groups (visual, size, state)                      │
│    └─ Compound variants for combinations                        │
│    └─ Default variants defined                                  │
│                                                                 │
│  □ Implement with Slot Pattern                                  │
│    └─ asChild prop for composition                              │
│    └─ Forward ref for parent control                            │
│                                                                 │
│  □ Apply Design Tokens                                          │
│    └─ NO hardcoded colors (bg-zinc-100)                         │
│    └─ Use semantic tokens (bg-muted, text-foreground)           │
│    └─ Spacing divisible by 4                                    │
│                                                                 │
│  □ Add Accessibility                                            │
│    └─ ARIA attributes                                           │
│    └─ Keyboard navigation                                       │
│    └─ Focus management                                          │
│                                                                 │
│  □ Document with JSDoc                                          │
│    └─ Props documented                                          │
│    └─ Usage examples                                            │
│    └─ Variants explained                                        │
└─────────────────────────────────────────────────────────────────┘
```

### File Structure Template

```tsx
// src/components/dashboard/PatientCard.tsx

"use client"  // If using client features

// 1. Imports
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "@radix-ui/react-slot"
import { cn } from "@/lib/utils"
import { SomeIcon } from "lucide-react"

// 2. CVA Variant Definitions
const componentVariants = cva("base-classes", {
  variants: {
    variant: { /* ... */ },
    size: { /* ... */ },
  },
  defaultVariants: {
    variant: "default",
    size: "default",
  },
})

// 3. TypeScript Interface
export interface ComponentProps
  extends React.HTMLAttributes<HTMLElement>,
          VariantProps<typeof componentVariants> {
  asChild?: boolean
}

// 4. Component Implementation
const Component = React.forwardRef<HTMLElement, ComponentProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "div"
    return (
      <Comp
        ref={ref}
        className={cn(componentVariants({ variant, size, className }))}
        {...props}
      />
    )
  }
)
Component.displayName = "Component"

// 5. Export
export { Component }
```

---

## 6. Action Steps

### Week 1: Foundation

1. **Audit existing components** for hardcoded colors
   ```bash
   grep -r "bg-zinc-" src/components/
   grep -r "text-zinc-" src/components/
   grep -r "border-zinc-" src/components/
   ```

2. **Replace with semantic tokens**:
   - `bg-zinc-100` → `bg-muted`
   - `text-zinc-900` → `text-foreground`
   - `border-zinc-200` → `border-border`

3. **Verify spacing** follows Rule of 4:
   ```bash
   grep -r "p-\[" src/components/  # Find arbitrary padding
   grep -r "m-\[" src/components/  # Find arbitrary margins
   ```

### Week 2: Component Library

1. **Create shared component primitives**:
   - `PriorityBadge` - For patient priority indicators
   - `StatsCard` - For dashboard metrics
   - `EmptyState` - For empty lists
   - `LoadingSkeleton` - For loading states

2. **Document in Storybook** (if applicable):
   - All variants
   - Props table
   - Usage examples

### Week 3: Integration

1. **Refactor existing pages** to use new components
2. **Remove duplicate implementations**
3. **Add component tests** (if applicable)

### Week 4: Documentation

1. **Update AGENTS.md** with new component patterns
2. **Create component usage guide** for team
3. **Review and refine** based on usage

---

## 7. Common Mistakes

### Mistake 1: Prop Drilling

```tsx
// ❌ Bad - Too many props
<PatientCard
  id={patient.id}
  name={patient.name}
  age={patient.age}
  gender={patient.gender}
  diagnosis={patient.diagnosis}
  priority={patient.priority}
  admissionDate={patient.admissionDate}
  roomNumber={patient.roomNumber}
  doctorName={patient.doctorName}
  nurseName={patient.nurseName}
/>

// ✅ Good - Compose with object + render props
<PatientCard patient={patient}>
  <PatientCard.Header />
  <PatientCard.Details />
  <PatientCard.Actions />
</PatientCard>
```

### Mistake 2: Hardcoded Colors

```tsx
// ❌ Bad - Hardcoded colors
<div className="bg-zinc-100 text-zinc-900 border-zinc-200">

// ✅ Good - Semantic tokens
<div className="bg-muted text-foreground border-border">
```

### Mistake 3: Ignoring `asChild`

```tsx
// ❌ Bad - Wrapping elements
<Button>
  <Link href="/">Home</Link>
</Button>
// Renders: <button><a>Home</a></button>

// ✅ Good - Using asChild
<Button asChild>
  <Link href="/">Home</Link>
</Button>
// Renders: <a>Home</a>
```

### Mistake 4: Missing DisplayName

```tsx
// ❌ Bad - Anonymous component
const Component = React.forwardRef((props, ref) => {
  return <div ref={ref} {...props} />
})

// ✅ Good - Named component
const Component = React.forwardRef((props, ref) => {
  return <div ref={ref} {...props} />
})
Component.displayName = "Component"
```

### Mistake 5: No TypeScript Generics

```tsx
// ❌ Bad - No generics
interface ListProps {
  items: any[]
  renderItem: (item: any) => React.ReactNode
}

// ✅ Good - With generics
interface ListProps<T> {
  items: T[]
  renderItem: (item: T) => React.ReactNode
  keyExtractor: (item: T) => string
}
```

### Mistake 6: Wrong Spacing

```tsx
// ❌ Bad - Arbitrary spacing
<div className="p-[15px] gap-[23px] mt-[13px]">

// ✅ Good - Rule of 4
<div className="p-4 gap-6 mt-3">
```

### Mistake 7: Missing Accessibility

```tsx
// ❌ Bad - No accessibility
<div onClick={handleClick}>
  <span>Delete</span>
</div>

// ✅ Good - Accessible
<button
  onClick={handleClick}
  aria-label="Delete patient record"
  className="..."
>
  <TrashIcon aria-hidden="true" />
  <span>Delete</span>
</button>
```

---

## 8. Before/After

### Example 1: Patient Card

```tsx
// BEFORE - ❌ Hardcoded colors, no variants, messy
function PatientCard({ patient, isSelected }) {
  return (
    <div 
      className={`
        p-[15px] 
        ${isSelected ? 'bg-blue-500' : 'bg-white'} 
        ${patient.priority === 'critical' ? 'border-red-500' : 'border-gray-200'}
        border-2 rounded-lg
      `}
    >
      <h3 className="text-lg font-bold text-gray-900">{patient.name}</h3>
      <p className="text-sm text-gray-500">{patient.diagnosis}</p>
    </div>
  )
}

// AFTER - ✅ Semantic tokens, CVA variants, clean
const patientCardVariants = cva(
  "rounded-xl border p-4 transition-all duration-200",
  {
    variants: {
      priority: {
        critical: "border-l-4 border-l-destructive",
        high: "border-l-4 border-l-zinc-400",
        medium: "border-l-4 border-l-zinc-300",
        low: "border-l-4 border-l-zinc-200",
      },
      selected: {
        true: "bg-zinc-700/80 backdrop-blur-xl",
        false: "bg-card hover:bg-muted/50",
      },
    },
    defaultVariants: {
      priority: "medium",
      selected: false,
    },
  }
)

interface PatientCardProps extends VariantProps<typeof patientCardVariants> {
  patient: Patient
  onSelect?: (id: string) => void
}

function PatientCard({ patient, priority, selected, onSelect }: PatientCardProps) {
  return (
    <div
      role="button"
      onClick={() => onSelect?.(patient.id)}
      className={cn(patientCardVariants({ priority, selected }))}
    >
      <h4 className="font-medium text-foreground">{patient.name}</h4>
      <p className="text-sm text-muted-foreground">{patient.diagnosis}</p>
    </div>
  )
}
```

### Example 2: Stats Display

```tsx
// BEFORE - ❌ Inline styles, no reusability
function StatsDisplay() {
  return (
    <div style={{ display: 'flex', gap: '20px' }}>
      <div style={{ padding: '20px', background: '#f3f4f6', borderRadius: '8px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 'bold' }}>1,284</h2>
        <p>Total Patients</p>
      </div>
      <div style={{ padding: '20px', background: '#f3f4f6', borderRadius: '8px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 'bold' }}>42</h2>
        <p>Critical Cases</p>
      </div>
    </div>
  )
}

// AFTER - ✅ Reusable component with variants
interface StatsCardProps {
  title: string
  value: string | number
  trend?: { direction: "up" | "down"; value: string }
  icon?: React.ReactNode
}

function StatsCard({ title, value, trend, icon }: StatsCardProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <h3 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
            {value}
          </h3>
        </div>
        {icon && <div className="rounded-lg bg-muted p-2.5">{icon}</div>}
      </div>
      {trend && (
        <div className="mt-4 flex items-center gap-2">
          <TrendIndicator direction={trend.direction} value={trend.value} />
        </div>
      )}
    </div>
  )
}

// Usage:
<StatsCard
  title="Total Patients"
  value="1,284"
  trend={{ direction: "up", value: "+12%" }}
  icon={<Users className="h-5 w-5 text-muted-foreground" />}
/>
```

---

## 9. Cross-References

### Related Documentation

| Document | Location | Content |
|----------|----------|---------|
| **AGENTS.md** | `/AGENTS.md` | Master project documentation |
| **Design System** | `src/app/globals.css` | Color tokens, CSS variables |
| **shadcn Components** | `src/components/ui/` | Base UI primitives |
| **Component Specs** | `.planning/specs/` | Detailed component specifications |
| **Superdesign** | `.superdesign/init/` | Design context and iterations |

### External Resources

| Resource | URL | Purpose |
|----------|-----|---------|
| **shadcn/ui Docs** | https://ui.shadcn.com/docs | Component patterns |
| **CVA Documentation** | https://cva.style/docs | Variant management |
| **Radix UI** | https://www.radix-ui.com | Primitive components |
| **Tailwind CSS** | https://tailwindcss.com | Utility classes |
| **Sajid's Channel** | YouTube: "The Easiest Way to Build Websites" | Design philosophy |

### Khanect OMNI Specific Components

```
src/components/
├── ui/                    # shadcn/ui base components
│   ├── button.tsx
│   ├── card.tsx
│   ├── dialog.tsx
│   └── ...
├── dashboard/             # Dashboard widgets
│   ├── PatientList.tsx
│   ├── StatsCard.tsx
│   └── VisitDetails.tsx
├── provider/              # Clinical components
│   ├── PatientCard.tsx
│   └── TaskStream.tsx
├── fulfillment/           # Service components
│   ├── KanbanBoard.tsx
│   └── ServiceQueue.tsx
├── settings/              # Settings components
│   ├── SettingsTabs.tsx
│   └── profile/
└── layout/                # Layout components
    ├── AppShell.tsx
    ├── Sidebar.tsx
    └── ProviderAppShell.tsx
```

---

## Summary

### Key Takeaways

1. **Function First** - Components serve clinical workflows, not visual aesthetics
2. **Composition Over Configuration** - Use slots and compound components
3. **Type Safety** - CVA + TypeScript for robust variant management
4. **Semantic Tokens** - Never hardcode colors; use design tokens
5. **Rule of 4** - All spacing divisible by 4px
6. **Accessibility** - ARIA attributes, keyboard navigation, focus management

### Quick Reference Card

```
┌────────────────────────────────────────────────────────────────┐
│                    COMPONENT DESIGN QUICK REF                  │
├────────────────────────────────────────────────────────────────┤
│ USE: bg-muted       NOT: bg-zinc-100                          │
│ USE: text-foreground  NOT: text-zinc-900                       │
│ USE: border-border    NOT: border-zinc-200                     │
│ USE: gap-4 (16px)     NOT: gap-[15px]                          │
│ USE: p-6 (24px)       NOT: p-[25px]                            │
│ USE: rounded-xl       NOT: rounded-[10px]                      │
│ USE: asChild prop     NOT: wrapper elements                    │
│ USE: cva variants     NOT: inline conditionals                 │
│ USE: forwardRef       NOT: anonymous components                │
└────────────────────────────────────────────────────────────────┘
```

---

*This playbook is a living document. Update it as the project evolves and new patterns emerge.*

