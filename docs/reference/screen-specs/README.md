# Screen Specs

Persona-owned screen docs for the live web and mobile frontend.

Use this folder after you already know the route, feature, or shell file from [`../reference-map/`](../reference-map/).

## Persona Matrix

### Web Personas

| Persona/family | Route group | Primary routes | Shell | Sidebar source | Current coverage |
| --- | --- | --- | --- | --- | --- |
| `admin` | `(dashboard)` | `/dashboard`, `/staff`, `/schedule`, `/patients`, `/billing`, `/documents`, `/statistics`, `/settings`, `/compliance`, `/analytics`, `/api-docs`, `/ai-assistant` | `UniversalLayout persona="admin"` | `adminSidebarConfig` | covered |
| `provider` | `(provider)` | `/provider`, `/provider/patients`, `/provider/schedule`, `/provider/settings` | `UniversalLayout persona="provider"` | `providerSidebarConfig` | covered |
| `facilities` | `(facilities)` | `/facilities`, `/facilities/schedule`, `/facilities/map`, `/facilities/history`, `/facilities/alerts`, `/facilities/settings` | `UniversalLayout persona="facilities"` | `facilitiesSidebarConfig` | covered |
| `fulfillment` | `(fulfillment)` | `/fulfillment`, `/queue`, `/inventory`, `/alerts`, `/fulfillment/schedule`, `/fulfillment/settings` | `UniversalLayout persona="fulfillment"` | `fulfillmentSidebarConfig` | covered |
| `platform` | `(platform)` | `/platform`, `/platform/hospitals`, `/platform/users`, `/platform/settings` | `PlatformLayout` | platform-specific sidebar | covered |

### Mobile Personas

| Persona | App | Primary screens | Navigation | Shell | Current coverage |
| --- | --- | --- | --- | --- | --- |
| `patient` | mobile-patient | Home, Appointments, Records, Messages, Profile, Booking, Billing, Compliance, Voice Call, Emergency | Tab bar (5 tabs) + Stack | `SafeAreaView` + custom tab layout | covered |
| `staff` | mobile-staff | Rounds, Tasks, Schedule, Scan, Alerts, Patient Detail | Tab bar (5 tabs) + Stack | `SafeAreaView` + custom tab layout | covered |

## Route Group Mapping

### Web Routes

| Route group | Screen-spec home |
| --- | --- |
| `(dashboard)` | [`admin/`](./admin/) |
| `(provider)` | [`provider/`](./provider/) |
| `(facilities)` | [`facilities/`](./facilities/) |
| `(fulfillment)` | [`fulfillment/`](./fulfillment/) |
| `(platform)` | [`platform/`](./platform/) |
| root and `(auth)` | tracked in [`../reference-map/routes.md`](../reference-map/routes.md) |

### Mobile Routes

| App | Screen-spec home |
| --- | --- |
| mobile-patient | [`patient/`](./patient/) |
| mobile-staff | [`staff/`](./staff/) |

## Current Shell Rules

### Web Shells

- `UniversalLayout` is the standard shell for admin, provider, facilities, and fulfillment.
- `RightSidebarDrawer` is the shared right-rail system, but it is currently rendered only for admin and provider inside `UniversalLayout`.
- `PlatformLayout` is a separate shell family and should not be described as a normal persona variant of `UniversalLayout`.
- auth and public screens are route docs, not persona docs.

### Mobile Shells

- All mobile screens use `SafeAreaView` from `react-native-safe-area-context` for safe area handling.
- Tab screens are wrapped in `(tabs)/_layout.tsx` using Expo Router's `Tabs` component.
- Non-tab screens (modals, detail views) use stack navigation.
- Mobile screens use NativeWind (Tailwind-style classes) for styling.
- Platform-specific handling (iOS/Android differences) is documented per-screen.

## What Each Screen Doc Must Contain

### Web Screens

Every web screen doc should identify:

- route
- route group
- wrapper file
- primary page-content or component file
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
- platform considerations (iOS/Android differences, safe areas)
- native module usage (if any)
- implementation notes for live exceptions or gaps

If a route is still implemented inline at the page file, say so directly instead of pretending there is a deeper page-content file.

## Current Coverage Priorities

- keep the admin utility routes in sync when `/analytics`, `/api-docs`, or `/ai-assistant` change
- document new admin routes as soon as they land instead of letting the route inventory drift again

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
- Mobile screens use NativeWind for styling - see the [mobile web runtime runbook](../../operations/mobile-web-runtime.md) for configuration details
