# Documents Base Page Documentation

> **Route:** `/documents`
> **File:** `src/app/(dashboard)/documents/page.tsx`
> **Last Updated:** February 2026

---

## Overview

The Documents Base page provides a centralized document management interface for uploading, browsing, and organizing hospital documents. It lives within the `(dashboard)` route group and inherits the `AppShell` layout (Sidebar + TopHeader + RightSidebar) from `(dashboard)/layout.tsx`.

**Important:** This page does NOT wrap its content in `<AppShell>` — the parent layout already provides it. Only render page-level content directly.

The page features a filter tab bar for document categories, a search input, and a responsive card grid displaying documents with type-based color coding following the Intelly design system.

---

## Page Architecture

```
(dashboard)/layout.tsx → AppShell (Sidebar + TopHeader + RightSidebar)
  └── documents/page.tsx → DocumentsHeader + DocumentFilterTabs + DocumentGrid
```

### State Management

The page manages two pieces of client-side state:

| State          | Type                                                              | Default  | Purpose                        |
| -------------- | ----------------------------------------------------------------- | -------- | ------------------------------ |
| `activeFilter` | `'all' \| 'reports' \| 'forms' \| 'policies' \| 'templates'`     | `'all'`  | Filters documents by type      |
| `searchQuery`  | `string`                                                          | `''`     | Filters documents by name      |

---

## Component Hierarchy

```
DocumentsPage
├── DocumentsHeader         # Title, search input, Upload button
├── DocumentFilterTabs      # Filter bar (All, Reports, Forms, Policies, Templates)
├── DocumentGrid            # Responsive card grid
│   └── DocumentCard[]      # Individual document cards
└── EmptyState              # Shown when no documents match filters
```

---

## Shared Components

### DocumentsHeader

> **File:** `src/components/documents/DocumentsHeader.tsx`

Top-level header bar containing page title, search input, and Upload button.

**Props:**

| Prop                | Type                      | Description                |
| ------------------- | ------------------------- | -------------------------- |
| `searchQuery`       | `string`                  | Current search value       |
| `onSearchChange`    | `(value: string) => void` | Search input handler       |

**Layout:** `flex` row with "Documents" title on left, search input (Search icon, 280px wide) in center, Upload button (`bg-accent-pink text-white rounded-md`, Upload icon) on right.

### DocumentFilterTabs

> **File:** `src/components/documents/DocumentFilterTabs.tsx`

Horizontal filter tab bar. Active tab uses `border-b-2 border-accent-pink` underline style. Each tab shows a count badge.

**Tabs:** `All` | `Reports` | `Forms` | `Policies` | `Templates`

**Props:**

| Prop             | Type                      | Description               |
| ---------------- | ------------------------- | ------------------------- |
| `activeFilter`   | `string`                  | Current active filter     |
| `onFilterChange` | `(value: string) => void` | Filter change handler     |
| `counts`         | `Record<string, number>`  | Document counts per type  |

---

## Document Type Color Mappings

All document types map to Intelly accent colors for consistent visual coding:

| Document Type | Background         | Icon Color  | Token          | Decorative Element         |
| ------------- | ------------------ | ----------- | -------------- | -------------------------- |
| Reports       | `bg-accent-yellow` | `#e6c85a`   | accent-yellow  | Circle shapes              |
| Forms         | `bg-accent-pink`   | `#e8a0c4`   | accent-pink    | Heart SVG                  |
| Policies      | `bg-accent-sage`   | `#889a56`   | accent-sage    | Circle shapes              |
| Templates     | `bg-accent-sky`    | `#9ab5d4`   | accent-sky     | Star SVGs                  |

---

## DocumentCard

> **File:** `src/components/documents/DocumentCard.tsx`

Individual document card displayed in the grid.

**Props:**

| Prop       | Type       | Description              |
| ---------- | ---------- | ------------------------ |
| `document` | `Document` | Document data object     |

**Layout:** Intelly-style colored card (`rounded-2xl border-none overflow-hidden relative`) with:

```
DocumentCard (colored bg based on type)
├── Decorative shapes (absolute positioned, type-specific)
├── File type icon (FileText, ClipboardList, Shield, FileCode)
├── Document name (font-semibold, truncate)
├── Metadata row (size, date, author)
├── Tags row (badge pills)
└── Hover overlay with actions (View, Download, Share)
```

**Hover actions:** Three icon buttons appear on hover with `opacity-0 group-hover:opacity-100 transition-opacity`. Buttons use white background with colored icon matching the document type.

