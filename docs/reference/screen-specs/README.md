# Screen Specs

Persona-owned screen docs for the live web frontend.

Use this folder after you already know the route, feature, or shell file from [`../reference-map/`](../reference-map/).

## Persona Matrix

| Persona/family | Route group | Primary routes | Shell | Sidebar source | Current coverage |
| --- | --- | --- | --- | --- | --- |
| `admin` | `(dashboard)` | `/dashboard`, `/staff`, `/schedule`, `/patients`, `/billing`, `/documents`, `/statistics`, `/settings`, `/compliance`, `/analytics`, `/api-docs`, `/ai-assistant` | `UniversalLayout persona="admin"` | `adminSidebarConfig` | covered |
| `provider` | `(provider)` | `/provider`, `/provider/patients`, `/provider/schedule`, `/provider/settings` | `UniversalLayout persona="provider"` | `providerSidebarConfig` | covered |
| `facilities` | `(facilities)` | `/facilities`, `/facilities/schedule`, `/facilities/map`, `/facilities/history`, `/facilities/alerts`, `/facilities/settings` | `UniversalLayout persona="facilities"` | `facilitiesSidebarConfig` | covered |
| `fulfillment` | `(fulfillment)` | `/fulfillment`, `/queue`, `/inventory`, `/alerts`, `/fulfillment/schedule`, `/fulfillment/settings` | `UniversalLayout persona="fulfillment"` | `fulfillmentSidebarConfig` | covered |
| `platform` | `(platform)` | `/platform`, `/platform/hospitals`, `/platform/users`, `/platform/settings` | `PlatformLayout` | platform-specific sidebar | covered |

## Route Group Mapping

| Route group | Screen-spec home |
| --- | --- |
| `(dashboard)` | [`admin/`](./admin/) |
| `(provider)` | [`provider/`](./provider/) |
| `(facilities)` | [`facilities/`](./facilities/) |
| `(fulfillment)` | [`fulfillment/`](./fulfillment/) |
| `(platform)` | [`platform/`](./platform/) |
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

- keep the admin utility routes in sync when `/analytics`, `/api-docs`, or `/ai-assistant` change
- document new admin routes as soon as they land instead of letting the route inventory drift again

## Open A Persona Folder

- [`admin/`](./admin/)
- [`provider/`](./provider/)
- [`facilities/`](./facilities/)
- [`fulfillment/`](./fulfillment/)
- [`platform/`](./platform/)

For routes that do not belong to these persona folders yet, start in [`../reference-map/routes.md`](../reference-map/routes.md).
