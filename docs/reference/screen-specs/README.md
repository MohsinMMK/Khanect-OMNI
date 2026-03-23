# Screen Specs

Persona-owned screen docs for the live web frontend.

Use this folder after you already know the route, feature, or shell file from [`../reference-map/`](../reference-map/).

## Persona Matrix

| Persona/family | Route group | Primary routes | Shell | Sidebar source | Current coverage |
| --- | --- | --- | --- | --- | --- |
| `admin` | `(dashboard)` | `/dashboard`, `/staff`, `/schedule`, `/patients`, `/billing`, `/documents`, `/statistics`, `/settings`, `/compliance` | `UniversalLayout persona="admin"` | `adminSidebarConfig` | active, but incomplete |
| `provider` | `(provider)` | `/provider`, `/provider/patients`, `/provider/schedule`, `/provider/settings` | `UniversalLayout persona="provider"` | `providerSidebarConfig` | partial |
| `facilities` | `(facilities)` | `/facilities`, `/facilities/schedule`, `/facilities/map`, `/facilities/history`, `/facilities/alerts`, `/facilities/settings` | `UniversalLayout persona="facilities"` | `facilitiesSidebarConfig` | partial |
| `fulfillment` | `(fulfillment)` | `/fulfillment`, `/queue`, `/inventory`, `/alerts`, `/fulfillment/schedule`, `/fulfillment/settings` | `UniversalLayout persona="fulfillment"` | `fulfillmentSidebarConfig` | partial |
| `platform` | `(platform)` | `/platform`, `/platform/hospitals`, `/platform/users`, `/platform/settings` | `PlatformLayout` | platform-specific sidebar | pending folder |

## Route Group Mapping

| Route group | Screen-spec home |
| --- | --- |
| `(dashboard)` | [`admin/`](./admin/) |
| `(provider)` | [`provider/`](./provider/) |
| `(facilities)` | [`facilities/`](./facilities/) |
| `(fulfillment)` | [`fulfillment/`](./fulfillment/) |
| `(platform)` | `platform/` will be added as part of this refresh |
| root and `(auth)` | tracked in [`../reference-map/routes.md`](../reference-map/routes.md) |

## Current Shell Rules

- `UniversalLayout` is the standard shell for admin, provider, facilities, and fulfillment.
- `RightSidebarDrawer` is the shared right-rail system, but it is currently rendered only for admin and provider inside `UniversalLayout`.
- `PlatformLayout` is a separate shell family and should not be described as a normal persona variant of `UniversalLayout`.
- auth and public screens are route docs, not persona docs.

## What Each Screen Doc Must Contain

Every screen doc in this folder should identify:

- route
- route group
- wrapper file
- primary page-content or component file
- owning feature
- layout shell
- navigation source when relevant
- implementation notes for live exceptions or gaps

If a route is still implemented inline at the page file, say so directly instead of pretending there is a deeper page-content file.

## Current Coverage Priorities

- add `platform/` as a first-class screen-spec family
- fill provider schedule and settings
- fill facilities schedule, map, history, alerts, and settings
- fill fulfillment queue, inventory, alerts, schedule, and settings
- add admin compliance coverage

## Open A Persona Folder

- [`admin/`](./admin/)
- [`provider/`](./provider/)
- [`facilities/`](./facilities/)
- [`fulfillment/`](./fulfillment/)

For routes that do not belong to these persona folders yet, start in [`../reference-map/routes.md`](../reference-map/routes.md).
