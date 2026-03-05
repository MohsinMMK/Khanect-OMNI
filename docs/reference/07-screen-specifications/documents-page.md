# Documents Base Page Specification
Last Updated: 2026-02-26


> **File:** `src/features/documents/components/DocumentsPage.tsx`
> **Route:** `/documents`
> **Last Updated:** February 2026

---

## Overview

A document management interface with search, category filtering, and a responsive card grid. The page uses the dashboard AppShell layout with the RightSidebar hidden.

---

## Architecture

```
DocumentsPage
├── Header (title + upload button)
├── Search Bar (icon + input)
├── Category Filter Tabs
│   └── All | Reports | Forms | Policies | Templates
└── Document Card Grid (responsive, 3-column desktop)
    └── DocumentCard × 9
        ├── File icon + type badge
        ├── Title + description
        ├── Metadata (size, date)
        └── Hover action buttons
```

---

## Route Integration

- Layout: `src/app/(dashboard)/layout.tsx`
- Shell: `src/components/shared/layout/AppShell.tsx`
- RightSidebar: **hidden** on `/documents` route

---

## Component Details

### DocumentsHeader

- Title: "Documents"
- Upload button: `bg-foreground text-background hover:bg-foreground/90 rounded-full`

### Category Filter Tabs

| Tab       | Icon       |
| --------- | ---------- |
| All       | FolderOpen |
| Reports   | BarChart3  |
| Forms     | FileText   |
| Policies  | Shield     |
| Templates | Layout     |

**Active Tab Styling:**

- `bg-foreground text-background rounded-full` (dark pill)
- Inactive: `text-muted-foreground hover:bg-muted rounded-full`

### DocumentCard

| Element      | Styling                                        |
| ------------ | ---------------------------------------------- |
| Container    | `bg-card rounded-2xl border border-border p-5` |
| Hover state  | `hover:shadow-lg hover:border-border/80`       |
| File icon BG | `bg-muted rounded-xl`                          |
| Type badge   | `text-xs text-muted-foreground`                |
| Title        | `text-foreground font-semibold`                |
| Description  | `text-muted-foreground text-sm`                |
| Metadata     | `text-xs text-muted-foreground`                |

### Hover Actions

- Download, Share, Delete buttons appear on card hover
- `opacity-0 group-hover:opacity-100 transition-opacity`

---

## Grid Layout

```tsx
<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
  {filteredDocuments.map(...)}
</div>
```

---

## Mock Data

9 documents across 4 categories:

- Reports: Monthly Report, Q4 Financial, Annual Review
- Forms: Patient Intake, Staff Evaluation
- Policies: Privacy Policy, Safety Guidelines
- Templates: Meeting Agenda, Email Template

---

## Styling Rules

- All surfaces use semantic tokens: `bg-card`, `bg-muted`, `border-border`
- No hardcoded accent colors for document types
- Card radius: `rounded-2xl` (16px)
- Text: `text-foreground`, `text-muted-foreground`

---

## Key Modifications History

1. **Accent Color Removal**: Removed `bg-accent-yellow`, `bg-accent-pink`, `bg-accent-sage`, `bg-accent-sky` per document type
2. **Semantic Token Migration**: All colors now use semantic tokens
3. **File Relocation (Feb 2026)**: Moved from `src/components/documents/DocumentsPage.tsx` to `src/features/documents/components/DocumentsPage.tsx`

---

## Modification Checklist

- [ ] Maintain responsive grid (1/2/3 columns)
- [ ] Use semantic tokens only — no hardcoded colors
- [ ] Keep hover action pattern (opacity transition)
- [ ] Verify RightSidebar hidden on this route
- [ ] Run `bun run build` to check for errors

