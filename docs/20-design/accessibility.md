# Accessibility & Motion

> Keyboard, contrast, screen-reader, motion-preference, and animation guidance.


---

## Source: README.md

# Accessibility (a11y)

> Accessibility patterns for Khanect OMNI - ensuring the hospital management platform is usable by everyone.

## Overview

Hospital management systems must be accessible to all users, including those with varying abilities. Medical staff may have visual impairments, motor disabilities, or cognitive differences that require accessible interfaces.

## Quick Links

| Topic | File | Purpose |
|-------|------|---------|
| Keyboard Navigation | [`keyboard-navigation.md`](./keyboard-navigation.md) | Tab order, focus management |
| Screen Readers | [`screen-readers.md`](./screen-readers.md) | ARIA patterns, live regions |
| Color Contrast | [`color-contrast.md`](./color-contrast.md) | WCAG compliance for medical UI |
| Motion Preferences | [`motion-preferences.md`](./motion-preferences.md) | prefers-reduced-motion |

## WCAG Compliance Level

Khanect OMNI targets **WCAG 2.1 Level AA** with select Level AAA features for critical medical information.

| Level | Requirement | Status |
|-------|-------------|--------|
| AA | Minimum required | âœ… Target |
| AAA | Enhanced accessibility | ðŸŽ¯ Critical info only |

## Key Principles (POUR)

### Perceivable
- Text alternatives for images
- Captions/transcripts for media
- Sufficient color contrast
- Resizable text up to 200%

### Operable
- Full keyboard navigation
- Skip links for main content
- No time limits on critical actions
- Seizure-safe animations

### Understandable
- Clear, simple language
- Consistent navigation
- Error prevention
- Input assistance

### Robust
- Valid HTML/ARIA
- Screen reader compatible
- Works with assistive tech

## Medical UI Considerations

| Concern | Requirement |
|---------|-------------|
| Emergency info | Must be immediately perceivable |
| Patient vitals | Color alone cannot convey meaning |
| Alerts | Must work without sound |
| Forms | Clear error messages with corrections |
| Tables | Proper headers and associations |

## Testing Checklist

- [ ] Can navigate with keyboard only?
- [ ] Are focus indicators visible?
- [ ] Do screen readers announce correctly?
- [ ] Is color contrast sufficient (4.5:1)?
- [ ] Do animations respect reduced motion?
- [ ] Are form errors clearly identified?

## Verification

```bash
# Standard web verification
pnpm --filter @khanect/web-vite run lint
pnpm --filter @khanect/web-vite run typecheck
pnpm --filter @khanect/web-vite run test:run
pnpm --filter @khanect/web-vite run build

# Direct VP CLI example
cd apps/web-vite; pnpm exec vp test --run
```

> **Note:** Dedicated `audit:a11y` and `audit:contrast` scripts are not implemented. Use the checks above plus browser dev tools, keyboard testing, and screen readers.

## Related Documentation

- [Color & Theme](../color-and-theme/) - Semantic tokens support a11y
- [Components](../components/) - Accessible component patterns
- [Motion](../motion/) - Animation and reduced motion


---

## Source: color-contrast.md

# Color Contrast

> WCAG-compliant color contrast for medical UI.

## Requirements

| Element | WCAG AA | WCAG AAA | Khanect Target |
|---------|---------|----------|----------------|
| Normal text (< 18pt) | 4.5:1 | 7:1 | **7:1** |
| Large text (â‰¥ 18pt bold / 24pt) | 3:1 | 4.5:1 | **4.5:1** |
| UI Components | 3:1 | - | **3:1** |
| Graphical Objects | 3:1 | - | **3:1** |

## Semantic Token Contrast

Our semantic tokens are designed to meet contrast requirements:

| Token Pair | Ratio | Pass |
|------------|-------|------|
| `foreground` on `background` | 15.3:1 | âœ… AAA |
| `foreground` on `card` | 14.8:1 | âœ… AAA |
| `muted-foreground` on `background` | 7.2:1 | âœ… AAA |
| `primary` on `background` | 4.8:1 | âœ… AA |
| `destructive` on `background` | 6.1:1 | âœ… AA |

## Medical UI Considerations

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

## Testing Contrast

### Automated Tools

```bash
# Guardrail that blocks raw accent palettes in app source
cd apps/web-vite; pnpm exec vp test --run

# Use browser devtools
# Chrome: DevTools â†’ Lighthouse â†’ Accessibility
# Firefox: DevTools â†’ Accessibility â†’ Contrast
```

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


---

## Source: keyboard-navigation.md

# Keyboard Navigation

> Full keyboard operability for all interactive elements.

## Tab Order

Tab order must follow the visual reading order (left-to-right, top-to-bottom).

