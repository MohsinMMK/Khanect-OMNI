# Provider Settings

- Route: `/provider/settings`
- Route group: `_authenticated._provider`
- Layout file: `apps/web-vite/app/routes/_authenticated._provider.tsx`
- Route file: `apps/web-vite/app/routes/_authenticated._provider.provider_.settings.lazy.tsx`
- Layout shell: `AppShell persona="provider"`

## Purpose

Provider route for profile preferences, notifications, and availability settings.

## Implementation

The settings page is an inline lazy route (~102 lines). All UI is defined directly in the route file — there is no standalone page-content component.

### Data

- Reads `session.profile` from `Route.useLoaderData()` for `fullName` and `email`

### Sections

1. **Profile Information** — read-only-ish form with Full Name and Email fields
2. **Notifications** — checkboxes for:
   - Email notifications for new appointments
   - SMS alerts for urgent patient updates
   - Daily schedule summary
3. **Availability** — time inputs for Working Hours Start (08:00) and End (16:00)
4. **Save Changes** — demo-only button that alerts "Settings saved! (Demo only)"

### Key Behaviors

- Email field is `disabled` (read-only)
- Form uses `Field` + `FieldGroup` + `FieldLabel` from `components/forms/field`
- `pendingComponent` is `ContentSkeleton`

## Related Docs

- [`../admin/settings.md`](../admin/settings.md)