---

## Mock Data

> **File:** `src/components/documents/mock-data.ts`

All data is deterministic (no `Math.random`).

### Document Interface

```typescript
interface Document {
  id: string
  name: string
  type: 'reports' | 'forms' | 'policies' | 'templates'
  size: string          // e.g., "2.4 MB"
  updatedAt: string     // e.g., "Feb 5, 2026"
  author: string        // e.g., "Dr. Sarah Johnson"
  tags: string[]        // e.g., ["quarterly", "finance"]
  department: string    // e.g., "Administration"
}
```

### Sample Documents

| Generator                    | Returns        | Count |
| ---------------------------- | -------------- | ----- |
| `generateDocuments()`        | `Document[]`   | 16    |

**Distribution:** 4 Reports, 4 Forms, 4 Policies, 4 Templates.

Sample entries:

| Name                          | Type      | Department       | Tags                       |
| ----------------------------- | --------- | ---------------- | -------------------------- |
| Q4 Revenue Report             | Reports   | Administration   | quarterly, finance         |
| Patient Intake Form           | Forms     | Emergency        | intake, patient            |
| Data Privacy Policy           | Policies  | IT               | privacy, compliance        |
| Discharge Summary Template    | Templates | General Medicine | discharge, template        |
| Annual Performance Report     | Reports   | HR               | annual, performance        |
| Consent Form                  | Forms     | Surgery          | consent, legal             |
| Infection Control Policy      | Policies  | ICU              | infection, safety          |
| Prescription Template         | Templates | Pharmacy         | prescription, template     |

---

## DocumentGrid

> **File:** `src/components/documents/DocumentGrid.tsx`

Responsive grid container for document cards.

**Layout:** `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5`

**Props:**

| Prop        | Type         | Description                    |
| ----------- | ------------ | ------------------------------ |
| `documents` | `Document[]` | Filtered list of documents     |

---

## EmptyState

> **File:** `src/components/documents/EmptyState.tsx`

Shown when no documents match the current filter and search combination.

**Layout:** Centered flex column with FileX icon (48px, `text-muted-foreground`), "No documents found" heading, and descriptive subtitle.

---

## Design Rules

### Card Border Radius

All Card components on this page use `rounded-2xl` (16px) per the Intelly design system.

### Color Palette

Only use Intelly accent colors — no generic Tailwind colors:

| Token           | Hex       | Usage                              |
| --------------- | --------- | ---------------------------------- |
| `accent-yellow` | `#F5D867` | Reports documents                  |
| `accent-pink`   | `#F5B8DB` | Forms documents, active filters    |
| `accent-sage`   | `#9AAB63` | Policies documents                 |
| `accent-sky`    | `#B6CAEB` | Templates documents                |
| `sidebar`       | `#1C1C1C` | Dark accents                       |

### Card Grid Layout Pattern

The document grid follows a responsive pattern:

```
grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5
└── DocumentCard (rounded-2xl, colored bg, relative overflow-hidden)
    ├── Decorative shapes (absolute, type-specific color at reduced opacity)
    ├── Content (relative z-10, p-5)
    └── Hover overlay (absolute inset-0, bg-black/10, flex items-center justify-center gap-2)
```

### Filter Tab Pattern

Filter tabs follow the same style as StatisticsTabs:

```
flex gap-1 border-b border-gray-200
└── Tab button (px-4 py-2 text-sm)
    ├── Active: border-b-2 border-accent-pink text-foreground font-medium
    └── Inactive: text-muted-foreground hover:text-foreground
```

### Hover Action Pattern

Document cards reveal actions on hover:

```
group relative
└── .action-overlay (absolute inset-0 opacity-0 group-hover:opacity-100)
    └── flex items-center justify-center gap-2
        ├── View button (Eye icon)
        ├── Download button (Download icon)
        └── Share button (Share2 icon)
```

---

## File Tree

```
src/
├── app/(dashboard)/documents/
│   └── page.tsx                          # Page component (no AppShell wrapper)
└── components/documents/
    ├── mock-data.ts                     # Deterministic document data
    ├── DocumentsHeader.tsx              # Page header with search + upload
    ├── DocumentFilterTabs.tsx           # Category filter tabs
    ├── DocumentGrid.tsx                 # Responsive card grid container
    ├── DocumentCard.tsx                 # Individual document card
    └── EmptyState.tsx                   # No results placeholder
```
