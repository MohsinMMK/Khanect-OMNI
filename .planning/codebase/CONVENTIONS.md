# Khanect Omni Health - Coding Conventions
Last Updated: 2026-02-26


## File Organization

### Web App (`apps/web`)

```
src/
├── app/                      # Next.js App Router
│   ├── (group)/              # Route groups for layouts
│   │   ├── page.tsx          # Page component (Server by default)
│   │   ├── layout.tsx        # Layout wrapper
│   │   └── loading.tsx       # Loading UI
│   └── api/v1/               # API routes
│       └── route/
│           └── route.ts      # HTTP handlers
├── components/
│   ├── ui/                   # Primitive components (Button, Input, etc.)
│   └── shared/               # Shared composite components
├── features/
│   └── feature-name/
│       ├── components/       # Feature-specific components
│       ├── hooks/            # Feature-specific hooks
│       ├── lib/              # Feature utilities
│       ├── services/         # API services
│       └── types/            # Feature types
├── lib/                      # Global utilities
├── hooks/                    # Global hooks
└── jobs/                     # Background job handlers
```

### Mobile Apps

```
src/
├── app/                      # Expo Router
│   ├── (tabs)/               # Tab routes
│   │   ├── _layout.tsx       # Tab configuration
│   │   └── index.tsx         # Tab screen
│   └── _layout.tsx           # Root layout
├── components/
│   └── providers/            # Context providers
├── lib/                      # Utilities
└── stores/                   # Zustand stores (patient app)
```

## Naming Conventions

### Files

| Type | Pattern | Example |
|------|---------|---------|
| Components | PascalCase | `Button.tsx`, `PatientCard.tsx` |
| Utilities | camelCase | `utils.ts`, `formatDate.ts` |
| Hooks | camelCase with `use` prefix | `useTenant.ts`, `useAuth.ts` |
| Types | camelCase | `types.ts`, `authTypes.ts` |
| API Routes | `route.ts` | `app/api/users/route.ts` |
| Page Components | `page.tsx` | `app/dashboard/page.tsx` |
| Layouts | `layout.tsx` | `app/(dashboard)/layout.tsx` |
| Styles | `globals.css` | `app/globals.css` |

### Variables & Functions

```typescript
// Constants: UPPER_SNAKE_CASE
const API_BASE_URL = 'https://api.example.com';
const MAX_RETRY_COUNT = 3;

// Variables: camelCase
const patientCount = 10;
const isLoading = false;

// Functions: camelCase, verb-based
function fetchPatients() { }
function handleSubmit() { }
function formatDateString() { }

// Components: PascalCase
function PatientCard() { }
function AppointmentList() { }

// Types/Interfaces: PascalCase
interface Patient {
  id: string;
  name: string;
}

type UserRole = 'admin' | 'staff';

// Enums: PascalCase, singular
enum Status {
  Pending = 'pending',
  Active = 'active',
}
```

## Component Patterns

### UI Components (CVA Pattern)

```typescript
// apps/web/src/components/ui/button.tsx
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "base-classes",
  {
    variants: {
      variant: { /* ... */ },
      size: { /* ... */ },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"
```

### Server Components (Default)

```typescript
// apps/web/src/app/(dashboard)/patients/page.tsx
import { createClient } from '@/lib/supabase/server'

export default async function PatientsPage() {
  const supabase = await createClient()
  const { data: patients } = await supabase
    .from('patients')
    .select('*')
  
  return <PatientList patients={patients} />
}
```

### Client Components

```typescript
'use client'

import { useTenant } from '@/features/auth/context/TenantContext'

export function PatientActions({ patientId }: { patientId: string }) {
  const { tenant } = useTenant()
  
  // Client-side interactivity
}
```

### Context Pattern

```typescript
// apps/web/src/features/auth/context/TenantContext.tsx
'use client'

import { createContext, useContext, useState, type ReactNode } from 'react'

interface TenantContextValue {
  tenant: Tenant | null
  isLoading: boolean
}

const TenantContext = createContext<TenantContextValue | undefined>(undefined)

export function TenantProvider({ children }: { children: ReactNode }) {
  const [tenant, setTenant] = useState<Tenant | null>(null)
  
  return (
    <TenantContext.Provider value={{ tenant, isLoading: false }}>
      {children}
    </TenantContext.Provider>
  )
}

export function useTenant() {
  const context = useContext(TenantContext)
  if (!context) {
    throw new Error('useTenant must be used within a TenantProvider')
  }
  return context
}
```

## API Route Conventions

### Standard Response Format

```typescript
// Success response
return NextResponse.json({
  data: patients,
  total: count || 0,
  offset,
  limit
})

// Error response
return NextResponse.json(
  { 
    error: { 
      code: 'UNAUTHORIZED', 
      message: 'Not authenticated' 
    } 
  }, 
  { status: 401 }
)
```

