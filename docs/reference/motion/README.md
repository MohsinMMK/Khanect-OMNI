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
  width: collapsed ? 64 : 200,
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
    collapsed ? "max-w-0 opacity-0" : "max-w-[200px] opacity-100"
  );
}
```

## Live Motion Notes

- **Sidebar width:** Animates between `200px` and `64px` over `350ms`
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

- Component-specific motion:
  - [left-sidebar.md](/D:/Khanect%20OMNI/docs/reference/screen-specs/admin/components/left-sidebar.md)
  - [right-sidebar.md](/D:/Khanect%20OMNI/docs/reference/screen-specs/admin/components/right-sidebar.md)
  - [schedule-page.md](/D:/Khanect%20OMNI/docs/reference/screen-specs/admin/schedule.md)
