<!--
  ┌─────────────────────────────────────────────────────────────────────┐
  │  SAJID DESIGN WORKFLOWS PLAYBOOK                                    │
  │  Source: Sajid - "The Easy Way to Design Top Tier Websites"        │
  │  Target: Khanect OMNI Hospital SaaS                                 │
  │  Views: 1.1M+ (Proven methodology)                                  │
  └─────────────────────────────────────────────────────────────────────┘
-->

# 🎨 Top-Tier Website Design Workflows
Last Updated: 2026-02-26

## Complete Playbook from Sajid's Methodology

---

# 1. EXECUTIVE SUMMARY

## The Sajid Design Philosophy

> **"Don't reinvent the wheel, just realign it."** — Anthony D'Angelo

Sajid's design methodology is a **pragmatic, first-principles approach** to web design that emphasizes:

| Principle | Description | Impact |
|-----------|-------------|--------|
| **Atomic Design** | Breaking down UI into atoms → molecules → organisms → templates → pages | Reusable, scalable components |
| **Copy Excellence** | Study and adapt proven layouts rather than inventing from scratch | Faster delivery, proven results |
| **Goal-Driven Design** | Every design decision serves a predefined business goal | Higher conversion, clearer UX |
| **60-30-10 Rule** | Balanced color distribution for visual harmony | Professional, polished appearance |
| **First Principles Thinking** | Deconstruct problems to fundamental truths | Innovative, efficient solutions |

### Why This Works for Hospital SaaS

Hospital management systems face unique challenges:
- **Multiple personas** (Admin, Clinical, Service, Facilities)
- **High-stakes workflows** (patient care, medication, emergencies)
- **Strict compliance** (HIPAA, accessibility)
- **Time-critical decisions** (alerts, notifications)

Sajid's atomic approach enables **role-specific interfaces** while maintaining a **unified design system**.

---

# 2. CORE WORKFLOW FROM SAJID

## 2.1 The 5-Stage Atomic Design Process

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    ATOMIC DESIGN HIERARCHY                               │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│   ATOMS ──────► MOLECULES ──────► ORGANISMS ──────► TEMPLATES ───► PAGES│
│   (Basic       (Simple groups    (Complex         (Page            (Real│
│   building     of atoms)         sections)         blueprints)      content)│
│   blocks)                                                               │
│                                                                          │
│   • Buttons    • Form fields     • Navigation    • Dashboard      • Admin│
│   • Inputs     • Search bars     • Patient       layout           Dashboard│
│   • Labels     • Cards           cards           • Provider       • Provider│
│   • Icons      • Badges          • Stats grid    layout           Dashboard│
│   • Colors     • Avatars         • Sidebar       • Settings       • Patient│
│   • Typography                   menu            page             Detail   │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### Detailed Breakdown

| Stage | Definition | Hospital SaaS Example | Design File |
|-------|------------|----------------------|-------------|
| **Atoms** | Smallest indivisible UI elements | A button, an input field, a status badge | `atoms/buttons.fig` |
| **Molecules** | Groups of atoms working together | Patient search bar (icon + input + button) | `molecules/search.fig` |
| **Organisms** | Complex UI sections | Patient card (avatar + name + vitals + actions) | `organisms/cards.fig` |
| **Templates** | Page layouts without content | Dashboard wireframe with placeholder zones | `templates/dashboard.fig` |
| **Pages** | Final screens with real content | Live Admin Dashboard with patient data | `pages/dashboard.fig` |

## 2.2 Step-by-Step Design Process

### Phase 1: Discovery & Research (20% of time)

```
┌─────────────────────────────────────────────────────────────────┐
│  CLIENT QUESTIONNAIRE (Adapted from Sajid's Methodology)        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  1. WHAT DO YOU WANT EXACTLY AND WHY?                          │
│     → Understand core objectives beyond surface requirements    │
│                                                                 │
│  2. WHO ARE THE USERS? (4 Hospital Personas)                   │
│     → Command Center (Admin): Observability, metrics           │
│     → Provider (Clinical): Patient flow, task management       │
│     → Fulfillment (Service): Throughput, order processing      │
│     → Taskmaster (Facilities): Binary simplicity, mobile-first │
│                                                                 │
│  3. WHAT MAKES YOUR SERVICE UNIQUE?                            │
│     → Multi-tenancy, role-based interfaces, compliance-ready   │
│                                                                 │
│  4. WHAT'S THE PRIMARY CALL TO ACTION?                         │
│     → "See hospital health in 3 seconds" (Admin)               │
│     → "Access patient context immediately" (Clinical)          │
│     → "Process ticket, move to next" (Service)                 │
│     → "Job Open → Job Done" (Facilities)                       │
│                                                                 │
│  5. WHAT FEATURES ARE NEEDED FOR SUCCESS?                      │
│     → Dashboard widgets, patient cards, kanban boards          │
│     → Task streams, alerts, calendar, analytics                │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Phase 2: Content Strategy & Information Architecture

**Sajid's "Perfect Landing Page" Structure (Adapted for SaaS Dashboard):**

| Section | Purpose | Hospital SaaS Application |
|---------|---------|---------------------------|
| **Navbar** | Navigation + brand | Role switcher, notifications, search |
| **Hero** | Emotional hook + CTA | Greeting header with patient count |
| **Benefits** | Value proposition (3 items) | Quick stats cards (occupancy, revenue, staff) |
| **Features** | Logical proof | Feature grid with icons |
| **Reviews** | Social proof | Testimonials from hospital admins |
| **Gallery** | Visual proof | Dashboard screenshots, mobile views |
| **Offer** | Pricing/plans | Tier comparison for hospital sizes |
| **FAQ** | Objection handling | Common questions about security, integration |
| **CTA** | Final conversion | "Start Free Trial" / "Schedule Demo" |

### Phase 3: Wireframing (Low-Fidelity)

**Sajid's Approach:**
> "Don't try to come up with the layout on your own. Copy the best ones that already exist."

**Process:**
1. Search "best landing page" or "best dashboard design" on YouTube
2. Analyze 3-5 top examples
3. Identify patterns and layouts
4. Adapt to your use case

**Wireframe Priorities:**
- Information hierarchy (what's most important?)
- User flow (how do they navigate?)
- Content placement (where do elements live?)

### Phase 4: Visual Design (High-Fidelity)

**Applying the 60-30-10 Rule:**

```
┌──────────────────────────────────────────────────────────────────┐
│                    COLOR DISTRIBUTION                             │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │████████████████████████████████████████░░░░░░░░░░░░░░░░│    │
│  │████████████████████████████████████████░░░░░░░░░░░░░░░░│    │
│  │████████████████████████████████████████░░░░░░░░░░░░░░░░│    │
│  │████████████████████████████████████████░░░░░░░░░░░░░░░░│    │
│  │████████████████████████████████████████░░░░░░░░░░░░░░░░│    │
│  │████████████████████████████████████████░░░░░░░░░░░░░░░░│    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                  │
│  60% DOMINANT        30% SECONDARY        10% ACCENT            │
│  #fafafa (bg)        #e4e4e7 (borders)    #64748b (slate)       │
│  #18181b (text)      #71717a (muted)      #ef4444 (critical)    │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

