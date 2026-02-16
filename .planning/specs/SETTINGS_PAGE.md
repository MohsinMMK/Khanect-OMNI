# Settings Page Documentation

> **Route:** `/settings`  
> **Page File:** `src/app/(dashboard)/settings/page.tsx`  
> **Last Updated:** 2026-02-14

---

## Overview

The Settings page is a tabbed account and system configuration surface inside the dashboard route group.

- Parent layout: `(dashboard)/layout.tsx` (AppShell is provided by parent)
- This page renders only page content (`SettingsHeader`, `SettingsTabs`, tab panels)
- Active tabs: `profile`, `notifications`, `security`, `appearance`, `system`

---

## Page Architecture

```text
(dashboard)/layout.tsx -> AppShell
  └── settings/page.tsx
      ├── SettingsHeader
      ├── SettingsTabs
      └── Active tab panel
```

### Page State

| State | Type | Default | Purpose |
|---|---|---|---|
| `activeTab` | `'profile' \| 'notifications' \| 'security' \| 'appearance' \| 'system'` | `'profile'` | Controls rendered panel |

---

## Appearance Runtime State

`AppearanceTab` controls visual runtime settings and persists them in local storage.

| Key | Purpose | Consumer |
|---|---|---|
| `app-color-theme` | Selected color theme (`slate`, `warm`, `cool`, `sage`, `rose`) | `useColorTheme`, `ThemeProvider` |
| `app-font-size` | Base font size (`small`, `medium`, `large`) | `ThemeProvider` |
| `app-compact-mode` | Compact spacing mode (`true`/`false`) | `ThemeProvider` |

Events dispatched:
- `color-theme-changed`
- `display-settings-changed`

DOM datasets applied on `document.documentElement`:
- `data-color-theme`
- `data-font-size`
- `data-compact`

---

## Component Hierarchy

```text
SettingsPage
├── SettingsHeader
├── SettingsTabs
└── Active Tab
    ├── ProfileTab
    ├── NotificationsTab
    ├── SecurityTab
    ├── AppearanceTab
    └── SystemTab
```

---

## Shared Components

### `SettingsHeader`

**File:** `src/components/settings/SettingsHeader.tsx`

- Left: title + subtitle
- Right: Save button
- Uses semantic tokens with accent utility (`bg-accent-pink`)

### `SettingsTabs`

**File:** `src/components/settings/SettingsTabs.tsx`

- Horizontal tab row with icons (`User`, `Bell`, `Shield`, `Palette`, `Wrench`)
- Active tab: `border-primary text-foreground`
- Inactive tab: `text-muted-foreground`

---

## Tab Specifications

### Profile Tab

**File:** `src/components/settings/profile/ProfileTab.tsx`

- Single card: `rounded-2xl border-border bg-card`
- Avatar section + form grid + bio textarea
- Fields: full name, email, role, phone, department, employee ID, bio

### Notifications Tab

**File:** `src/components/settings/notifications/NotificationsTab.tsx`

- Two cards:
  - Communication Preferences
  - Activity Notifications
- Toggle rows use shared `Toggle` + `ToggleRow` pattern
- Toggle state uses semantic token colors (`bg-primary` active, `bg-muted` inactive)

### Security Tab

**File:** `src/components/settings/security/SecurityTab.tsx`

- Cards:
  - Change Password
  - Two-Factor Authentication
  - Active Sessions
- Includes local mock state for 2FA status and session list rendering

### Appearance Tab

**File:** `src/components/settings/appearance/AppearanceTab.tsx`

Contains three cards:

1. Theme mode selector (`light`, `dark`, `system`) via `next-themes`
2. Color theme selector using `useColorTheme`:
   - `slate`
   - `warm`
   - `cool`
   - `sage`
   - `rose`
3. Display settings:
   - font size (`small`, `medium`, `large`)
   - compact mode toggle

### System Tab

**File:** `src/components/settings/system/SystemTab.tsx`

- Cards:
  - Organization
  - Localization
  - Data Management
  - API Access
- Includes data export actions, API metadata display, and destructive action treatment

---

## Styling Rules

1. Prefer semantic tokens: `bg-card`, `text-foreground`, `text-muted-foreground`, `border-border`
2. Keep card corners consistent (`rounded-2xl` in this page family)
3. Use destructive styling only for truly destructive actions
4. Runtime theme changes must flow through `useColorTheme` and `ThemeProvider`

---

## File Tree

```text
src/
├── app/(dashboard)/settings/page.tsx
├── components/settings/SettingsHeader.tsx
├── components/settings/SettingsTabs.tsx
├── components/settings/profile/ProfileTab.tsx
├── components/settings/notifications/NotificationsTab.tsx
├── components/settings/security/SecurityTab.tsx
├── components/settings/appearance/AppearanceTab.tsx
├── components/settings/system/SystemTab.tsx
├── components/providers/ThemeProvider.tsx
└── hooks/useColorTheme.ts
```
