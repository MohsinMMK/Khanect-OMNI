# Settings Page Documentation

> **Route:** `/settings`
> **File:** `src/app/(dashboard)/settings/page.tsx`
> **Last Updated:** February 2026

---

## Overview

The Settings page provides a comprehensive configuration interface for user preferences and system administration. It lives within the `(dashboard)` route group and inherits the `AppShell` layout (Sidebar + TopHeader + RightSidebar) from `(dashboard)/layout.tsx`.

**Important:** This page does NOT wrap its content in `<AppShell>` — the parent layout already provides it. Only render page-level content directly.

The page uses a vertical tab layout with five sections: Profile, Notifications, Security, Appearance, and System. Each tab renders a distinct settings panel with grouped form controls inside cards.

---

## Page Architecture

```
(dashboard)/layout.tsx → AppShell (Sidebar + TopHeader + RightSidebar)
  └── settings/page.tsx → SettingsHeader + SettingsTabs + Tab Content
```

### State Management

The page manages one piece of client-side state:

| State       | Type                                                                         | Default     | Purpose                    |
| ----------- | ---------------------------------------------------------------------------- | ----------- | -------------------------- |
| `activeTab` | `'profile' \| 'notifications' \| 'security' \| 'appearance' \| 'system'`    | `'profile'` | Controls which tab renders |

---

## Component Hierarchy

```
SettingsPage
├── SettingsHeader          # Title + Save button
├── SettingsTabs            # Tab bar (Profile, Notifications, Security, Appearance, System)
└── [Active Tab Content]
    ├── ProfileTab          # Avatar, personal info form
    ├── NotificationsTab    # Communication & activity toggles
    ├── SecurityTab         # Password, 2FA, sessions
    ├── AppearanceTab       # Theme, colors, display
    └── SystemTab           # Organization, localization, API
```

---

## Shared Components

### SettingsHeader

> **File:** `src/components/settings/SettingsHeader.tsx`

Top-level header bar containing page title and a primary Save button.

**Layout:** `flex` row with "Settings" title on left, Save button (`bg-accent-pink text-white rounded-md`) on right.

### SettingsTabs

> **File:** `src/components/settings/SettingsTabs.tsx`

Horizontal tab bar with five tabs. Active tab uses `border-b-2 border-accent-pink` underline style.

**Tabs:** `Profile` | `Notifications` | `Security` | `Appearance` | `System`

**Icons (lucide-react):** User | Bell | Shield | Palette | Settings

---

## Tab Content Specifications

### Profile Tab

> **File:** `src/components/settings/ProfileTab.tsx`

**Layout:** Single column with `gap-5`.

#### Avatar Section Card

Intelly-style card (`bg-white rounded-2xl`). Contains avatar preview (64px circle), Upload Photo button (`outline`), and Remove button.

#### Personal Information Card

Form card (`bg-white rounded-2xl`) with two-column grid (`lg:grid-cols-2 gap-4`).

| Field         | Type   | Placeholder           |
| ------------- | ------ | --------------------- |
| Full Name     | Input  | "Dr. Sarah Johnson"   |
| Email         | Input  | "sarah@hospital.com"  |
| Phone         | Input  | "+1 (555) 123-4567"   |
| Department    | Select | Emergency, Surgery, Pediatrics, General Medicine, ICU |
| Role          | Select | Doctor, Nurse, Admin, Staff |
| Bio           | Textarea | Brief professional bio |

#### Professional Details Card

Form card (`bg-white rounded-2xl`) with two-column grid.

| Field           | Type   | Placeholder         |
| --------------- | ------ | ------------------- |
| License Number  | Input  | "MD-123456"         |
| Specialization  | Input  | "Emergency Medicine" |
| Years of Exp.   | Input  | "12"                |
| Languages       | Input  | "English, Spanish"  |

---

### Notifications Tab

> **File:** `src/components/settings/NotificationsTab.tsx`

**Layout:** Single column with `gap-5`.

#### Communication Preferences Card

Card (`bg-white rounded-2xl`) with toggle rows.

| Setting               | Default | Description                        |
| --------------------- | ------- | ---------------------------------- |
| Email Notifications   | On      | Receive updates via email          |
| SMS Alerts            | Off     | Receive critical alerts via SMS    |
| Push Notifications    | On      | Browser push notifications         |
| In-App Notifications  | On      | Show notifications in app          |

#### Activity Notifications Card

Card (`bg-white rounded-2xl`) with toggle rows.

| Setting                | Default | Description                        |
| ---------------------- | ------- | ---------------------------------- |
| New Patient Assigned   | On      | When a patient is assigned to you  |
| Appointment Reminders  | On      | 15 min before scheduled visits     |
| Lab Results Ready      | On      | When lab results are available     |
| Task Updates           | Off     | When assigned tasks change status  |
| Shift Changes          | On      | When schedule is modified          |

**Toggle pattern:** Each row is a `flex justify-between items-center` with label+description on left, toggle switch on right. Toggle uses `accent-pink` when active.

---

### Security Tab

> **File:** `src/components/settings/SecurityTab.tsx`

