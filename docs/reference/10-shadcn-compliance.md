# shadcn/ui Compliance Guide

> Guidelines for maintaining shadcn/ui consistency throughout Khanect OMNI.

## Overview

This project uses **shadcn/ui** with the `base-nova` preset and **Base UI** primitives. All components must follow shadcn conventions for consistency and maintainability.

## Critical Rules (Must Follow)

### 1. Spacing: Use `gap-*`, Not `space-x-*` or `space-y-*`

**❌ Incorrect:**
```tsx
<div className="space-y-4">
  <Input />
  <Button>Submit</Button>
</div>

<div className="flex space-x-2">
  <Badge>A</Badge>
  <Badge>B</Badge>
</div>
```

**✅ Correct:**
```tsx
<div className="flex flex-col gap-4">
  <Input />
  <Button>Submit</Button>
</div>

<div className="flex gap-2">
  <Badge>A</Badge>
  <Badge>B</Badge>
</div>
```

### 2. Colors: Use Semantic Tokens

**❌ Incorrect:**
```tsx
<div className="bg-blue-500 text-white">
  <p className="text-gray-600">Secondary</p>
</div>

<span className="text-green-500">Active</span>
<span className="text-red-600">Error</span>
```

**✅ Correct:**
```tsx
<div className="bg-primary text-primary-foreground">
  <p className="text-muted-foreground">Secondary</p>
</div>

<Badge>Active</Badge>
<span className="text-destructive">Error</span>
```

**Status and notice mapping:**

| Intent | Preferred classes |
|--------|-------------------|
| Success / resolved | `bg-success/10 text-success border-success/20` |
| Warning / pending | `bg-warning/10 text-warning border-warning/20` |
| Error / failed | `bg-destructive/10 text-destructive border-destructive/20` |
| Info / notice | `bg-info/10 text-info border-info/20` |
| Theme accent / selected state | `bg-primary/10 text-primary border-primary/20` |
| Neutral inactive state | `bg-secondary text-secondary-foreground` |
| Chart / category accent | `bg-chart-* text-chart-*` |

**Hard rule:** runtime themes may be `emerald`, `sky`, or `teal`, but feature components must consume those through semantic tokens. Do not ship `bg-emerald-*`, `text-sky-*`, `border-amber-*`, `bg-red-*`, `text-violet-*`, or similar palette utilities in app source.

### 3. Equal Dimensions: Use `size-*`

**❌ Incorrect:**
```tsx
<Avatar className="w-10 h-10" />
<Spinner className="w-4 h-4" />
```

**✅ Correct:**
```tsx
<Avatar className="size-10" />
<Spinner className="size-4" />
```

### 4. Conditional Classes: Use `cn()`

**❌ Incorrect:**
```tsx
<div className={`flex items-center ${isActive ? "bg-primary" : "bg-muted"}`}>
```

**✅ Correct:**
```tsx
import { cn } from "@/lib/utils"

<div className={cn("flex items-center", isActive ? "bg-primary" : "bg-muted")}>
```

### 5. No Manual Dark Mode Overrides

**❌ Incorrect:**
```tsx
<div className="bg-white dark:bg-gray-950">
  <p className="text-gray-900 dark:text-gray-100">
</div>
```

**✅ Correct:**
```tsx
<div className="bg-background">
  <p className="text-foreground">
</div>
```

### 6. Overlay Components Handle Their Own z-index

**❌ Incorrect:**
```tsx
<Dialog className="z-50">
<Popover className="z-[999]">
```

**✅ Correct:**
```tsx
<Dialog>  {/* No z-index needed */}
<Popover> {/* No z-index needed */}
```

### 7. Use Built-in Variants First

**❌ Incorrect:**
```tsx
<Button className="border border-input bg-transparent hover:bg-accent">
  Outline
</Button>

<span className="rounded-full bg-green-100 text-green-800 px-2 py-1">
  Status
</span>
```

**✅ Correct:**
```tsx
<Button variant="outline">Outline</Button>

<Badge>Status</Badge>
<Badge variant="secondary">Status</Badge>
```

### 8. Component Composition Rules

#### Card: Use Full Composition
**❌ Incorrect:**
```tsx
<Card>
  <CardContent>
    <h2>Title</h2>
    <p>Description</p>
  </CardContent>
</Card>
```

**✅ Correct:**
```tsx
<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
    <CardDescription>Description</CardDescription>
  </CardHeader>
  <CardContent>Content</CardContent>
  <CardFooter>Footer</CardFooter>
</Card>
```

#### Forms: Use FieldGroup + Field
**❌ Incorrect:**
```tsx
<div className="space-y-4">
  <div>
    <Label>Email</Label>
    <Input />
  </div>
</div>
```

