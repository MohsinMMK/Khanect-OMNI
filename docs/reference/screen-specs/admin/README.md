# Admin Screens

Verified against `apps/web-vite/src/routes/` and the shared admin shell files.

## Persona Scope

- route group: `_authenticated/_admin`
- layout route: `apps/web-vite/src/routes/_authenticated._admin.tsx`
- shell component: `apps/web-vite/src/components/shell/AdminSidebar.tsx`
- sidebar config: `apps/web-vite/src/components/shell/admin-sidebar-config.ts`
- right drawer: `apps/web-vite/src/components/shell/RightSidebarDrawer.tsx`

## Route Inventory

| Route | Route File | Primary Component | Owning Feature | Right Drawer | Doc Status |
|-------|------------|-------------------|----------------|--------------|------------|
| `/dashboard` | `_authenticated._admin.dashboard.lazy.tsx` | `DashboardPage` with 4 card components | dashboard | available | documented |
| `/staff` | `_authenticated._admin.staff.lazy.tsx` | Staff management interface | staff | available | documented |
| `/schedule` | `_authenticated._admin.schedule.lazy.tsx` | Schedule/appointments view | schedule | hidden for schedule route | documented |
| `/patients` | `_authenticated._admin.patients.lazy.tsx` | Patient list/index | patients | available | documented |
| `/patients/new` | `_authenticated._admin.patients.new.tsx` | New patient form | patients | available | documented |
| `/patients/$id` | `_authenticated._admin.patients.$id.lazy.tsx` | Patient detail view | patients | available | documented |
| `/statistics` | `_authenticated._admin.statistics.lazy.tsx` | Statistics & reports | statistics | available | documented |
| `/billing` | `_authenticated._admin.billing.lazy.tsx` | Billing dashboard | billing | available | documented |
| `/documents` | `_authenticated._admin.documents.lazy.tsx` | Documents base | documents | available | documented |
| `/settings` | `_authenticated._admin.settings.tsx` | Settings page | settings | available | documented |
| `/compliance` | `_authenticated._admin.compliance.lazy.tsx` | Compliance dashboard | compliance | available, page wraps own layout | documented |
| `/api-docs` | `_authenticated._admin.api-docs.lazy.tsx` | API documentation | dashboard | available, page wraps own layout | documented |
| `/ai-assistant` | `_authenticated._admin.ai-assistant.lazy.tsx` | AI assistant interface | dashboard | available, page wraps own layout | documented |

## Navigation Notes

- `adminSidebarConfig` defines navigation for: Dashboard, Staff, Schedule, Patients, Statistics, Billing, Documents, Compliance, AI Assistant, API Docs, and Settings
- All routes listed above exist and are implemented in the codebase
- Sidebar groups: General (Dashboard, Staff, Schedule, Patients, Statistics), Tools (Billing, Documents), System (Compliance, AI Assistant, API Docs, Settings)

## Shared Shell Notes

- `AdminSidebar` renders the navigation rail and account menu
- The right drawer rail is present for all admin routes via the `_authenticated._admin.tsx` layout
- Route-level components can choose to use or hide the right drawer
- `/compliance`, `/api-docs`, and `/ai-assistant` may wrap additional layout components internally

## Dashboard Card Components

The dashboard route renders four specialized data visualization cards:

| Component | File | Description |
|-----------|------|-------------|
| `InpatientOverviewCard` | `apps/web-vite/src/components/dashboard/InpatientOverviewCard.tsx` | 12-month bar chart with sorting, filtering, and detail sheet |
| `DepartmentOccupancyCard` | `apps/web-vite/src/components/dashboard/DepartmentOccupancyCard.tsx` | Semi-circular gauge with department occupancy list |
| `AverageWaitTimeCard` | `apps/web-vite/src/components/dashboard/AverageWaitTimeCard.tsx` | Area chart for wait time trends by period |
| `DepartmentRevenueCard` | `apps/web-vite/src/components/dashboard/DepartmentRevenueCard.tsx` | Concentric circles visualization for revenue |

## Screen Docs

- [`dashboard.md`](./dashboard.md)
- [`patients.md`](./patients.md)
- [`schedule.md`](./schedule.md)
- [`statistics.md`](./statistics.md)
- [`billing.md`](./billing.md)
- [`documents.md`](./documents.md)
- [`staff.md`](./staff.md)
- [`settings.md`](./settings.md)
- [`compliance.md`](./compliance.md)
- [`api-docs.md`](./api-docs.md)
- [`ai-assistant.md`](./ai-assistant.md)
