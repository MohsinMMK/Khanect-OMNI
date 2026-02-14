# Page Component Dependencies

## Project: Khanect Omni Health

---

## Dashboard Page (`/dashboard`)

**File:** `src/app/(dashboard)/dashboard/page.tsx`

### Dependencies

```tsx
// Context
import { useTenant } from '@/context/TenantContext'

// Dashboard Components (from src/components/dashboard/index.ts)
import {
  GreetingHeader,
  PatientList,
  VisitDetails,
  patients,        // Mock data
  visitTypeConfig, // Visit type color mapping
} from '@/components/dashboard'
import type { Patient } from '@/components/dashboard'
import { StatsBentoCards } from '@/components/dashboard/StatsBentoCards'

// Icons
import { ChevronDown } from 'lucide-react'
```

### Component Tree

```
DashboardPage
├── GreetingHeader
│   └── useTenant (for user name)
├── StatsBentoCards
│   └── BentoGrid (grayscale charts)
├── Unified Card Wrapper (bg-card rounded-3xl border-border p-10)
│   ├── Container (h-[485px], fits 6 cards, hidden scrollbar for rest)
│   ├── PatientList (overflow-y-auto scrollbar-hide)
│   │   └── motion.div (framer-motion)
│   │   └── InvertedCorner (16px concave corners)
│   │   └── Selected: bg-zinc-700/80 backdrop-blur-xl, white text
│   │   └── All visit types use unified bg-zinc-700/80 when selected
│   │   └── 8 mock patients total
│   └── VisitDetails (h-full, fixed size, overflow-hidden)
│       └── bg-zinc-700/80 backdrop-blur-xl (glassmorphism, matches selected card)
│       └── Light-on-dark text (white/zinc-200/zinc-400)
│       └── Dynamic left-side rounding (based on selected index)
│       └── Badge (shadcn/ui)
│       └── gsap animations
```

---

## Patient List Page (`/patients`)

**File:** `src/app/(dashboard)/patients/page.tsx`

### Dependencies

```tsx
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { patients } from '@/components/dashboard/PatientList'
```

---

## Settings Page (`/settings`)

**File:** `src/app/(dashboard)/settings/page.tsx`

### Dependencies

```tsx
'use client'

import { useState } from 'react'
import { SettingsHeader } from '@/components/settings/SettingsHeader'
import { SettingsTabs } from '@/components/settings/SettingsTabs'
import { ProfileTab } from '@/components/settings/profile/ProfileTab'
import { NotificationsTab } from '@/components/settings/notifications/NotificationsTab'
import { SecurityTab } from '@/components/settings/security/SecurityTab'
import { AppearanceTab } from '@/components/settings/appearance/AppearanceTab'
import { SystemTab } from '@/components/settings/system/SystemTab'
```

---

## Provider Dashboard (`/provider`)

**File:** `src/app/(provider)/provider/page.tsx`

### Dependencies

```tsx
import { ProviderAppShell } from '@/components/layout/ProviderAppShell'
import { PatientCardStack } from '@/components/provider/PatientCardStack'
import { TaskStream } from '@/components/provider/TaskStream'
import { SmartAlerts } from '@/components/provider/SmartAlerts'
```

---

## Fulfillment Dashboard (`/fulfillment`)

**File:** `src/app/(fulfillment)/fulfillment/page.tsx`

### Dependencies

```tsx
import { FulfillmentAppShell } from '@/components/layout/FulfillmentAppShell'
import { KanbanBoard } from '@/components/fulfillment/KanbanBoard'
import { ServiceQueue } from '@/components/fulfillment/ServiceQueue'
import { InventoryAlerts } from '@/components/fulfillment/InventoryAlerts'

// DnD
import { DndContext, DragOverlay } from '@dnd-kit/core'
import { SortableContext } from '@dnd-kit/sortable'
```

---

## Facilities Dashboard (`/facilities`)

**File:** `src/app/(facilities)/facilities/page.tsx`

### Dependencies

```tsx
import { FacilitiesAppShell } from '@/components/layout/FacilitiesAppShell'
import { JobStream } from '@/components/facilities/JobStream'
import { PriorityAlert } from '@/components/facilities/PriorityAlert'
```

---

## Component Import Patterns

### Absolute Imports (from tsconfig.json paths)

```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

### Common Import Patterns

```tsx
// UI Components
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'

// Layout Components
import { AppShell } from '@/components/layout/AppShell'
import { Sidebar } from '@/components/layout/Sidebar'

// Dashboard Components
import { GreetingHeader } from '@/components/dashboard/GreetingHeader'
import { TopHeader } from '@/components/dashboard/TopHeader'
import { RightSidebar } from '@/components/dashboard/RightSidebar'
import { PatientList } from '@/components/dashboard/PatientList'
import { VisitDetails } from '@/components/dashboard/VisitDetails'

// Utilities
import { cn } from '@/lib/utils'

// Icons (Lucide)
import { Search, Bell, Settings, User, Calendar, LayoutDashboard } from 'lucide-react'

// Animation
import { motion } from 'framer-motion'
import gsap from 'gsap'

// Charts
import { BarChart, Bar, LineChart, Line, XAxis, ResponsiveContainer } from 'recharts'
```

---

## Global Providers

### ThemeProvider (`src/components/providers/ThemeProvider.tsx`)

```tsx
'use client'

import { ThemeProvider as NextThemesProvider } from 'next-themes'
import { type ReactNode } from 'react'

export function ThemeProvider({ children, ...props }: { children: ReactNode } & React.ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>
}
```

### TenantContext (`src/context/TenantContext.tsx`)

```tsx
'use client'

import { createContext, useContext, ReactNode } from 'react'

interface TenantContextType {
  profile: {
    id: string
    full_name: string
    role: string
    is_super_admin: boolean
    tenant_id: string
  } | null
  tenant: {
    id: string
    name: string
    slug: string
  } | null
  isLoading: boolean
}

export function TenantProvider({ children }: { children: ReactNode })
export function useTenant(): TenantContextType
```
