# Admin Settings Screen Specification

> **Route:** `/settings`  
> **Layout:** `UniversalLayout persona="admin"`  
> **RightSidebar:** No  
> **Last Updated:** 2026-03-16

---

## Overview

Tabbed settings interface with 5 sections: Profile, Notifications, Security, Appearance, and System. Supports runtime color themes, notification preferences, and system configuration.

---

## Architecture

```
SettingsPageContent
├── SettingsHeader
│   ├── Title ("Settings")
│   └── Save Changes button
├── Layout Grid (grid-cols-[240px_1fr], gap-6)
│   ├── SettingsTabs (vertical tab list)
│   │   ├── Profile
│   │   ├── Notifications
│   │   ├── Security
│   │   ├── Appearance
│   │   └── System
│   └── Active Tab Content
│       ├── ProfileTab
│       │   ├── Avatar with edit
│       │   └── Form fields (2-column)
│       ├── NotificationsTab
│       │   └── Toggle groups
│       ├── SecurityTab
│       │   ├── Password form
│       │   └── 2FA toggle
│       ├── AppearanceTab
│       │   ├── Theme selector
│       │   ├── Color theme picker
│       │   └── Font size selector
│       └── SystemTab
│           ├── Organization info
│           └── Localization settings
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
<div className="grid grid-cols-[240px_1fr] gap-6">
  {/* Sidebar Tabs */}
  <aside>
    <SettingsTabs activeTab={activeTab} onTabChange={setActiveTab} />
  </aside>
  
  {/* Main Content */}
  <main className="space-y-6">
    {activeTabContent}
  </main>
</div>
```

| Element | Value |
|---------|-------|
| Sidebar width | 240px (`grid-cols-[240px_1fr]`) |
| Gap | 24px (`gap-6`) |
| Main content | `flex-1` |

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
"bg-muted text-foreground rounded-lg font-medium border-l-2 border-foreground"
```

### Inactive Tab Styling

```tsx
"text-muted-foreground hover:bg-muted/50 hover:text-foreground"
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
"bg-foreground"

// Off
"bg-muted"

// Thumb
"bg-background"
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
"border-2 border-foreground"
```

**Inactive Theme:**
```tsx
"border border-border"
```

**Color Themes:**
| Theme | Preview | CSS Variable |
|-------|---------|--------------|
| Slate | Gray swatch | `data-color-theme="slate"` |
| Warm | Beige swatch | `data-color-theme="warm"` |
| Cool | Blue-gray swatch | `data-color-theme="cool"` |
| Sage | Green swatch | `data-color-theme="sage"` |
| Rose | Pink swatch | `data-color-theme="rose"` |

**Implementation:**
```typescript
// useColorTheme hook
const { theme, setTheme } = useColorTheme();

// Applied via data attribute
document.documentElement.setAttribute('data-color-theme', theme);
```

**Font Size Selector:**
- Small | Medium | Large options
- Radio group or segmented control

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
| Desktop (>=1024px) | 240px sidebar + content |
| Tablet (<1024px) | Horizontal tabs, stacked content |
| Mobile (<768px) | Dropdown tab selector |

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