### Phase 5: Prototyping & Testing

**Tools Recommended by Sajid's Ecosystem:**

| Tool Type | Tool | Purpose | Cost |
|-----------|------|---------|------|
| Design | Figma | UI design, prototyping | Free tier |
| Inspiration | Dribbble | Visual references | Free |
| Colors | Realtime Colors | Live color testing | Free |
| Typography | Google Fonts | Font selection | Free |
| Icons | Lucide React | Consistent icon set | Free |

## 2.3 Decision-Making Framework

### The Sajid Decision Matrix

When faced with design choices, ask:

```
                    HIGH IMPACT
                         │
         ┌───────────────┼───────────────┐
         │    DO FIRST   │   SCHEDULE    │
         │   (Critical)  │  (Important)  │
         │               │               │
LOW EFFORT├───────────────┼───────────────┤HIGH EFFORT
         │    DELEGATE   │    AVOID      │
         │   (Quick wins)│  (Low value)  │
         │               │               │
         └───────────────┼───────────────┘
                         │
                    LOW IMPACT
```

### Design Decision Checklist

- [ ] Does this element serve a predefined goal?
- [ ] Is it consistent with the atomic design hierarchy?
- [ ] Does it follow the 60-30-10 color rule?
- [ ] Is the typography readable and hierarchical?
- [ ] Is spacing consistent (rhythm and balance)?
- [ ] Can it be broken down into smaller reusable components?
- [ ] Would this confuse a first-time user?
- [ ] Is it accessible (contrast, keyboard navigation)?

---

# 3. HOSPITAL SaaS APPLICATION

## 3.1 Dashboard Design Workflow

### The 4-Persona Design Strategy

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    KHANECT OMNI PERSONA ARCHITECTURE                     │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐         │
│  │  COMMAND CENTER │  │    PROVIDER     │  │  FULFILLMENT    │         │
│  │    (Admin)      │  │   (Clinical)    │  │    (Service)    │         │
│  │                 │  │                 │  │                 │         │
│  │  📊 Dashboard   │  │  👤 Patient     │  │  📋 Kanban      │         │
│  │  📈 Analytics   │  │     Cards       │  │     Board       │         │
│  │  ⚙️ Settings    │  │  ✅ Task Stream │  │  📦 Inventory   │         │
│  │  📄 Documents   │  │  🔔 Smart       │  │  ⚠️ Alerts      │         │
│  │                 │  │     Alerts      │  │                 │         │
│  │  Goal: See      │  │  Goal: Reduce   │  │  Goal: Process  │         │
│  │  business       │  │  clicks, get    │  │  ticket, move   │         │
│  │  health in      │  │  to patient     │  │  to next        │         │
│  │  3 seconds      │  │  context        │  │                 │         │
│  └────────┬────────┘  └────────┬────────┘  └────────┬────────┘         │
│           │                    │                    │                   │
│           └────────────────────┼────────────────────┘                   │
│                                │                                        │
│                     ┌──────────┴──────────┐                            │
│                     │    TASKMASTER       │                            │
│                     │   (Facilities)      │                            │
│                     │                     │                            │
│                     │  🔧 Job Stream      │                            │
│                     │  📸 Photo Proof     │                            │
│                     │  🗺️ Location Map    │                            │
│                     │                     │                            │
│                     │  Goal: Binary       │                            │
│                     │  simplicity         │                            │
│                     │  Job Open → Done    │                            │
│                     └─────────────────────┘                            │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### Dashboard Layout Atoms → Pages

#### Command Center (Admin) Atomic Breakdown