```tsx
// âœ… Correct - Natural tab order
<form>
  <Field>
    <Label>First Name</Label>
    <Input tabIndex={0} />  // Default, no need to specify
  </Field>
  <Field>
    <Label>Last Name</Label>
    <Input />
  </Field>
  <Button>Submit</Button>
</form>
```

### Skip Links

Provide skip links for keyboard users to bypass navigation:

```tsx
// Skip link at top of page
<a href="#main-content" className="sr-only focus:not-sr-only">
  Skip to main content
</a>

// Main content landmark
<main id="main-content">
  {/* Page content */}
</main>
```

## Focus Management

### Visible Focus Indicators

All interactive elements must have visible focus states:

```tsx
// Using Tailwind ring utilities
<Button className="focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
  Click me
</Button>

// Custom focus style
<button className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
  Custom Button
</button>
```

### Focus Traps (Modals)

Trap focus within modals/dialogs:

```tsx
import { useFocusTrap } from '@/lib/hooks/use-focus-trap'

function Dialog({ isOpen, onClose, children }) {
  const dialogRef = useFocusTrap(isOpen)
  
  return (
    <DialogContent ref={dialogRef}>
      {children}
      <Button onClick={onClose}>Close</Button>
    </DialogContent>
  )
}
```

### Return Focus

Return focus to trigger element when modal closes:

```tsx
function ModalWithReturnFocus() {
  const [isOpen, setIsOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  
  const handleClose = () => {
    setIsOpen(false)
    triggerRef.current?.focus()  // Return focus
  }
  
  return (
    <>
      <Button ref={triggerRef} onClick={() => setIsOpen(true)}>
        Open Modal
      </Button>
      {isOpen && <Modal onClose={handleClose} />}
    </>
  )
}
```

## Keyboard Shortcuts

### Common Patterns

| Key | Action |
|-----|--------|
| `Tab` | Move to next focusable element |
| `Shift + Tab` | Move to previous focusable element |
| `Enter` / `Space` | Activate button or link |
| `Escape` | Close modal/dropdown |
| `Arrow Keys` | Navigate within widgets |
| `Home` / `End` | First/last item in list |

### Custom Shortcuts

Document any custom keyboard shortcuts:

```tsx
useEffect(() => {
  const handleKeyDown = (e: KeyboardEvent) => {
    // Cmd/Ctrl + K for command palette
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault()
      openCommandPalette()
    }
  }
  
  window.addEventListener('keydown', handleKeyDown)
  return () => window.removeEventListener('keydown', handleKeyDown)
}, [])
```

## Best Practices

1. **Never use `tabIndex > 0`** - It breaks natural tab order
2. **Focusable elements must be interactive** - Don't make static text focusable
3. **Test with keyboard only** - Unplug your mouse and verify
4. **Focus indicators must be visible** - Don't remove outline without replacement


---

## Source: motion-preferences.md

# Motion Preferences

> Respecting user preferences for motion and animation.

## prefers-reduced-motion

Always respect the user's motion preferences:

```css
/* globals.css */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

## React Implementation

```tsx
// Check user preference
const prefersReducedMotion = 
  typeof window !== 'undefined' 
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches 
    : false

// Conditional animation
<motion.div
  animate={prefersReducedMotion ? {} : { opacity: 1, y: 0 }}
  initial={prefersReducedMotion ? {} : { opacity: 0, y: 20 }}
>
  Content
</motion.div>
```

## Tailwind Approach

```tsx
// motion-reduce variant
<div className="
  transition-all duration-300
  motion-reduce:transition-none
  hover:scale-105
  motion-reduce:hover:scale-100
">
  Hover me
</div>
```

## Animation Categories

### Essential Animations (Keep)

Animations that convey meaning:

```tsx
// Loading indicator
<Spinner className="animate-spin" />  // Essential for feedback

// Success checkmark
<CheckIcon className="animate-scale-in" />  // Confirms action
```

### Non-Essential Animations (Respect Preference)

```tsx
// Decorative hover effect
<Card className="
  transition-transform duration-200
  motion-reduce:transition-none
  hover:-translate-y-1
  motion-reduce:hover:translate-y-0
">

// Entrance animation
<div className="
  animate-fade-in
  motion-reduce:animate-none
">
```

## Medical UI Considerations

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

## GSAP with Reduced Motion

```tsx
import { gsap } from 'gsap'

