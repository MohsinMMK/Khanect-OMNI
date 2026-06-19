# Platform Screen Specs

> **Live map:** `graphify query "platform admin hospitals users routes"` · `graphify explain "AppShell"`
> Route→file mapping drifts with refactors. Use graphify for navigation; this doc is the UX contract.

See also: [`../graphify-navigation.md`](../graphify-navigation.md)

## Platform Hospital Detail

### Purpose

Detail route for a single hospital, including hospital status and user listing.

### Composition

- Back button â†’ `/platform/hospitals`
- Hospital name + active/inactive badge + slug
- Deactivate/Activate and Edit buttons (placeholder actions)
- 3 stat cards: Plan Type, Users, Created date
- Hospital Users section with `PlatformHospitalUsersTable`
- "Add User" button (placeholder)

## Platform Hospitals

### Purpose

Dedicated hospitals management route within platform admin.

### Composition

- Thin wrapper around `PlatformHospitalsTable` with `p-6` padding

## Platform Overview

### Purpose

Top-level platform administration overview with hospital metrics and a summary hospitals table.

### Composition

- 4 stat cards: Total Hospitals, Active Hospitals, Total Users, New This Month
- `PlatformHospitalsTable variant="summary"` for preview
- Quick Actions card with links to `/platform/hospitals` and `/platform/users`
- System Status card

## Platform Settings

### Purpose

Placeholder platform settings route.

## Platform Users

### Purpose

Cross-tenant user listing with search and pagination.

### Composition

- Thin wrapper around `PlatformUsersTable` with `p-6` padding