**Layout:** Single column with `gap-5`.

#### Change Password Card

Card (`bg-white rounded-2xl`) with stacked form fields.

| Field            | Type     |
| ---------------- | -------- |
| Current Password | Password |
| New Password     | Password |
| Confirm Password | Password |

Includes "Update Password" button (`bg-accent-pink text-white rounded-md`).

#### Two-Factor Authentication Card

Card (`bg-white rounded-2xl`). Shows 2FA status (Enabled/Disabled) with a toggle. When enabled, shows QR code placeholder area and backup codes section.

#### Active Sessions Card

Card (`bg-white rounded-2xl`) with a list of active sessions.

| Column      | Content                         |
| ----------- | ------------------------------- |
| Device      | Device name + browser           |
| Location    | City, Country                   |
| Last Active | Relative time ("2 hours ago")   |
| Action      | "Revoke" button (outline, red)  |

---

### Appearance Tab

> **File:** `src/components/settings/AppearanceTab.tsx`

**Layout:** Single column with `gap-5`.

#### Theme Card

Card (`bg-white rounded-2xl`). Three selectable theme options displayed as clickable cards in a `grid-cols-3` layout.

| Option | Preview                  | Border when active       |
| ------ | ------------------------ | ------------------------ |
| Light  | Cream background mock    | `border-2 border-accent-pink` |
| Dark   | Dark background mock     | `border-2 border-accent-pink` |
| System | Half light/half dark     | `border-2 border-accent-pink` |

#### Accent Color Card

Card (`bg-white rounded-2xl`). Row of selectable color circles.

| Color  | Hex       | Token          |
| ------ | --------- | -------------- |
| Pink   | `#F5B8DB` | accent-pink    |
| Yellow | `#F5D867` | accent-yellow  |
| Sage   | `#9AAB63` | accent-sage    |
| Sky    | `#B6CAEB` | accent-sky     |

Selected color shows a checkmark overlay and `ring-2` outline.

#### Display Settings Card

Card (`bg-white rounded-2xl`) with toggle rows.

| Setting          | Default | Description                    |
| ---------------- | ------- | ------------------------------ |
| Compact Mode     | Off     | Reduce spacing and card sizes  |
| Animations       | On      | Enable GSAP/Framer animations  |
| Sidebar Expanded | On      | Default sidebar state          |

---

### System Tab

> **File:** `src/components/settings/SystemTab.tsx`

**Layout:** Single column with `gap-5`.

#### Organization Card

Card (`bg-white rounded-2xl`) with form fields.

| Field             | Type   | Description                |
| ----------------- | ------ | -------------------------- |
| Organization Name | Input  | Hospital/clinic name       |
| Timezone          | Select | UTC offset list            |
| Date Format       | Select | MM/DD/YYYY, DD/MM/YYYY    |
| Currency          | Select | USD, EUR, GBP, etc.       |

#### Localization Card

Card (`bg-white rounded-2xl`).

| Field    | Type   | Options                       |
| -------- | ------ | ----------------------------- |
| Language | Select | English, Spanish, French, etc.|
| Region   | Select | US, EU, APAC                  |

#### API & Integrations Card

Card (`bg-white rounded-2xl`). Shows API key (masked with copy button), webhook URL input, and a list of connected integrations with enable/disable toggles.

---

## Design Rules

### Card Border Radius

All Card components on this page use `rounded-2xl` (16px) per the Intelly design system.

### Color Palette

Only use Intelly accent colors — no generic Tailwind colors:

| Token           | Hex       | Usage                              |
| --------------- | --------- | ---------------------------------- |
| `accent-yellow` | `#F5D867` | Warnings, highlights               |
| `accent-pink`   | `#F5B8DB` | Active states, primary actions     |
| `accent-sage`   | `#9AAB63` | Success states                     |
| `accent-sky`    | `#B6CAEB` | Info, links                        |

### Form Layout Pattern

All form sections follow the same card pattern:

```
bg-white rounded-2xl p-6
├── Section title (text-lg font-semibold mb-4)
└── Form fields (grid lg:grid-cols-2 gap-4)
    └── Each field: label (text-sm font-medium text-muted-foreground mb-1.5) + input
```

### Toggle Pattern

All toggle rows follow:

```
flex justify-between items-center py-3 border-b last:border-0
├── Left: label (text-sm font-medium) + description (text-xs text-muted-foreground)
└── Right: Switch component (accent-pink when checked)
```

---

## File Tree

```
src/
├── app/(dashboard)/settings/
│   └── page.tsx                          # Page component (no AppShell wrapper)
└── components/settings/
    ├── SettingsHeader.tsx                # Page header with Save button
    ├── SettingsTabs.tsx                  # Tab navigation bar
    ├── ProfileTab.tsx                   # Avatar + personal info forms
    ├── NotificationsTab.tsx             # Communication & activity toggles
    ├── SecurityTab.tsx                  # Password, 2FA, sessions
    ├── AppearanceTab.tsx                # Theme, colors, display toggles
    └── SystemTab.tsx                    # Organization, localization, API
```