function animateSidebar(ref: RefObject<HTMLElement>, expanded: boolean) {
  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches
  
  if (prefersReducedMotion) {
    // Instant change
    if (ref.current) {
      ref.current.style.width = expanded ? '240px' : '64px'
    }
  } else {
    // Animated change
    gsap.to(ref.current, {
      width: expanded ? 200 : 64,
      duration: 0.35,
      ease: 'power2.out',
    })
  }
}
```

## Testing

```bash
# Test reduced motion
# Chrome: DevTools â†’ Rendering â†’ Emulate CSS media feature prefers-reduced-motion
# macOS: System Preferences â†’ Accessibility â†’ Display â†’ Reduce motion
# Windows: Settings â†’ Accessibility â†’ Visual effects â†’ Animation effects
```

## Best Practices

1. **Assume reduced motion by default** for critical UI
2. **Respect the preference always** - It's often medical necessity
3. **Keep functionality without animation** - Never require motion
4. **Test both states** - Ensure reduced motion still works
5. **Document essential animations** - Explain why they can't be disabled

## Common Mistakes

```tsx
// âŒ Animation required for understanding
<RevealOnScroll>
  {/* Content hidden until scroll animates */}
</RevealOnScroll>

// âœ… Content visible, animation enhancement only
<div className="opacity-100 motion-safe:animate-fade-in">
  {/* Content always visible */}
</div>
```


---

## Source: screen-readers.md

# Screen Readers

> ARIA patterns and screen reader optimization for medical UI.

## Semantic HTML First

Use semantic HTML before adding ARIA:

```tsx
// âœ… Correct - Semantic HTML
<button onClick={handleClick}>Save</button>
<h2>Patient Details</h2>
<nav>...</nav>

// âŒ Incorrect - Div soup with ARIA
<div role="button" onClick={handleClick}>Save</div>
<div role="heading" aria-level={2}>Patient Details</div>
<div role="navigation">...</div>
```

## Common ARIA Patterns

### Landmarks

```tsx
<header role="banner">           {/* Or just <header> */}
<nav role="navigation">          {/* Or just <nav> */}
<main role="main">               {/* Or just <main> */}
<aside role="complementary">     {/* Or just <aside> */}
<footer role="contentinfo">      {/* Or just <footer> */}
<section aria-labelledby="heading">  {/* With accessible name */}
```

### Buttons and Links

```tsx
// Icon-only buttons need aria-label
<Button aria-label="Close dialog">
  <XIcon />
</Button>

// Disabled buttons
<Button disabled aria-disabled="true">
  Processing...
</Button>

// Loading state
<Button aria-busy="true" aria-label="Saving, please wait">
  <Spinner />
  Saving...
</Button>
```

### Forms

```tsx
<form>
  {/* Associate label with input */}
  <Label htmlFor="email">Email Address</Label>
  <Input id="email" aria-required="true" />
  
  {/* Error message */}
  <Input 
    id="email"
    aria-invalid={hasError}
    aria-describedby={hasError ? "email-error" : undefined}
  />
  {hasError && (
    <p id="email-error" role="alert" className="text-destructive">
      Please enter a valid email
    </p>
  )}
</form>
```

### Live Regions

Announce dynamic content changes:

```tsx
// Status announcements (polite - waits for user to finish)
<div role="status" aria-live="polite" aria-atomic="true">
  {saveStatus && `Changes ${saveStatus}`}
</div>

// Alert announcements (assertive - interrupts)
<div role="alert" aria-live="assertive">
  {error && error.message}
</div>
```

### Data Tables

```tsx
<table aria-label="Patient census">
  <thead>
    <tr>
      <th scope="col">Name</th>
      <th scope="col">Room</th>
      <th scope="col">Status</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">John Doe</th>
      <td>101A</td>
      <td>Active</td>
    </tr>
  </tbody>
</table>
```

## Accessible Names

Elements must have accessible names:

```tsx
// aria-label for icon-only
<Button aria-label="Delete patient">
  <TrashIcon />
</Button>

// aria-labelledby references visible text
<h2 id="section-heading">Recent Activity</h2>
<section aria-labelledby="section-heading">
  ...
</section>

// aria-label when no visible label
<nav aria-label="Patient navigation">
  ...
</nav>
```

## Hidden Content

### Visually Hidden

Hide visually but keep for screen readers:

```tsx
import { VisuallyHidden } from '@/components/ui/visually-hidden'

<Button>
  <span aria-hidden="true">Ã—</span>
  <VisuallyHidden>Close</VisuallyHidden>
</Button>
```

### aria-hidden

Hide from screen readers when decorative:

```tsx
{/* Decorative icon */}
<DecorativeIcon aria-hidden="true" />

{/* Complex chart with text alternative */}
<div aria-hidden="true">
  <ComplexChart data={data} />
