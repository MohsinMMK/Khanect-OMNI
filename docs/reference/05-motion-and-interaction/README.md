# 05 Motion and Interaction

Use this folder when the task changes transitions, emphasis behavior, interaction feedback, loading treatment, or accessibility for motion.

## Primary Decisions

- Use motion to confirm, orient, or reveal. Do not use it as decoration.
- Motion must reduce uncertainty, not add cognitive load.
- Respect `prefers-reduced-motion` everywhere.
- Critical medical information should appear immediately, without waiting on animation.

## Preferred Duration Scale

| Duration | Use case |
| --- | --- |
| `150-200ms` | Micro-interactions |
| `200-300ms` | State changes |
| `300-500ms` | Modal or page transitions |
| `500ms+` | Rare emphasis only |

## Preferred Easing

| Concern | Use |
| --- | --- |
| Entering elements | ease-out |
| Exiting elements | ease-in |
| In-place state changes | ease-in-out |
| Sidebar shell | GSAP with a soft out curve |

## Hard Rules

- Prefer transform and opacity over layout-affecting animations.
- Do not animate first paint if it delays access to information.
- Do not animate critical emergency information into view.
- Keep alert emphasis subtle and intentional.
- Treat sidebar or complex GSAP motion as component-specific behavior, not a global default.

## Live Motion Notes

- Shared sidebars animate width between `200px` and `64px`.
- Sidebar labels fade and collapse over `200ms`.
- Sidebar shell uses GSAP for width transition over roughly `350ms`.
- Critical alert content should appear at `0ms`.

## Common Checks

- If an animation shifts layout or causes content jump, replace it with transform or opacity.
- If a user must wait for motion to read critical data, it is wrong.
- If reduced-motion is not handled, the interaction is incomplete.

## Open This Next

- Component-specific motion:
  - [left-sidebar.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/left-sidebar.md)
  - [schedule-page.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/schedule-page.md)
