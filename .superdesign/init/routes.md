# Routes

## Project: Khanect Omni Health

**Framework:** Next.js 16.1.6 (App Router)

---

## Route Structure

```
src/app/
├── (auth)/
│   ├── login/page.tsx          # /login - Authentication
│   └── signup/page.tsx         # /signup - Registration with tenant selector
├── (dashboard)/
│   ├── dashboard/page.tsx      # /dashboard - Admin Command Center
│   ├── analytics/page.tsx      # /analytics - Analytics & Reporting
│   ├── billing/page.tsx        # /billing - Billing page
│   ├── documents/page.tsx      # /documents - Document management
│   ├── patients/
│   │   ├── page.tsx            # /patients - Patient list
│   │   └── [id]/page.tsx       # /patients/:id - Patient detail
│   ├── schedule/page.tsx       # /schedule - Weekly calendar
│   ├── settings/page.tsx       # /settings - Account settings (tabbed)
│   └── statistics/page.tsx     # /statistics - Statistics & reports
├── (facilities)/
│   └── facilities/
│       ├── page.tsx            # /facilities - Taskmaster dashboard
│       ├── alerts/page.tsx     # /facilities/alerts - Priority alerts
│       ├── history/page.tsx    # /facilities/history - Job history
│       ├── map/page.tsx        # /facilities/map - Location map
│       └── settings/page.tsx   # /facilities/settings - Facilities settings
├── (fulfillment)/
│   ├── alerts/page.tsx         # /alerts - Operational alerts
│   ├── fulfillment/
│   │   ├── page.tsx            # /fulfillment - Kanban board
│   │   ├── schedule/page.tsx   # /fulfillment/schedule
│   │   └── settings/page.tsx   # /fulfillment/settings
│   ├── inventory/page.tsx      # /inventory - Inventory management
│   └── queue/page.tsx          # /queue - Service queue
├── (provider)/
│   └── provider/
│       ├── page.tsx            # /provider - Clinical dashboard
│       ├── patients/
│       │   ├── page.tsx        # /provider/patients
│       │   └── [id]/page.tsx   # /provider/patients/:id
│       ├── schedule/page.tsx   # /provider/schedule
│       └── settings/page.tsx   # /provider/settings
├── globals.css                 # Global styles
├── layout.tsx                  # Root layout (Inter font, ThemeProvider)
└── page.tsx                    # / - Landing page
```

---

## Route Groups

| Group | Purpose | Layout Used |
|-------|---------|-------------|
| `(auth)` | Auth pages without sidebar | Minimal (no shell) |
| `(dashboard)` | Admin Command Center | `AppShell` |
| `(facilities)` | Taskmaster (Facilities) | `FacilitiesAppShell` |
| `(fulfillment)` | Service/Pharmacy | `FulfillmentAppShell` |
| `(provider)` | Clinical Provider | `ProviderAppShell` |

---

## Key Routes

### Dashboard (`/dashboard`)
- **Persona:** Admin
- **Components:** StatsBentoCards, PatientList, VisitDetails, GreetingHeader
- **Layout:** AppShell with Sidebar + RightSidebar

### Provider (`/provider`)
- **Persona:** Clinical (Doctors, Nurses)
- **Components:** PatientCardStack, TaskStream, SmartAlerts
- **Layout:** ProviderAppShell

### Fulfillment (`/fulfillment`)
- **Persona:** Service (Pharmacy, Diagnostics)
- **Components:** KanbanBoard, ServiceQueue, InventoryAlerts
- **Layout:** FulfillmentAppShell

### Facilities (`/facilities`)
- **Persona:** Facilities (Maintenance, Security)
- **Components:** JobStream, JobCard, PriorityAlert
- **Layout:** FacilitiesAppShell

---

## Layout Components per Route Group

```tsx
// (dashboard)/layout.tsx
import { AppShell } from '@/components/layout/AppShell'
export default function DashboardLayout({ children }) {
  return <AppShell>{children}</AppShell>
}

// (provider)/layout.tsx  
import { ProviderAppShell } from '@/components/layout/ProviderAppShell'
export default function ProviderLayout({ children }) {
  return <ProviderAppShell>{children}</ProviderAppShell>
}

// (fulfillment)/layout.tsx
import { FulfillmentAppShell } from '@/components/layout/FulfillmentAppShell'
export default function FulfillmentLayout({ children }) {
  return <FulfillmentAppShell>{children}</FulfillmentAppShell>
}

// (facilities)/layout.tsx
import { FacilitiesAppShell } from '@/components/layout/FacilitiesAppShell'
export default function FacilitiesLayout({ children }) {
  return <FacilitiesAppShell>{children}</FacilitiesAppShell>
}
```
