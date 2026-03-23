# Admin Settings Screen Specification

> **Route:** `/settings`  
> **Layout:** `UniversalLayout persona="admin"`  
> **RightSidebar:** No  
> **Last Updated:** 2026-03-23

---

## Overview

Tabbed settings interface with 4-5 sections: Profile, Notifications, Security, Appearance, and optional System. Supports runtime color themes, notification preferences, compact mode, and font-size preferences.

---

## Architecture

```
SettingsPageContent
├── SettingsHeader
│   ├── Title ("Settings")
│   └── Save Changes button
├── SettingsTabs (horizontal tab row)
│   ├── Profile
│   ├── Notifications
│   ├── Security
│   ├── Appearance
│   └── System (optional)
└── Active Tab Content
    ├── ProfileTab
    ├── NotificationsTab
    ├── SecurityTab
    ├── AppearanceTab
    └── SystemTab (optional)
```

---

## File Map

| Component | File Path |
|-----------|-----------|
| `SettingsPageContent` | `src/features/settings/pages/SettingsPageContent.tsx` |
| `SettingsHeader` | `src/features/settings/components/SettingsHeader.tsx` |
| `SettingsTabs` | `src/features/settings/components/SettingsTabs.tsx` |
| **Profile Tab** | `src/features/settings/components/profile/` |
| `ProfileTab` | `profile/ProfileTab.tsx` |
| **Notifications Tab** | `src/features/settings/components/notifications/` |
| `NotificationsTab` | `notifications/NotificationsTab.tsx` |
| **Security Tab** | `src/features/settings/components/security/` |
| `SecurityTab` | `security/SecurityTab.tsx` |
| **Appearance Tab** | `src/features/settings/components/appearance/` |
| `AppearanceTab` | `appearance/AppearanceTab.tsx` |
| **System Tab** | `src/features/settings/components/system/` |
| `SystemTab` | `system/SystemTab.tsx` |
| `useColorTheme` | `src/features/settings/hooks/useColorTheme.ts` |

---

## Layout Specifications

### Page Layout

```tsx
<div className="flex flex-col gap-6">
  <SettingsHeader />
  <SettingsTabs activeTab={activeTab} onTabChange={setActiveTab} tabs={tabs} />
  {activeTab === 'profile' && <ProfileTab />}
  {activeTab === 'notifications' && <NotificationsTab />}
  {activeTab === 'security' && <SecurityTab />}
  {activeTab === 'appearance' && <AppearanceTab />}
  {includeSystemTab && activeTab === 'system' && <SystemTab />}
</div>
```

| Element | Value |
|---------|-------|
| Layout | `flex flex-col gap-6` |
| Tabs | Horizontal row with bottom border |
| Optional tabs | `system` tab is included only when `includeSystemTab` is true |

---

## SettingsTabs

| Tab | Icon | Description |
|-----|------|-------------|
| Profile | `User` | Personal information |
| Notifications | `Bell` | Communication preferences |
| Security | `Shield` | Password, 2FA, sessions |
| Appearance | `Palette` | Themes, colors, fonts |
| System | `Monitor` | Organization settings |

### Active Tab Styling

```tsx
"border-primary text-foreground border-b-2 -mb-px"
```

### Inactive Tab Styling

```tsx
"border-transparent text-muted-foreground hover:text-foreground"
```

---

## Tab Contents

### ProfileTab

```tsx
<Card className="bg-card rounded-2xl border border-border p-6">
  <CardHeader>
    <CardTitle>Profile Information</CardTitle>
    <CardDescription>Update your personal details</CardDescription>
  </CardHeader>
  <CardContent className="grid grid-cols-2 gap-4">
    {/* Avatar with edit */}
    <div className="col-span-2 flex items-center gap-4">
      <Avatar className="h-20 w-20">
        <AvatarImage src={profile.image} />
        <AvatarFallback>{initials}</AvatarFallback>
      </Avatar>
      <Button variant="outline">Change Avatar</Button>
    </div>
    
    {/* Form Fields */}
    <div className="space-y-2">
      <Label>Full Name</Label>
      <Input placeholder="Dr. John Doe" />
    </div>
    <div className="space-y-2">
      <Label>Email</Label>
      <Input type="email" placeholder="john@hospital.com" />
    </div>
    <div className="space-y-2">
      <Label>Role</Label>
      <Input placeholder="Chief of Medicine" />
    </div>
    <div className="space-y-2">
      <Label>Department</Label>
      <Input placeholder="Cardiology" />
    </div>
    {/* ... more fields */}
  </CardContent>
</Card>
```

