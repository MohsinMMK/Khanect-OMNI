# Facilities Settings

- Route: `/facilities/settings`
- Route group: `_authenticated._facilities`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._facilities.facilities.settings.tsx` (route definition)
  - `apps/web-vite/app/routes/_authenticated._facilities.facilities.settings.lazy.tsx` (page component — **inline**)
- Layout shell: `AppShell persona="facilities"` via `_authenticated._facilities.tsx` layout route

## Purpose

Facilities route for staff preferences and account settings.

## Page Composition

All composition lives inline in the lazy route file. There is **no** shared `SettingsPageContent` component.

### Header

```
h1 — "Settings"
p — "Manage your preferences and account settings"
```

### Settings Cards (max-w-2xl)

#### Notifications Card
- Icon: `Bell`
- Toggle rows (native `<input type="checkbox">`):
  - Push notifications
  - Email notifications
  - SMS alerts

#### Appearance Card
- Icon: `Moon`
- Toggle rows:
  - Dark mode
  - Compact view

#### Account Card
- Icon: `User`
- Button rows (`variant="outline"`, full-width, left-aligned):
  - `Shield` → Change password
  - `DeviceMobile` → Update phone number
  - `Globe` → Language preferences

### Save Button

`Button` with `FloppyDisk` icon at the bottom right of the card stack.

## Screen States

### Loading
`ContentSkeleton` via route `pendingComponent`.

## Key Dependencies

| File | Purpose |
|------|---------|
| `apps/web-vite/app/routes/_authenticated._facilities.facilities.settings.lazy.tsx` | Inline page component |
| `@khanect/ui` — `Card`, `CardHeader`, `CardTitle`, `CardContent`, `Button` |
| `@/components/icons/phosphor` — `Bell`, `Moon`, `Shield`, `DeviceMobile`, `User`, `Globe`, `FloppyDisk` |

## Related Docs

- [`../admin/settings.md`](../admin/settings.md)

> **Note:** Earlier specs incorrectly claimed this route used `apps/web-vite/app/components/settings/pages/SettingsPageContent.tsx`. That component does not exist — the settings page is fully inline in the lazy route file.
