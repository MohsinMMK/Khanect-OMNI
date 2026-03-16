# Admin Documents Screen Specification

> **Route:** `/documents`  
> **Layout:** `UniversalLayout persona="admin"`  
> **RightSidebar:** No  
> **Last Updated:** 2026-03-16

---

## Overview

Document management interface with search, category filtering, and a responsive card grid. Supports document upload, download, sharing, and organization by category.

---

## Architecture

```
DocumentsPage
├── Header
│   ├── Title ("Documents")
│   └── Upload button
├── Search Bar
│   ├── Search icon
│   └── Input field
├── Category Filter Tabs
│   └── All | Reports | Forms | Policies | Templates
└── Document Card Grid
    └── DocumentCard × N
        ├── File icon + type badge
        ├── Title + description
        ├── Metadata (size, date)
        └── Hover action buttons
```

---

## File Map

| Component | File Path |
|-----------|-----------|
| `DocumentsPage` | `src/features/documents/components/DocumentsPage.tsx` |

---

## Layout Specifications

### Header

```tsx
<div className="flex items-center justify-between">
  <div>
    <h1 className="text-2xl font-bold tracking-tight text-foreground">
      Documents
    </h1>
    <p className="text-muted-foreground">
      Manage hospital documents and templates
    </p>
  </div>
  <Button className="bg-foreground text-background hover:bg-foreground/90 rounded-full">
    <Upload className="mr-2 h-4 w-4" />
    Upload
  </Button>
</div>
```

### Search Bar

```tsx
<div className="relative">
  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
  <Input
    placeholder="Search documents..."
    className="pl-10 bg-background border-border"
  />
</div>
```

### Category Filter Tabs

| Tab | Icon | Description |
|-----|------|-------------|
| All | `FolderOpen` | All documents |
| Reports | `BarChart3` | Analytics reports |
| Forms | `FileText` | Patient/staff forms |
| Policies | `Shield` | Hospital policies |
| Templates | `Layout` | Document templates |

**Active Tab:**
```tsx
"bg-foreground text-background rounded-full"
```

**Inactive Tab:**
```tsx
"text-muted-foreground hover:bg-muted rounded-full"
```

---

## Document Card

```tsx
<Card className="group bg-card rounded-2xl border border-border p-5 hover:shadow-lg hover:border-border/80 transition-all">
  {/* Icon Container */}
  <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center mb-4">
    <FileIcon className="h-6 w-6 text-muted-foreground" />
  </div>
  
  {/* Type Badge */}
  <Badge variant="outline" className="text-xs text-muted-foreground mb-2">
    {type}
  </Badge>
  
  {/* Title */}
  <h3 className="text-foreground font-semibold truncate">{title}</h3>
  
  {/* Description */}
  <p className="text-muted-foreground text-sm line-clamp-2">{description}</p>
  
  {/* Metadata */}
  <div className="flex items-center justify-between text-xs text-muted-foreground mt-4">
    <span>{size}</span>
    <span>{date}</span>
  </div>
  
  {/* Hover Actions */}
  <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
    <Button variant="ghost" size="icon" className="h-8 w-8">
      <Download className="h-4 w-4" />
    </Button>
    <Button variant="ghost" size="icon" className="h-8 w-8">
      <Share2 className="h-4 w-4" />
    </Button>
    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive">
      <Trash2 className="h-4 w-4" />
    </Button>
  </div>
</Card>
```

| Element | Styling |
|---------|---------|
| Container | `bg-card rounded-2xl border border-border p-5` |
| Hover | `hover:shadow-lg hover:border-border/80` |
| File icon BG | `bg-muted rounded-xl` |
| Type badge | `text-xs text-muted-foreground` |
| Title | `text-foreground font-semibold` |
| Description | `text-muted-foreground text-sm` |
| Metadata | `text-xs text-muted-foreground` |

---

## Grid Layout

```tsx
<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
  {filteredDocuments.map(doc => (
    <DocumentCard key={doc.id} {...doc} />
  ))}
</div>
```

| Breakpoint | Columns |
|------------|---------|
| Mobile | 1 |
| Tablet (>=640px) | 2 |
| Desktop (>=1024px) | 3 |

---

## Mock Data

9 documents across 4 categories:

| Category | Documents |
|----------|-----------|
| Reports | Monthly Report, Q4 Financial, Annual Review |
| Forms | Patient Intake, Staff Evaluation |
| Policies | Privacy Policy, Safety Guidelines |
| Templates | Meeting Agenda, Email Template |

---

## Styling Rules

### Surface Tokens

| Token | Usage |
|-------|-------|
| `bg-card` | Card backgrounds |
| `bg-muted` | Icon containers, inactive tabs |
| `bg-foreground` | Active tabs, primary buttons |
| `text-foreground` | Primary text |
| `text-muted-foreground` | Secondary text |
| `border-border` | Card borders, input borders |

### Hover Patterns

```tsx
// Card hover lift
"hover:shadow-lg hover:border-border/80 transition-all"

// Action buttons reveal
"opacity-0 group-hover:opacity-100 transition-opacity"
```

---

## Document Type Icons

| Type | Icon |
|------|------|
| PDF | `FileText` (red tint) |
| DOC/DOCX | `FileText` (blue tint) |
| XLS/XLSX | `Table` (green tint) |
| Image | `Image` |
| Generic | `File` |

---

## Responsive Behavior

| Breakpoint | Changes |
|------------|---------|
| Desktop | 3-column grid, full hover actions |
| Tablet | 2-column grid |
| Mobile | 1-column, swipe actions instead of hover |

---

## Color Tokens

| Token | Usage |
|-------|-------|
| `bg-card` | Card backgrounds |
| `bg-muted` | Icon containers |
| `border-border` | All borders |
| `text-foreground` | Primary text |
| `text-muted-foreground` | Secondary text |
| `text-destructive` | Delete action |

---

## Related Files

| File | Purpose |
|------|---------|
| `DocumentsPage.tsx` | Main documents page |

---

## Modification Checklist

- [ ] Maintain responsive grid (1/2/3 columns)
- [ ] Use semantic tokens only
- [ ] Keep hover action pattern (opacity transition)
- [ ] Verify file type icons
- [ ] Test search filtering
- [ ] Run `pnpm nx run web:build` to verify
