# Accessibility & Motion

> **Live map:** `graphify query "accessibility keyboard focus aria contrast motion"` · `graphify explain "AppShell"`
> Route→file mapping drifts with refactors. Use graphify for navigation; this doc is the UX contract.

See also: [`../graphify-navigation.md`](../graphify-navigation.md)

## Color Contrast

### Medical UI Considerations

### Don't Rely on Color Alone

```tsx
// âŒ Bad - Color only
<Badge className="bg-red-500">Critical</Badge>

// âœ… Good - Color + icon + text
<Badge variant="destructive">
  <AlertIcon className="size-4" />
  Critical
</Badge>
```

### Status Indicators

```tsx
// Always include non-color indicators
<div className="flex items-center gap-2">
  {/* Success - green + checkmark */}
  <CheckCircleIcon className="size-4 text-success" />
  <span className="text-success">Completed</span>
</div>

<div className="flex items-center gap-2">
  {/* Warning - amber + triangle */}
  <AlertTriangleIcon className="size-4 text-warning" />
  <span className="text-warning">Pending</span>
</div>

<div className="flex items-center gap-2">
  {/* Error - red + X */}
  <XCircleIcon className="size-4 text-destructive" />
  <span className="text-destructive">Failed</span>
</div>
```

### Charts and Data Visualization

```tsx
// Use patterns + color
<Chart>
  <Bar 
    fill="var(--chart-1)"
    pattern="diagonal-lines"  // Pattern for colorblind users
    label="Series A"
  />
</Chart>
```

## Motion Preferences

### Medical UI Considerations

### Critical Information

Never animate critical information:

```tsx
// âœ… Critical alert appears immediately
<Alert variant="destructive" className="animate-none">
  <AlertTitle>Patient Critical</AlertTitle>
</Alert>

// âœ… Vitals update without animation
<VitalSign 
  value={heartRate} 
  className="transition-none"
/>
```

### Progress Indicators

```tsx
// Always show progress, animate only if allowed
<Progress 
  value={progress}
  className={cn(
    "transition-all",
    prefersReducedMotion && "transition-none"
  )}
/>
```