```
ATOMS                                    MOLECULES
─────────────────────────────────────────────────────────────
• Button (primary/secondary)    →    • StatsCardHeader
• Avatar (user image)           →    • MetricDisplay
• Badge (status indicators)     →    • NavigationItem
• Icon (lucide icons)           →    • SearchInput
• Input (form fields)           →    • FilterTab
• Progress bar                  →    • NotificationDot
                                    
                                    ORGANISMS
                                    ─────────────────────
                                    • GreetingHeader
                                    • StatsCard
                                    • MiniCalendar
                                    • PatientListItem
                                    • TimelineEvent
                                    • VisitDetailsPanel
                                    
                                    TEMPLATES
                                    ─────────────────────
                                    • DashboardLayout
                                      - LeftSidebar (240px)
                                      - MainContent (fluid)
                                      - RightSidebar (320px)
                                    
                                    PAGES
                                    ─────────────────────
                                    • AdminDashboard
                                    • AnalyticsDashboard
                                    • SettingsPage
                                    • DocumentsPage
```

#### Provider (Clinical) Atomic Breakdown

```
ATOMS                                    MOLECULES
─────────────────────────────────────────────────────────────
• PatientAvatar                 →    • VitalSignDisplay
• PriorityIndicator (border)    →    • DiagnosisBadge
• ActionButton                  →    • QuickActionGroup
• SwipeIndicator                →    • TaskItem
                                    
                                    ORGANISMS
                                    ─────────────────────
                                    • PatientCard
                                    • PatientCardStack
                                    • TaskStream
                                    • SmartAlert
                                    
                                    TEMPLATES
                                    ─────────────────────
                                    • ProviderLayout
                                      - ProviderSidebar (208px)
                                      - PatientCardArea
                                      - TaskPanel
                                    
                                    PAGES
                                    ─────────────────────
                                    • ProviderDashboard
                                    • PatientDetail
```

## 3.2 Component Library Approach

### Atomic Component Hierarchy

```typescript
// ATOMS - Foundational components
// src/components/ui/atoms/
├── Button.tsx           // Primary, secondary, ghost variants
├── Input.tsx            // Text, number, date inputs
├── Label.tsx            // Form labels
├── Badge.tsx            // Status badges
├── Avatar.tsx           // User avatars
├── Icon.tsx             // Lucide icon wrapper
├── Divider.tsx          // Section dividers
└── Spinner.tsx          // Loading states

// MOLECULES - Combined atoms
// src/components/ui/molecules/
├── FormField.tsx        // Label + Input + Error
├── SearchBar.tsx        // Icon + Input + Button
├── StatDisplay.tsx      // Label + Value + Trend
├── UserChip.tsx         // Avatar + Name + Role
├── NotificationItem.tsx // Icon + Text + Time
└── BreadcrumbItem.tsx   // Icon + Label + Separator

// ORGANISMS - Complex sections
// src/components/ui/organisms/
├── PatientCard.tsx      // Avatar + Vitals + Diagnosis + Actions
├── GreetingHeader.tsx   // Welcome + Date + Summary
├── StatsCard.tsx        // Header + Metrics + Chart
├── Timeline.tsx         // Time slots + Events
├── Sidebar.tsx          // Logo + Nav + User
└── DataTable.tsx        // Headers + Rows + Pagination

// TEMPLATES - Page layouts
// src/components/layout/
├── DashboardLayout.tsx  // Sidebar + Header + Content
├── AuthLayout.tsx       // Centered auth forms
├── SettingsLayout.tsx   // Tabs + Content areas
└── PrintLayout.tsx      // Optimized for printing

// PAGES - Full screens
// src/app/(dashboard)/dashboard/
├── page.tsx             // Admin dashboard
├── analytics/
├── settings/
└── documents/
```

### Component Design Principles

| Principle | Implementation | Example |
|-----------|---------------|---------|
| **Single Responsibility** | Each component does one thing well | `Avatar` only handles user images |
| **Composition** | Complex components built from simple ones | `PatientCard` = `Avatar` + `Badge` + `Button` |
| **Props Interface** | Clear, typed props | `interface PatientCardProps { patient: Patient; onSelect: () => void; }` |
| **Default Variants** | Sensible defaults with override options | `Button variant="primary"` as default |
| **Accessibility** | ARIA labels, keyboard navigation | `aria-label`, `role`, `tabIndex` |

## 3.3 Multi-Tenancy Design Considerations

### Design Tokens for Multi-Tenant Branding

```css
/* Base tokens (unchanged across tenants) */
:root {
  /* Spacing */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  
  /* Typography */
  --font-sans: 'Inter', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', monospace;
  
  /* Font sizes */
  --text-xs: 12px;
  --text-sm: 14px;
  --text-base: 16px;
  --text-lg: 18px;
  --text-xl: 20px;
  --text-2xl: 24px;
  --text-3xl: 30px;
  
  /* Border radius */
  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;
  --radius-full: 9999px;
  
  /* Shadows */
  --shadow-sm: 0 1px 2px rgba(0,0,0,0.05);
  --shadow-md: 0 4px 6px rgba(0,0,0,0.1);
  --shadow-lg: 0 10px 15px rgba(0,0,0,0.1);
  
  /* Transitions */
  --transition-fast: 150ms ease;
  --transition-base: 250ms ease;
  --transition-slow: 350ms ease;
}

/* Semantic tokens (tenant-customizable) */
:root {
  /* Primary brand color (tenant-specific) */
  --brand-50: #f8fafc;
  --brand-100: #f1f5f9;
  --brand-500: #64748b;
  --brand-600: #475569;
  --brand-900: #0f172a;
  
  /* Status colors (consistent across healthcare) */
  --status-critical: #ef4444;
  --status-high: #f97316;
  --status-medium: #eab308;
  --status-low: #22c55e;
  
  /* Semantic colors */
  --background: #fafafa;
  --foreground: #18181b;
  --muted: #f4f4f5;
  --muted-foreground: #71717a;
  --border: #e4e4e7;
  --card: #ffffff;
  --card-foreground: #18181b;
}
```