**✅ Correct:**
```tsx
<FieldGroup>
  <Field>
    <FieldLabel htmlFor="email">Email</FieldLabel>
    <Input id="email" />
  </Field>
</FieldGroup>
```

#### Select/Menu: Items Inside Groups
**❌ Incorrect:**
```tsx
<SelectContent>
  <SelectItem value="a">A</SelectItem>
  <SelectItem value="b">B</SelectItem>
</SelectContent>
```

**✅ Correct:**
```tsx
<SelectContent>
  <SelectGroup>
    <SelectItem value="a">A</SelectItem>
    <SelectItem value="b">B</SelectItem>
  </SelectGroup>
</SelectContent>
```

#### Dialog/Sheet/Drawer: Always Include Title
**❌ Incorrect:**
```tsx
<DialogContent>
  <p>Content without title</p>
</DialogContent>
```

**✅ Correct:**
```tsx
<DialogContent>
  <DialogHeader>
    <DialogTitle>Edit Profile</DialogTitle>
    <DialogDescription>Update your information</DialogDescription>
  </DialogHeader>
  <p>Content</p>
</DialogContent>
```

### 9. Icons: Use `data-icon`

**❌ Incorrect:**
```tsx
<Button>
  <SearchIcon className="w-4 h-4 mr-2" />
  Search
</Button>
```

**✅ Correct:**
```tsx
<Button>
  <SearchIcon data-icon="inline-start" />
  Search
</Button>
```

### 10. Use Existing Components

| Instead of Custom | Use Component |
|-------------------|---------------|
| `<div className="border-t">` | `<Separator />` |
| `<div className="animate-pulse">` | `<Skeleton className="h-4 w-3/4" />` |
| `<span className="rounded-full bg-green-100">` | `<Badge variant="secondary">` |
| `<hr>` | `<Separator />` |
| Custom empty state div | `<Empty>` component |
| Custom toast implementation | `toast()` from sonner |
| Custom alert div | `<Alert>` component |

## Component Selection Guide

| Need | Use |
|------|-----|
| Button/action | `Button` with appropriate variant |
| Form inputs | `Input`, `Select`, `Switch`, `Checkbox`, `Textarea` |
| Toggle 2-5 options | `ToggleGroup` |
| Data display | `Table`, `Card`, `Badge`, `Avatar` |
| Navigation | `Sidebar`, `Tabs`, `Breadcrumb` |
| Overlays | `Dialog`, `Sheet`, `Drawer`, `Popover` |
| Feedback | `toast()` (sonner), `Alert`, `Skeleton`, `Badge` |
| Layout | `Card`, `Separator`, `ScrollArea` |

## Semantic Color Tokens

| Token | Use For |
|-------|---------|
| `bg-background` | Page/app background |
| `bg-card` | Card surfaces |
| `bg-primary` | Primary actions |
| `bg-muted` | Secondary surfaces |
| `bg-accent` | Hover states, highlights |
| `bg-destructive` | Error/danger states |
| `bg-success` | Success emphasis |
| `bg-warning` | Warning emphasis |
| `bg-info` | Informational emphasis |
| `text-foreground` | Primary text |
| `text-muted-foreground` | Secondary text |
| `text-primary-foreground` | Text on primary backgrounds |
| `text-destructive` | Error text |
| `text-success` | Success text |
| `text-warning` | Warning text |
| `text-info` | Informational text |
| `border-border` | All borders |
| `ring-ring` | Focus rings |

## Auditing

Run the compliance audit:

```bash
# Check shadcn compliance
pnpm run audit:shadcn

# Check hardcoded values
pnpm run audit:hardcoded

# Check layout spacing
pnpm run lint:layout
```

## Migration Checklist

When updating existing code:

- [ ] Replace `space-x-*` / `space-y-*` with `flex gap-*`
- [ ] Replace raw colors with semantic tokens
- [ ] Replace Tailwind palette utilities (`emerald`, `sky`, `amber`, `red`, `violet`, `gray`, etc.) with semantic or chart tokens
- [ ] Replace `w-* h-*` with `size-*` when equal
- [ ] Use `cn()` for conditional classes
- [ ] Remove manual `dark:` overrides
- [ ] Remove z-index from overlay components
- [ ] Use full Card composition
- [ ] Use FieldGroup + Field for forms
- [ ] Add items to Groups (SelectGroup, etc.)
- [ ] Add Title to Dialog/Sheet/Drawer
- [ ] Use `data-icon` for button icons
- [ ] Replace custom markup with shadcn components

## Resources

- [shadcn/ui Documentation](https://ui.shadcn.com/docs)
- [Base UI Documentation](https://base-ui.com/react/overview/quick-start)
- Project config: `apps/web/components.json`
