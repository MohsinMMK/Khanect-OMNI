# Settings Page Specification
Last Updated: 2026-02-26


> **Files:**
>
> - `src/features/settings/pages/SettingsPageContent.tsx` — Page composition
> - `src/features/settings/components/SettingsHeader.tsx` — Title + save button
> - `src/features/settings/components/SettingsTabs.tsx` — Tab navigation with icons
> - `src/features/settings/hooks/useColorTheme.ts` — Runtime color theme hook
>   **Route:** `/settings`
>   **Last Updated:** February 2026

---

## Overview

A tabbed settings interface with 5 sections: Profile, Notifications, Security, Appearance, and System. Uses `UniversalLayout` persona="admin" with RightSidebar hidden.

---

## Architecture

```
SettingsPageContent
├── SettingsHeader (title + Save Changes button)
├── Layout Grid (grid-cols-[240px_1fr], gap-6)
│   ├── SettingsTabs (vertical tab list)
│   └── Active Tab Content
│       ├── ProfileTab
│       ├── NotificationsTab
│       ├── SecurityTab
│       ├── AppearanceTab
│       └── SystemTab
```

---

## Route Integration

- Layout: `src/app/(dashboard)/layout.tsx`
- Layout Component: `UniversalLayout` with `persona="admin"`
- RightSidebar: **hidden** on `/settings` route

---

## Tab Specifications

### SettingsTabs

| Tab           | Icon    |
| ------------- | ------- |
| Profile       | User    |
| Notifications | Bell    |
| Security      | Shield  |
| Appearance    | Palette |
| System        | Monitor |

**Active Tab Styling:**

- `bg-muted text-foreground rounded-lg font-medium`
- Left accent indicator: `border-l-2 border-foreground`

**Inactive Tab Styling:**

- `text-muted-foreground hover:bg-muted/50 hover:text-foreground`

---

## Tab Contents

### Profile Tab

- Avatar with edit button
- Form fields: name, email, role, phone, department, employee ID, bio
- Two-column grid: `grid-cols-2 gap-4`

### Notifications Tab

- Communication toggles: Email, SMS, Push notifications
- Activity toggles: Appointments, Lab results, Billing updates
- Toggle: `bg-foreground` (on) / `bg-muted` (off)

### Security Tab

- Password change form (current, new, confirm)
- Two-factor authentication toggle
- Active sessions list with device/location info and revoke action

### Appearance Tab

- Theme selector: Light / Dark / System
  - Active: `border-2 border-foreground`
  - Inactive: `border border-border`
- **Runtime Color Themes**:
  - Slate (default), Warm, Cool, Sage, Rose
  - Uses `useColorTheme` hook from `src/features/settings/hooks/useColorTheme.ts`
  - Persistence: `localStorage['app-color-theme']`
  - Applied via: `data-color-theme` attribute on `document.documentElement`
- Font size selector
- Compact mode toggle

### System Tab

- Organization info (read-only)
- Localization settings (timezone, date format, language)
- Data export button
- API access management

---

## Styling Rules

### Card Shell

```
bg-card rounded-2xl border border-border p-6
```

### Form Inputs

```
bg-background border border-border rounded-lg px-3 py-2
focus:ring-2 focus:ring-foreground/20
```

### Toggle Switches

- On: `bg-foreground` (dark)
- Off: `bg-muted`
- Thumb: `bg-background`

### Save Button

```
bg-foreground text-background hover:bg-foreground/90 rounded-full
```

### Color Tokens Used

| Token                   | Usage                        |
| ----------------------- | ---------------------------- |
| `bg-card`               | Section card backgrounds     |
| `bg-background`         | Page background, form inputs |
| `bg-muted`              | Inactive toggles, tab hover  |
| `bg-foreground`         | Active toggles, save button  |
| `border-border`         | All borders                  |
| `text-foreground`       | Primary text, active tabs    |
| `text-muted-foreground` | Secondary text, labels       |

---

## Key Modifications History

1. **Runtime Color Themes (Feb 2026)**: Added 5 color themes (slate, warm, cool, sage, rose) with `useColorTheme` hook
2. **Semantic Token Migration**: All colors now use design tokens instead of hardcoded values
3. **File Relocation (Feb 2026)**: Moved from `src/components/settings/` to `src/features/settings/`

---

## Modification Checklist

- [ ] Use semantic tokens only — no hardcoded colors
- [ ] Maintain grid layout `grid-cols-[240px_1fr]` for tabs + content
- [ ] Test color theme switching in AppearanceTab
- [ ] Verify `useColorTheme` hook sync with `data-color-theme` attribute
- [ ] Ensure RightSidebar hidden on this route
- [ ] Run `bun run build` to check for errors