**Fields:**
| Field | Type | Grid Position |
|-------|------|---------------|
| Avatar | Image upload | Full width |
| Full Name | Text | Column 1 |
| Email | Email | Column 2 |
| Role | Text | Column 1 |
| Department | Text | Column 2 |
| Phone | Tel | Column 1 |
| Employee ID | Text | Column 2 |
| Bio | Textarea | Full width |

### NotificationsTab

**Toggle Groups:**
| Group | Options |
|-------|---------|
| Communication | Email, SMS, Push notifications |
| Activity | Appointments, Lab results, Billing updates |
| System | Maintenance alerts, Security alerts |

**Toggle Styling:**
```tsx
// On
"bg-primary"

// Off
"bg-muted"

// Thumb
"bg-card border-border"
```

### SecurityTab

**Password Change Form:**
| Field | Type |
|-------|------|
| Current Password | Password |
| New Password | Password |
| Confirm Password | Password |

**2FA Toggle:**
- Switch component
- Description text
- Setup flow when enabled

**Active Sessions:**
| Column | Description |
|--------|-------------|
| Device | Browser + OS |
| Location | City, Country |
| Last Active | Timestamp |
| Action | Revoke button |

### AppearanceTab

**Theme Selector:**
| Theme | Icon | Description |
|-------|------|-------------|
| Light | Sun | Always light mode |
| Dark | Moon | Always dark mode |
| System | Monitor | Follow system preference |

**Active Theme:**
```tsx
"border-border bg-muted ring-2 ring-ring"
```

**Inactive Theme:**
```tsx
"border border-border"
```

**Color Themes:**
| Theme | Preview | CSS Variable |
|-------|---------|--------------|
| Emerald | Green preview accent | `data-color-theme="emerald"` |
| Sky | Blue preview accent | `data-color-theme="sky"` |
| Teal | Teal preview accent | `data-color-theme="teal"` |

**Implementation:**
```typescript
// useColorTheme hook
const { colorTheme, setColorTheme } = useColorTheme();

// Applied via data attribute
document.documentElement.setAttribute('data-color-theme', colorTheme);
```

**Font Size Selector:**
- Small | Medium | Large options
- Radio group or segmented control
- Active option uses `bg-secondary text-secondary-foreground`

**Compact Mode Toggle:**
- Enabled track: `bg-primary`
- Disabled track: `bg-muted`
- Thumb: `bg-card border-border`

### SystemTab

**Organization Info:**
| Field | Value | Editable |
|-------|-------|----------|
| Organization Name | Hospital Name | Admin only |
| License Number | Govt ID | No |
| Created At | Date | No |

**Localization:**
| Setting | Options |
|---------|---------|
| Timezone | Dropdown (Asia/Kolkata default) |
| Date Format | DD/MM/YYYY, MM/DD/YYYY, YYYY-MM-DD |
| Language | English (en), Hindi (hi) |

---

## Card Shell

```tsx
<Card className="bg-card rounded-2xl border border-border p-6">
  <CardHeader>
    <CardTitle className="text-lg font-semibold">{title}</CardTitle>
    <CardDescription>{description}</CardDescription>
  </CardHeader>
  <CardContent>
    {/* Content */}
  </CardContent>
</Card>
```

---

## Form Input Styling

```tsx
<Input 
  className="bg-background border border-border rounded-lg px-3 py-2
    focus:ring-2 focus:ring-foreground/20 focus:border-foreground"
/>
```

---

## Color Tokens

| Token | Usage |
|-------|-------|
| `bg-card` | Card backgrounds |
| `bg-background` | Page background, inputs |
| `bg-muted` | Inactive tabs, toggle off |
| `bg-foreground` | Active tabs, toggle on, save button |
| `border-border` | All borders |
| `text-foreground` | Primary text |
| `text-muted-foreground` | Secondary text |

---

## Responsive Behavior

| Breakpoint | Layout |
|------------|--------|
| Desktop (>=1024px) | Horizontal tabs + stacked active panel |
| Tablet (<1024px) | Same layout, tighter spacing |
| Mobile (<768px) | Wrapping horizontal tabs + stacked cards |

---

## Related Files

| File | Purpose |
|------|---------|
| `SettingsPageContent.tsx` | Main settings page |
| `SettingsHeader.tsx` | Header with save button |
| `SettingsTabs.tsx` | Tab navigation |
| `useColorTheme.ts` | Color theme hook |
| `globals.css` | Theme CSS variables |

---

## Modification Checklist

- [ ] Maintain grid layout `grid-cols-[240px_1fr]`
- [ ] Use semantic tokens only
- [ ] Test color theme switching
- [ ] Verify `useColorTheme` sync with `data-color-theme`
- [ ] Test form validation
- [ ] Run `pnpm nx run web:build` to verify