### Tenant Customization Points

| Element | Customizable | Default | Override Method |
|---------|--------------|---------|-----------------|
| Logo | ✅ Yes | Khanect Omni | `tenant.logo_url` |
| Primary Color | ✅ Yes | `#64748b` | `tenant.brand_color` |
| Font Family | ⚠️ Limited | Inter | CSS variable |
| Border Radius | ⚠️ Limited | 12px | CSS variable |
| Feature Toggles | ✅ Yes | All enabled | `tenant.features_enabled` |
| Dashboard Widgets | ✅ Yes | Standard set | Database config |

### Role-Based UI Adaptations

```typescript
// Role-based component rendering
interface RoleConfig {
  sidebar: SidebarVariant;
  dashboardWidgets: WidgetType[];
  actions: ActionType[];
  theme: ThemeVariant;
}

const roleConfigs: Record<UserRole, RoleConfig> = {
  admin: {
    sidebar: 'full',
    dashboardWidgets: ['stats', 'calendar', 'patients', 'analytics'],
    actions: ['create', 'edit', 'delete', 'export'],
    theme: 'default'
  },
  provider: {
    sidebar: 'clinical',
    dashboardWidgets: ['patient-cards', 'tasks', 'alerts'],
    actions: ['view', 'update-vitals', 'prescribe'],
    theme: 'clinical'
  },
  fulfillment: {
    sidebar: 'service',
    dashboardWidgets: ['kanban', 'queue', 'inventory'],
    actions: ['process', 'complete', 'escalate'],
    theme: 'service'
  },
  facilities: {
    sidebar: 'minimal',
    dashboardWidgets: ['jobs', 'map', 'alerts'],
    actions: ['start', 'complete', 'photo-proof'],
    theme: 'mobile-optimized'
  }
};
```

---

# 4. DESIGN SPECS

## 4.1 Color System (Minimal Monochromatic)

### Primary Palette

| Token | Hex | RGB | Usage |
|-------|-----|-----|-------|
| `background` | `#fafafa` | 250, 250, 250 | Page background |
| `foreground` | `#18181b` | 24, 24, 27 | Primary text |
| `card` | `#ffffff` | 255, 255, 255 | Card backgrounds |
| `card-foreground` | `#18181b` | 24, 24, 27 | Card text |
| `muted` | `#f4f4f5` | 244, 244, 245 | Secondary backgrounds |
| `muted-foreground` | `#71717a` | 113, 113, 122 | Secondary text |
| `border` | `#e4e4e7` | 228, 228, 231 | Borders, dividers |
| `input` | `#e4e4e7` | 228, 228, 231 | Input borders |
| `primary` | `#18181b` | 24, 24, 27 | Primary buttons |
| `primary-foreground` | `#fafafa` | 250, 250, 250 | Text on primary |
| `secondary` | `#f4f4f5` | 244, 244, 245 | Secondary buttons |
| `secondary-foreground` | `#18181b` | 24, 24, 27 | Text on secondary |
| `accent` | `#f4f4f5` | 244, 244, 245 | Accent elements |
| `accent-foreground` | `#18181b` | 24, 24, 27 | Text on accent |
| `destructive` | `#ef4444` | 239, 68, 68 | Errors, critical alerts |
| `destructive-foreground` | `#fafafa` | 250, 250, 250 | Text on destructive |

### Priority Indicators (Patient Cards)

| Priority | Border Color | Background | Usage |
|----------|--------------|------------|-------|
| Critical | `border-l-red-400` | Subtle red tint | Emergency patients |
| High | `border-l-zinc-400` | Subtle gray | Urgent cases |
| Medium | `border-l-zinc-300` | Default | Standard priority |
| Low | `border-l-zinc-200` | Muted | Routine cases |

## 4.2 Typography System

### Font Stack

```css
--font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
--font-mono: 'JetBrains Mono', 'Fira Code', Consolas, monospace;
```

### Type Scale

| Token | Size | Line Height | Weight | Letter Spacing | Usage |
|-------|------|-------------|--------|----------------|-------|
| `text-4xl` | 36px | 40px | 600 | -0.02em | Page titles |
| `text-3xl` | 30px | 36px | 600 | -0.02em | Section headers |
| `text-2xl` | 24px | 32px | 600 | -0.02em | Card titles |
| `text-xl` | 20px | 28px | 600 | -0.02em | Subsection headers |
| `text-lg` | 18px | 28px | 500 | -0.01em | Large body text |
| `text-base` | 16px | 24px | 400 | 0 | Body text |
| `text-sm` | 14px | 20px | 400 | 0 | Small text, labels |
| `text-xs` | 12px | 16px | 400 | 0.01em | Captions, timestamps |

## 4.3 Spacing System

### Spacing Scale