</div>
<p>Summary: Patient admissions increased 15% this month</p>
```

## Testing with Screen Readers

| Screen Reader | Platform | Command |
|---------------|----------|---------|
| NVDA | Windows | `Insert + F7` (elements list) |
| JAWS | Windows | `Insert + F3` (elements list) |
| VoiceOver | macOS | `Cmd + F5` (toggle) |
| TalkBack | Android | Volume keys (toggle) |
| VoiceOver | iOS | Triple-click home/side button |

## Best Practices

1. **Semantic HTML first** - Don't overuse ARIA
2. **Test with real screen readers** - Automated tools catch only ~30%
3. **Keep labels concise** - "Delete" not "Click this button to delete"
4. **Don't duplicate** - `aria-label` on a button with text is redundant
5. **Dynamic content** - Use live regions for important updates


---

## Source: README.md

# 05 Motion and Interaction

Use this folder when the task changes transitions, emphasis behavior, interaction feedback, loading treatment, or accessibility for motion.

## Primary Decisions

- Use motion to confirm, orient, or reveal. Do not use it as decoration.
- Motion must reduce uncertainty, not add cognitive load.
- Respect `prefers-reduced-motion` everywhere.
- Critical medical information should appear immediately, without waiting on animation.

## Duration Scale

| Duration | Use Case | Implementation |
| --- | --- | --- |
| `100-150ms` | Micro-feedback | Button presses, icon changes |
| `150-200ms` | Micro-interactions | Hover states, opacity changes |
| `200-300ms` | State changes | Card hover, tab switching |
| `300-500ms` | Modal/page transitions | Dialog open, sheet slide |
| `350ms` | Sidebar animation | GSAP width transition |
| `500ms+` | Rare emphasis only | Special highlights |

## Easing

| Concern | Use | CSS Value |
| --- | --- | --- |
| Entering elements | Ease-out | `ease-out`, `cubic-bezier(0, 0, 0.2, 1)` |
| Exiting elements | Ease-in | `ease-in`, `cubic-bezier(0.4, 0, 1, 1)` |
| In-place state changes | Ease-in-out | `ease-in-out`, `cubic-bezier(0.4, 0, 0.2, 1)` |
| Sidebar shell | GSAP power2.out | `power2.out` |

## Common Transitions

### Hover States

```tsx
// Card hover lift
className="transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl"

// Button hover
className="transition-colors duration-200"

// Opacity fade
className="transition-opacity duration-200"
```

### Transform Patterns

```tsx
// Preferred (GPU accelerated)
transform: translateY(-2px);  // hover lift
transform: scale(1.02);       // subtle zoom
opacity: 0.8;                 // fade

// Avoid (causes layout)
width: 200px;                 // animate layout
height: 100px;                // animate layout
margin: 10px;                 // animate layout
```

## GSAP Animations

### Sidebar Collapse

```tsx
gsap.to(sidebarRef.current, {
  width: collapsed ? 64 : 240,
  duration: 0.35,
  ease: "power2.out",
  overwrite: "auto",
});
```

| Property | Value | Notes |
| --- | --- | --- |
| Duration | `0.35s` | Fast, responsive feel |
| Easing | `power2.out` | Smooth deceleration |
| Overwrite | `auto` | Handles rapid clicks |

### Label Animations

```tsx
// CSS transitions for labels
function labelClasses(collapsed: boolean) {
  return cn(
    "transition-all duration-200",
    collapsed ? "max-w-0 opacity-0" : "max-w-[240px] opacity-100"
  );
}
```

## Live Motion Notes

- **Sidebar width:** Animates between `240px` and `64px` over `350ms`
- **Sidebar labels:** Fade and collapse over `200ms` via CSS transitions
- **Sidebar hover:** Diamond logo to CaretRight arrow, `200ms` opacity transition
- **Card hover:** `-translate-y-0.5` lift with shadow elevation
- **Critical alerts:** Content appears at `0ms` (no animation delay)
- **Bento cards:** Hover lift with blur orb opacity change

## Reduced Motion

Always respect user preferences:

```tsx
// CSS approach
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}

// Tailwind approach
className="motion-reduce:transition-none"
```

## Hard Rules

- Prefer `transform` and `opacity` over layout-affecting animations.
- Do not animate first paint if it delays access to information.
- Do not animate critical emergency information into view.
- Keep alert emphasis subtle and intentional.
- Treat sidebar or complex GSAP motion as component-specific behavior, not a global default.

## CSS Utility Classes

From `globals.css`:

```css
.hover-lift {
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.hover-lift:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px color-mix(in oklab, var(--muted-foreground) 15%, transparent);
}
```

## Common Checks

- [ ] If an animation shifts layout or causes content jump, replace it with transform or opacity.
- [ ] If a user must wait for motion to read critical data, it is wrong.
- [ ] If reduced-motion is not handled, the interaction is incomplete.
- [ ] If animations feel sluggish, check duration is under `300ms` for micro-interactions.

## Open This Next

- Component-specific motion: see `screen-admin.md` (Left Sidebar, Right Sidebar, Schedule sections)
