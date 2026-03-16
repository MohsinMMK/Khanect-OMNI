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
// ✅ Critical alert appears immediately
<Alert variant="destructive" className="animate-none">
  <AlertTitle>Patient Critical</AlertTitle>
</Alert>

// ✅ Vitals update without animation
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
      ref.current.style.width = expanded ? '200px' : '64px'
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
# Chrome: DevTools → Rendering → Emulate CSS media feature prefers-reduced-motion
# macOS: System Preferences → Accessibility → Display → Reduce motion
# Windows: Settings → Accessibility → Visual effects → Animation effects
```

## Best Practices

1. **Assume reduced motion by default** for critical UI
2. **Respect the preference always** - It's often medical necessity
3. **Keep functionality without animation** - Never require motion
4. **Test both states** - Ensure reduced motion still works
5. **Document essential animations** - Explain why they can't be disabled

## Common Mistakes

```tsx
// ❌ Animation required for understanding
<RevealOnScroll>
  {/* Content hidden until scroll animates */}
</RevealOnScroll>

// ✅ Content visible, animation enhancement only
<div className="opacity-100 motion-safe:animate-fade-in">
  {/* Content always visible */}
</div>
```