| Token | Value | Usage |
|-------|-------|-------|
| `space-0` | 0px | No spacing |
| `space-1` | 4px | Tight gaps |
| `space-2` | 8px | Small gaps |
| `space-3` | 12px | Default component padding |
| `space-4` | 16px | Standard gaps |
| `space-5` | 20px | Card padding |
| `space-6` | 24px | Section gaps |
| `space-8` | 32px | Large section spacing |
| `space-10` | 40px | Page padding |
| `space-12` | 48px | Major section breaks |

### Layout Grid

```
┌─────────────────────────────────────────────────────────────────────┐
│                           12-COLUMN GRID                             │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  Gutter: 24px (space-6)                                              │
│  Margin: 48px (space-12) on desktop                                  │
│  Max-width: 1440px                                                   │
│                                                                      │
│  ┌────┐  ┌────┐  ┌────┐  ┌────┐  ┌────┐  ┌────┐                    │
│  │ 1  │  │ 2  │  │ 3  │  │ 4  │  │ 5  │  │ 6  │                    │
│  └────┘  └────┘  └────┘  └────┘  └────┘  └────┘                    │
│  ┌────┐  ┌────┐  ┌────┐  ┌────┐  ┌────┐  ┌────┐                    │
│  │ 7  │  │ 8  │  │ 9  │  │ 10 │  │ 11 │  │ 12 │                    │
│  └────┘  └────┘  └────┘  └────┘  └────┘  └────┘                    │
│                                                                      │
│  Common Layouts:                                                     │
│  • Sidebar + Content: 3 cols + 9 cols                                │
│  • Three-column: 4 cols + 4 cols + 4 cols                            │
│  • Two-column: 6 cols + 6 cols                                       │
│  • Golden ratio: 7 cols + 5 cols                                     │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

## 4.4 Border Radius

| Token | Value | Usage |
|-------|-------|-------|
| `radius-sm` | 6px | Small elements, tags |
| `radius-md` | 8px | Buttons, inputs |
| `radius-lg` | 12px | Cards, modals |
| `radius-xl` | 16px | Large cards, panels |
| `radius-2xl` | 20px | Hero sections |
| `radius-full` | 9999px | Pills, avatars |

## 4.5 Shadows

| Token | Value | Usage |
|-------|-------|-------|
| `shadow-sm` | `0 1px 2px rgba(0,0,0,0.05)` | Subtle elevation |
| `shadow-md` | `0 4px 6px rgba(0,0,0,0.05)` | Cards |
| `shadow-lg` | `0 10px 15px rgba(0,0,0,0.05)` | Modals, dropdowns |
| `shadow-xl` | `0 20px 25px rgba(0,0,0,0.05)` | Overlays |

## 4.6 Animation Specifications

### Timing Functions

| Name | Value | Usage |
|------|-------|-------|
| `ease-default` | `cubic-bezier(0.4, 0, 0.2, 1)` | Standard transitions |
| `ease-in` | `cubic-bezier(0.4, 0, 1, 1)` | Elements entering |
| `ease-out` | `cubic-bezier(0, 0, 0.2, 1)` | Elements leaving |
| `ease-bounce` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Playful interactions |

### Durations

| Token | Value | Usage |
|-------|-------|-------|
| `duration-fast` | 150ms | Hover states |
| `duration-normal` | 250ms | Standard transitions |
| `duration-slow` | 350ms | Page transitions |
| `duration-slower` | 500ms | Complex animations |

---

# 5. IMPLEMENTATION CHECKLIST

## 5.1 Pre-Design Phase

- [ ] **Stakeholder Interview**
  - [ ] Document user personas (4 hospital roles)
  - [ ] Define primary goals for each persona
  - [ ] Identify existing pain points
  - [ ] Review competitor applications

- [ ] **Content Audit**
  - [ ] List all required data types (patients, appointments, tasks)
  - [ ] Map data relationships
  - [ ] Identify required integrations
  - [ ] Document compliance requirements

- [ ] **Technical Discovery**
  - [ ] Review Supabase schema
  - [ ] Identify API requirements
  - [ ] Define real-time update needs
  - [ ] Plan multi-tenancy implementation

## 5.2 Design Phase

- [ ] **Atomic Design System Setup**
  - [ ] Create color tokens
  - [ ] Define typography scale
  - [ ] Build spacing system
  - [ ] Document component hierarchy

- [ ] **Atoms Library**
  - [ ] Buttons (primary, secondary, ghost, danger)
  - [ ] Inputs (text, number, date, select)
  - [ ] Labels and helper text
  - [ ] Icons (Lucide icon set)
  - [ ] Avatars and badges

- [ ] **Molecules Library**
  - [ ] Form fields
  - [ ] Search bars
  - [ ] Navigation items
  - [ ] Stat displays
  - [ ] Notification items

- [ ] **Organisms Library**
  - [ ] Patient cards
  - [ ] Stats cards
  - [ ] Greeting headers
  - [ ] Sidebars
  - [ ] Data tables

- [ ] **Templates**
  - [ ] Dashboard layout
  - [ ] Auth layout
  - [ ] Settings layout
  - [ ] Print layout

- [ ] **Pages**
  - [ ] Admin dashboard
  - [ ] Provider dashboard
  - [ ] Fulfillment dashboard
  - [ ] Facilities dashboard
  - [ ] Settings pages
  - [ ] Documents page

## 5.3 Development Phase

- [ ] **Project Setup**
  - [ ] Initialize Next.js project
  - [ ] Configure Tailwind CSS
  - [ ] Set up shadcn/ui
  - [ ] Configure Supabase

- [ ] **Component Development**
  - [ ] Build atoms
  - [ ] Compose molecules
  - [ ] Assemble organisms
  - [ ] Create templates
  - [ ] Implement pages

- [ ] **Integration**
  - [ ] Connect to Supabase
  - [ ] Implement authentication
  - [ ] Add real-time subscriptions
  - [ ] Set up Row Level Security

- [ ] **Testing**
  - [ ] Unit tests for components
  - [ ] Integration tests for workflows
  - [ ] Accessibility audit
  - [ ] Performance testing

## 5.4 Launch Phase

- [ ] **Pre-Launch**
  - [ ] Final design review
  - [ ] Content review
  - [ ] Accessibility check
  - [ ] Performance optimization

- [ ] **Launch**
  - [ ] Deploy to production
  - [ ] Configure monitoring
  - [ ] Set up analytics
  - [ ] Document known issues

- [ ] **Post-Launch**
  - [ ] Gather user feedback
  - [ ] Monitor error rates
  - [ ] Track performance metrics
  - [ ] Plan iterations

---

# 6. ACTION STEPS

## Week 1: Foundation

| Day | Task | Deliverable |
|-----|------|-------------|
| 1 | Stakeholder interviews | Interview notes |
| 2 | Competitor analysis | Analysis document |
| 3 | Information architecture | Site map, user flows |
| 4 | Atomic design system setup | Design tokens, color palette |
| 5 | Wireframing (low-fidelity) | Wireframe sketches |

## Week 2: Design System

| Day | Task | Deliverable |
|-----|------|-------------|
| 1 | Atoms design | Button, input, label components |
| 2 | Molecules design | Form fields, search bars |
| 3 | Organisms design | Cards, headers, sidebars |
| 4 | Templates design | Page layouts |
| 5 | Design review | Feedback, iterations |

## Week 3: Page Design

| Day | Task | Deliverable |
|-----|------|-------------|
| 1 | Admin dashboard | High-fidelity mockups |
| 2 | Provider dashboard | High-fidelity mockups |
| 3 | Fulfillment dashboard | High-fidelity mockups |
| 4 | Facilities dashboard | High-fidelity mockups |
| 5 | Settings & other pages | High-fidelity mockups |

## Week 4: Handoff & Development Start

| Day | Task | Deliverable |
|-----|------|-------------|
| 1 | Design documentation | Component specs |
| 2 | Developer handoff | Figma links, assets |
| 3 | Technical setup | Project initialized |
| 4 | Component development | Atoms built |
| 5 | Sprint planning | Development roadmap |

---

# 7. COMMON MISTAKES

## 7.1 Design Mistakes

### ❌ Mistake 1: Starting from Scratch
**Problem:** Trying to invent new layouts instead of learning from proven designs.

**Solution (Sajid's Method):**
- Search "best dashboard design" on YouTube
- Analyze 5+ successful examples
- Identify common patterns
- Adapt to your specific needs

### ❌ Mistake 2: Skipping the Atomic Hierarchy
**Problem:** Building pages without reusable components leads to inconsistency.

**Solution:**
```
✅ DO: Build atoms → molecules → organisms → templates → pages
❌ DON'T: Jump straight to designing full pages
```

### ❌ Mistake 3: Ignoring the 60-30-10 Rule
**Problem:** Uneven color distribution creates visual chaos.

**Solution:**
```
✅ DO: Use 60% dominant, 30% secondary, 10% accent
❌ DON'T: Use 5+ accent colors equally
```

### ❌ Mistake 4: Forgetting White Space
**Problem:** Cluttered interfaces overwhelm users.

**Solution (Sajid's Tip):**
> "Start with plenty of space, then refine by making big adjustments first, followed by smaller and smaller steps."

### ❌ Mistake 5: Inconsistent Spacing
**Problem:** Random padding and margins look unprofessional.

**Solution:**
```css
/* ✅ DO: Use a spacing scale */
--space-1: 4px;
--space-2: 8px;
--space-3: 12px;
--space-4: 16px;

