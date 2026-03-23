# Color Contrast

> WCAG-compliant color contrast for medical UI.

## Requirements

| Element | WCAG AA | WCAG AAA | Khanect Target |
|---------|---------|----------|----------------|
| Normal text (< 18pt) | 4.5:1 | 7:1 | **7:1** |
| Large text (≥ 18pt bold / 24pt) | 3:1 | 4.5:1 | **4.5:1** |
| UI Components | 3:1 | - | **3:1** |
| Graphical Objects | 3:1 | - | **3:1** |

## Semantic Token Contrast

Our semantic tokens are designed to meet contrast requirements:

| Token Pair | Ratio | Pass |
|------------|-------|------|
| `foreground` on `background` | 15.3:1 | ✅ AAA |
| `foreground` on `card` | 14.8:1 | ✅ AAA |
| `muted-foreground` on `background` | 7.2:1 | ✅ AAA |
| `primary` on `background` | 4.8:1 | ✅ AA |
| `destructive` on `background` | 6.1:1 | ✅ AA |

## Medical UI Considerations

### Don't Rely on Color Alone

```tsx
// ❌ Bad - Color only
<Badge className="bg-red-500">Critical</Badge>

// ✅ Good - Color + icon + text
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

## Testing Contrast

### Automated Tools

```bash
# Guardrail that blocks raw accent palettes in app source
pnpm --filter @khanect/web exec vitest run src/features/settings/hooks/useColorTheme.test.ts

# Optional heuristic helpers from repo root
node scripts/audit-shadcn-compliance.mjs
node scripts/audit-hardcoded-values.mjs

# Use browser devtools
# Chrome: DevTools → Lighthouse → Accessibility
# Firefox: DevTools → Accessibility → Contrast
```

> The repo-root audit helpers are useful for broad scans, but they still contain legacy frontend assumptions. Treat browser devtools and direct UI inspection as the final contrast source of truth.

### Manual Testing

1. **Grayscale test** - View page in grayscale
2. **Color blindness simulators** - Test with different types
3. **Sunlight test** - View in bright light

## Color Blindness Considerations

| Type | Affected | Strategy |
|------|----------|----------|
| Deuteranopia | Green | Don't use green/red alone |
| Protanopia | Red | Add icons/text |
| Tritanopia | Blue/Yellow | Use distinct shapes |
| Achromatopsia | All colors | Maximum contrast |

## Best Practices

1. **Always pair color with text/icon**
2. **Test with contrast checker** - Don't eyeball it
3. **Use semantic tokens** - They're pre-checked
4. **Consider context** - Alerts need higher contrast than decorations
5. **Test at 200% zoom** - Contrast can change when zoomed

## Tokens to Avoid for Text

| Token | Use Case | Contrast Issue |
|-------|----------|----------------|
| `muted` | Backgrounds only | Too light for text |
| `accent` | Highlights only | Varies by theme |
| `secondary` | Subtle elements | May fail AA |

Always use `foreground`, `muted-foreground`, or `primary` for text.
