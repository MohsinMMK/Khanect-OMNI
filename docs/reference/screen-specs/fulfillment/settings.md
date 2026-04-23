# Fulfillment Settings

- Route: `/fulfillment/settings`
- Route group: `_authenticated._fulfillment`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.settings.tsx` (route definition)
  - `apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.settings.lazy.tsx` (page component — **inline**)
- Layout shell: `AppShell persona="fulfillment"` via `_authenticated._fulfillment.tsx` layout route

## Purpose

Fulfillment route for operational configuration. Displays read-only settings cards for general, notifications, permissions, and team information.

## Page Composition

All composition lives inline in the lazy route file. There is **no** shared `SettingsPageContent` component.

### Header

```
h1 — "Fulfillment Settings"
p — "Configure pharmacy, lab, and service fulfillment preferences"
```

### Settings Cards (grid gap-4 md:grid-cols-2)

Four cards, each with an icon header and key/value rows:

| Card | Icon | Settings |
|------|------|----------|
| **General** | `Gear` | Working Hours, Timezone, Default Priority |
| **Notifications** | `Bell` | Email Alerts, SMS Alerts, Push Notifications |
| **Permissions** | `Shield` | Allow Self-Assignment, Require Approval For |
| **Team** | `Users` | Active Staff, On-Call Staff |

Card structure:
```
rounded-xl border bg-card p-6 shadow-sm
  header: icon + title (text-lg font-semibold)
  rows: flex justify-between py-2 border-b last:border-0
    left: text-sm text-muted-foreground (setting name)
    right: text-sm font-medium (setting value)
```

## Screen States

### Loading
`ContentSkeleton` via route `pendingComponent`.

## Key Dependencies

| File | Purpose |
|------|---------|
| `apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.settings.lazy.tsx` | Inline page component |
| `@khanect/ui` — `Card`-like structure with semantic divs |
| `@/components/icons/phosphor` — `Gear`, `Bell`, `Shield`, `Users` |

## Related Docs

- [`../admin/settings.md`](../admin/settings.md)

> **Note:** Earlier specs incorrectly claimed this route used `apps/web-vite/app/components/settings/pages/SettingsPageContent.tsx`. That component does not exist — the settings page is fully inline in the lazy route file.