/* ❌ DON'T: Use arbitrary values */
padding: 13px;
margin: 27px;
```

## 7.2 Hospital SaaS Specific Mistakes

### ❌ Mistake 6: One-Size-Fits-All Design
**Problem:** Same interface for all roles ignores different needs.

**Solution:**
| Role | Interface Priority |
|------|-------------------|
| Admin | Data density, charts |
| Clinical | Patient focus, quick actions |
| Service | Task throughput |
| Facilities | Mobile-first, binary actions |

### ❌ Mistake 7: Overlooking Accessibility
**Problem:** Healthcare apps must work for all users, including those with disabilities.

**Solution:**
- WCAG 2.2 AA compliance
- High contrast ratios (minimum 4.5:1)
- Keyboard navigation
- Screen reader support
- Focus indicators

### ❌ Mistake 8: Ignoring Performance
**Problem:** Slow loading in emergency situations is dangerous.

**Solution:**
- Lazy loading for non-critical content
- Optimized images
- Efficient data fetching
- Skeleton loading states

### ❌ Mistake 9: Poor Error Handling
**Problem:** Cryptic error messages confuse healthcare workers.

**Solution:**
```
❌ DON'T: "Error 500: NullPointerException"
✅ DO: "Unable to save patient record. Please check your connection and try again."
```

### ❌ Mistake 10: Missing Mobile Considerations
**Problem:** Facilities staff need mobile access but desktop design won't work.

**Solution:**
- Touch-friendly targets (minimum 44x44px)
- Simplified workflows for mobile
- Offline capability for critical features
- Push notifications for urgent alerts

---

# 8. BEFORE/AFTER

## 8.1 Design System Transformation

### Before (Ad-hoc Design)
```
❌ 15 different button styles across the app
❌ Inconsistent spacing (13px, 27px, 41px)
❌ Colors hardcoded (#3b82f6, #2563eb, #1d4ed8)
❌ Typography with no scale (14px, 15px, 17px)
❌ No component reusability
```

### After (Atomic Design System)
```
✅ 4 button variants (primary, secondary, ghost, danger)
✅ Consistent 8px spacing scale
✅ Semantic color tokens (--primary, --secondary)
✅ Type scale with clear hierarchy
✅ 50+ reusable components
```

## 8.2 Dashboard Transformation

### Before (Generic Dashboard)
```
┌─────────────────────────────────────────┐
│  Generic Dashboard                      │
├─────────────────────────────────────────┤
│  • Cluttered with unrelated widgets     │
│  • No clear information hierarchy       │
│  • Same view for all users              │
│  • Static, no real-time updates         │
│  • Requires training to navigate        │
└─────────────────────────────────────────┘
```

### After (Role-Based Dashboard)
```
┌─────────────────────────────────────────┐
│  Command Center (Admin)                 │
├─────────────────────────────────────────┤
│  ┌─────────┐ ┌─────────┐ ┌─────────┐   │
│  │ Occupancy│ │ Revenue │ │ Staff   │   │
│  │   87%   │ │ +12.5%  │ │ 45/50   │   │
│  └─────────┘ └─────────┘ └─────────┘   │
│  ┌─────────────────┐ ┌──────────────┐  │
│  │  Patient Flow   │ │   Calendar   │  │
│  │  Chart          │ │              │  │
│  └─────────────────┘ └──────────────┘  │
│  ┌─────────────────────────────────┐   │
│  │      Recent Alerts              │   │
│  └─────────────────────────────────┘   │
└─────────────────────────────────────────┘

Key Improvements:
✅ Widgets relevant to admin role
✅ Clear visual hierarchy
✅ Real-time data updates
✅ Actionable insights at a glance
✅ 3-second information retrieval
```

## 8.3 Patient Card Transformation

### Before (Basic Patient Info)
```
┌─────────────────────────────────────┐
│ John Doe           [View] [Edit]    │
│ Age: 45                             │
│ Room: 302                           │
│ Status: Critical                    │
└─────────────────────────────────────┘
```

### After (Clinical Patient Card)
```
┌─────────────────────────────────────┐
│ │  ┌────┐                           │
│ │  │ 👤 │ John Doe        ● Critical │
│▓│  └────┘ Age 45 │ M │ Room 302      │
│ │                Diagnosis: Pneumonia│
│ │  HR: 72  BP: 120/80  SpO2: 98%    │
│ │  [View Vitals] [Prescribe] [Transfer]
└─────────────────────────────────────┘
▓ = Priority indicator (left border)

Key Improvements:
✅ Visual priority indicator
✅ Key vitals at a glance
✅ Quick action buttons
✅ Diagnosis visibility
✅ Avatar for quick recognition
```

---

# 9. CROSS-REFERENCES

## 9.1 Internal References

| Document | Location | Purpose |
|----------|----------|---------|
| Project Roadmap | `AGENTS.md` | Current status and phases |
| Component Specs | `.planning/specs/` | Detailed component documentation |
| Design Tokens | `src/app/globals.css` | CSS variables and theming |
| Component Library | `src/components/ui/` | shadcn/ui components |

### Component Specs Directory

```
.planning/specs/
├── LEFT_SIDEBAR.md          # Sidebar navigation specs
├── RIGHT_SIDEBAR.md         # Calendar and timeline specs
├── CONNECTED_MASTER_DETAIL.md # Patient list + details
├── STATISTICS_PAGE.md       # Analytics page specs
├── SETTINGS_PAGE.md         # Settings tabs specs
├── DOCUMENTS_PAGE.md        # Document management specs
├── SCHEDULE_PAGE.md         # Calendar/schedule specs
└── PATIENT_DETAIL_PAGE.md   # Patient profile view specs
```

## 9.2 External References

### Sajid's Recommended Resources

| Resource | URL | Purpose |
|----------|-----|---------|
| Sajid's Color Generator | Search: "Sajid Color Generator" | Color palette creation |
| Realtime Colors | realtimecolors.com | Live color testing |
| Open Color | opencolor.io | Open-source color schemes |
| Coolors | coolors.co | Palette generation |
| Tint & Shade Generator | maketintsandshades.com | Color variations |

### Design Inspiration

| Resource | URL | Focus |
|----------|-----|-------|
| Dribbble | dribbble.com | UI/UX inspiration |
| Awwwards | awwwards.com | Award-winning designs |
| Mobbin | mobbin.com | Mobile app patterns |
| SaaS Interface | saasinterface.com | SaaS-specific UI |
| UI Patterns | uipatterns.io | Common UI patterns |

### Tools Used in Khanect OMNI

| Tool | Version | Purpose |
|------|---------|---------|
| Next.js | 16.1.6 | React framework |
| React | 19.2.3 | UI library |
| TypeScript | 5.x | Type safety |
| Tailwind CSS | 4.x | Styling |
| shadcn/ui | Latest | Component library |
| Framer Motion | 12.x | Animations |
| GSAP | 3.x | Advanced animations |
| Lucide React | Latest | Icons |
| Recharts | 3.x | Data visualization |

## 9.3 Further Reading

### Books

| Book | Author | Relevance |
|------|--------|-----------|
| Atomic Design | Brad Frost | Foundational methodology |
| Don't Make Me Think | Steve Krug | Usability principles |
| Refactoring UI | Adam Wathan & Steve Schoger | Practical design tips |
| The Design of Everyday Things | Don Norman | Design psychology |

### Articles & Guides

| Title | Source | Topic |
|-------|--------|-------|
| "Why is THIS the PERFECT Landing Page?" | YouTube | Landing page structure |
| "The 80% of UI Design - Typography" | YouTube | Typography fundamentals |
| "Designing SaaS Dashboards" | F1Studioz | Dashboard best practices |
| "Atomic Design for Healthcare" | iF Design Award | Healthcare design systems |

---

# 10. APPENDIX

## 10.1 Glossary

| Term | Definition |
|------|------------|
| **Atomic Design** | Methodology for creating design systems by breaking UI into atoms, molecules, organisms, templates, and pages |
| **Component** | Reusable, self-contained piece of UI |
| **Design Token** | Named entity that stores visual design attributes |
| **Multi-Tenancy** | Architecture where single instance serves multiple customers (tenants) |
| **Persona** | Fictional character representing a user type |
| **Semantic Color** | Color named by purpose (primary, secondary) rather than value (blue, red) |
| **Spacing Scale** | Systematic set of spacing values used consistently |
| **WCAG** | Web Content Accessibility Guidelines |
| **Widget** | Self-contained UI element displaying specific information |
| **Wireframe** | Low-fidelity visual representation of a page |

## 10.2 Quick Reference Cards

### Color Quick Reference

```
┌─────────────────────────────────────────────────────────┐
│                    COLOR USAGE GUIDE                     │
├─────────────────────────────────────────────────────────┤
│  Background:    #fafafa    Soft white                    │
│  Foreground:    #18181b    Near black                    │
│  Muted:         #71717a    Medium gray                   │
│  Border:        #e4e4e7    Light gray                    │
│  Accent:        #64748b    Slate gray                    │
│  Destructive:   #ef4444    Red (critical only)           │
├─────────────────────────────────────────────────────────┤
│  60-30-10 Rule:                                          │
│  • 60% Background/Foreground                             │
│  • 30% Secondary/Muted                                   │
│  • 10% Accent/Destructive                                │
└─────────────────────────────────────────────────────────┘
```

### Spacing Quick Reference

```
┌─────────────────────────────────────────────────────────┐
│                   SPACING SCALE                          │
├─────────────────────────────────────────────────────────┤
│  4px   ──  space-1   ──  Tight gaps                     │
│  8px   ──  space-2   ──  Small gaps                     │
│  12px  ──  space-3   ──  Default padding                │
│  16px  ──  space-4   ──  Standard gaps                  │
│  24px  ──  space-6   ──  Section gaps                   │
│  32px  ──  space-8   ──  Large spacing                  │
│  48px  ──  space-12  ──  Page margins                   │
└─────────────────────────────────────────────────────────┘
```

### Typography Quick Reference

```
┌─────────────────────────────────────────────────────────┐
│                 TYPOGRAPHY SCALE                         │
├─────────────────────────────────────────────────────────┤
│  36px  ──  text-4xl  ──  Page titles (600 weight)       │
│  30px  ──  text-3xl  ──  Section headers                │
│  24px  ──  text-2xl  ──  Card titles                    │
│  20px  ──  text-xl   ──  Subsection headers             │
│  18px  ──  text-lg   ──  Large body text                │
│  16px  ──  text-base ──  Body text                      │
│  14px  ──  text-sm   ──  Labels, metadata               │
│  12px  ──  text-xs   ──  Captions, timestamps           │
├─────────────────────────────────────────────────────────┤
│  Font: Inter (sans-serif)                                │
│  Letter-spacing: -0.02em for headings                   │
│  Line-height: 1.5x font size for body                   │
└─────────────────────────────────────────────────────────┘
```

## 10.3 Video Analysis Summary

### Sajid's "The Easy Way to Design Top Tier Websites" (1.1M views)

**Key Takeaways:**

1. **Don't Reinvent** - Copy proven layouts, adapt to your needs
2. **Atomic Design** - Build from smallest components upward
3. **First Principles** - Break problems to fundamentals
4. **60-30-10 Rule** - Balanced color distribution
5. **Content First** - Design serves the message
6. **Test Everything** - Validate with real users
7. **Iterate** - Start imperfect, improve continuously

**Core Message:**
> "Design is not just what it looks like and feels like. Design is how it works." — Steve Jobs

Sajid's methodology transforms design from artistic guesswork into a systematic, reproducible process that delivers consistent, professional results.

---

**Document Version:** 1.0  
**Last Updated:** 2026-02-13  
**Author:** UI/UX Research Specialist  
**Target Project:** Khanect OMNI Hospital SaaS  
**Methodology Source:** Sajid (YouTube, 1.1M+ views)

---

> **"The greatest possible treasure to be found is where the danger is most intense."** — Jordan B. Peterson
> 
> Embrace the complexity of hospital SaaS design. Break it down. Build it up. Deliver excellence.