### API Route Structure

```typescript
// apps/web/src/app/api/v1/resource/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    // 1. Auth check
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 }
      )
    }
    
    // 2. Role/permission check
    // 3. Query params parsing
    // 4. Database query with tenant isolation
    // 5. Return standardized response
    
  } catch (err) {
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: 'Unexpected error' } },
      { status: 500 }
    )
  }
}
```

## TypeScript Conventions

### Import Organization

```typescript
// 1. React/Next imports
import React from 'react'
import { NextRequest } from 'next/server'

// 2. Third-party imports
import { createClient } from '@supabase/supabase-js'
import { z } from 'zod'

// 3. Internal imports (absolute)
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

// 4. Internal imports (relative)
import { PatientCard } from './PatientCard'
```

### Type Definitions

```typescript
// Prefer interfaces for objects
interface Patient {
  id: string;
  name: string;
}

// Use type for unions, tuples, mapped types
type Status = 'active' | 'inactive';
type PatientMap = Record<string, Patient>;

// Export types from shared package
export type { Patient, Status } from '@khanect/shared';
```

### Zod Schema Pattern

```typescript
// packages/shared/src/validators/index.ts
import { z } from 'zod';

export const createPatientSchema = z.object({
  first_name: z.string().min(1).max(100),
  last_name: z.string().min(1).max(100),
  date_of_birth: z.string().datetime().optional(),
  email: z.string().email().optional(),
});

// Infer types from schemas
export type CreatePatientInput = z.infer<typeof createPatientSchema>;
```

## Styling Conventions

### Tailwind Class Order

1. Layout (position, display, flex/grid, width, height)
2. Spacing (margin, padding)
3. Typography (font, text, leading)
4. Visual (background, border, shadow)
5. Interactive (hover, focus, active)
6. Transitions

```tsx
// Example ordering
<div className="
  relative flex items-center
  px-4 py-2
  text-sm font-medium
  bg-primary text-primary-foreground
  rounded-md border
  hover:bg-primary/90
  transition-colors
"/>
```

### CSS Custom Properties

```css
/* apps/web/src/app/globals.css */
:root {
  --background: #111114;
  --foreground: #fafafa;
  --primary: #fafafa;
  --primary-foreground: #27272a;
  /* ... */
}

/* Usage */
.element {
  background: var(--background);
  color: var(--foreground);
}
```

### Utility Classes

```typescript
// apps/web/src/lib/utils.ts
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

## Mobile-Specific Conventions

### NativeWind Usage

```typescript
// apps/mobile-staff/src/app/(tabs)/index.tsx
import { View, Text } from 'react-native';

export default function RoundsScreen() {
  return (
    <View className="flex-1 bg-white p-4">
      <Text className="text-lg font-semibold text-gray-900">
        Ward Rounds
      </Text>
    </View>
  );
}
```

### Tab Layout Pattern

```typescript
// apps/mobile-patient/src/app/(tabs)/_layout.tsx
import { Tabs } from 'expo-router';
import { Home, Calendar } from 'lucide-react-native';

export default function TabLayout() {
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: '#2563eb',
    }}>
      <Tabs.Screen 
        name="index" 
        options={{ 
          title: 'Home',
          tabBarIcon: ({ color, size }) => <Home color={color} size={size} />
        }} 
      />
    </Tabs>
  );
}
```

## Comments & Documentation

```typescript
/**
 * Fetches patients for the current tenant with pagination
 * @param params - Pagination and filter parameters
 * @returns Paginated patient list
 */
export async function fetchPatients(
  params: PaginationParams
): Promise<PaginatedResponse<Patient>> {
  // Implementation
}

// Section header comments
// =====================================================
// CONSENT MANAGEMENT
// =====================================================

// Inline comments for complex logic
// RLS policies ensure tenant isolation at DB level
const query = supabase.from('patients').select('*')
```

## Error Handling

```typescript
// Prefer early returns
if (!user) {
  return { error: 'Unauthorized' };
}

if (!validInput) {
  return { error: 'Invalid input' };
}

// Try-catch with specific error types
try {
  const data = await fetchData();
  return { data };
} catch (error) {
  if (error instanceof NetworkError) {
    return { error: 'Network failed' };
  }
  throw error;
}
```

## Testing Conventions (To Be Implemented)

```typescript
// Test file naming
ComponentName.test.tsx
utils.test.ts

// Test organization
describe('PatientCard', () => {
  describe('rendering', () => {
    it('should display patient name', () => {});
  });
  
  describe('interactions', () => {
    it('should call onClick when clicked', () => {});
  });
});
```

