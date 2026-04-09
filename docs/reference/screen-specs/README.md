# Screen Specs

Persona-owned screen docs for the live web and mobile frontend.

Use this folder after you already know the route, feature, or shell file from [`../reference-map/`](../reference-map/).

## Persona Matrix

### Web Personas

| Persona/family | Route group | Primary routes | Shell | Sidebar source | Current coverage |
| --- | --- | --- | --- | --- | --- |
| `admin` | `_authenticated._admin` | `/dashboard`, `/staff`, `/schedule`, `/patients`, `/billing`, `/documents`, `/statistics`, `/settings`, `/compliance`, `/api-docs`, `/ai-assistant` | `AdminSidebar` + persona layout | `adminSidebarConfig` | covered |
| `provider` | `_authenticated._provider` | `/provider`, `/provider/patients`, `/provider/schedule`, `/provider/settings` | `ProviderSidebar` + persona layout | `providerSidebarConfig` | covered |
| `facilities` | `_authenticated._facilities` | `/facilities`, `/facilities/schedule`, `/facilities/map`, `/facilities/history`, `/facilities/alerts`, `/facilities/settings` | `FacilitiesSidebar` + persona layout | `facilitiesSidebarConfig` | covered |
| `fulfillment` | `_authenticated._fulfillment` | `/fulfillment`, `/fulfillment/queue`, `/fulfillment/inventory`, `/fulfillment/alerts`, `/fulfillment/schedule`, `/fulfillment/settings` | `FulfillmentSidebar` + persona layout | `fulfillmentSidebarConfig` | covered |
| `platform` | `_platform` | `/platform`, `/platform/hospitals`, `/platform/users`, `/platform/settings` | `PlatformSidebar` + platform layout | platform-specific sidebar | covered |

### Mobile Personas

| Persona | App | Primary screens | Navigation | Shell | Current coverage |
| --- | --- | --- | --- | --- | --- |
| `patient` | mobile-patient | Home, Appointments, Records, Profile, Booking, Billing, Compliance, Voice Call, Emergency | Tab bar (5 tabs) + Stack | `patient-screen-shell` | covered |
| `staff` | mobile-staff | Rounds, Tasks, Schedule, Scan, Alerts, Patient Detail | Tab bar (5 tabs) + Stack | `staff-screen-shell` | covered |

## Route Group Mapping

### Web Routes (TanStack Router)

| Route group | Screen-spec home |
| --- | --- |
| `_authenticated._admin` | [`admin/`](./admin/) |
| `_authenticated._provider` | [`provider/`](./provider/) |
| `_authenticated._facilities` | [`facilities/`](./facilities/) |
| `_authenticated._fulfillment` | [`fulfillment/`](./fulfillment/) |
| `_platform` | [`platform/`](./platform/) |
| root `/` (public landing) | [`landing.md`](./landing.md) |
| `_auth` | tracked in [`../reference-map/routes.md`](../reference-map/routes.md) |

### Mobile Routes (Expo Router)

| App | Screen-spec home |
| --- | --- |
| mobile-patient | [`patient/`](./patient/) |
| mobile-staff | [`staff/`](./staff/) |

## Current Shell Rules

### Web Shells

- Persona-based shells use dedicated sidebar components: `AdminSidebar`, `ProviderSidebar`, `FacilitiesSidebar`, `FulfillmentSidebar`, `PlatformSidebar`
- Layout routes handle shell composition in `apps/web-vite/src/routes/_authenticated._*.tsx`
- `RightSidebar` is the shared right-rail system (384px width)
- auth and public screens are route docs, not persona docs

### Mobile Shells

- All mobile screens use `patient-screen-shell` or `staff-screen-shell` wrappers
- Tab screens are wrapped in `(tabs)/_layout.tsx` using Expo Router's native tabs
- Non-tab screens (modals, detail views) use stack navigation
- Mobile screens use NativeWind (Tailwind-style classes) for styling

## What Each Screen Doc Must Contain

### Web Screens

Every web screen doc should identify:

- route
- route group
- wrapper/config file (e.g., `apps/web-vite/src/routes/_authenticated._admin.patients.tsx`)
- primary component file
- owning feature
- layout shell
- navigation source when relevant
- implementation notes for live exceptions or gaps

### Mobile Screens

Every mobile screen doc should identify:

- route/screen path
- app (mobile-patient or mobile-staff)
- wrapper file
- layout file (tab layout or stack navigator)
- navigation type (`tabs`, `stack`, `modal`)
- owning feature
- platform considerations
- implementation notes

## File Structure Patterns

### Web-Vite (TanStack Router)

```
app/routes/
├── _authenticated._admin.dashboard.tsx           # /dashboard route config
├── _authenticated._admin.dashboard.lazy.tsx      # /dashboard route component
├── _authenticated._admin.patients.tsx            # /patients route config
├── _authenticated._admin.patients.lazy.tsx       # /patients route component
├── _authenticated._admin.patients.$id.tsx        # /patients/:id route config
├── _authenticated._admin.patients.$id.lazy.tsx   # /patients/:id route component
└── ...
```

### Mobile (Expo Router)

```
src/app/
├── _layout.tsx           # Root layout with auth
├── (tabs)/
│   ├── _layout.tsx       # Tab bar configuration
│   ├── index.tsx         # Home screen
│   ├── appointments.tsx  # Appointments tab
│   └── ...
├── booking.tsx           # Modal screen
└── voice-call.tsx        # Modal screen
```

## Current Coverage Priorities

- keep the admin utility routes in sync when `/api-docs` or `/ai-assistant` change
- document new routes as soon as they land instead of letting the route inventory drift

## Open A Persona Folder

### Web Personas

- [`admin/`](./admin/)
- [`provider/`](./provider/)
- [`facilities/`](./facilities/)
- [`fulfillment/`](./fulfillment/)
- [`platform/`](./platform/)

### Mobile Personas

- [`patient/`](./patient/) - mobile-patient app screens
- [`staff/`](./staff/) - mobile-staff app screens

For routes that do not belong to these persona folders yet, start in [`../reference-map/routes.md`](../reference-map/routes.md).

## Mobile-Specific Documentation

- See [`mobile-shared.md`](./mobile-shared.md) for shared mobile patterns and conventions
- See `patient/components/tab-bar.md` and `staff/components/tab-bar.md` for tab navigation details
- Mobile screens use NativeWind for styling
