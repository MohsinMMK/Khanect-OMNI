/**
 * Shared chart styling constants.
 *
 * These values use CSS variables to ensure consistency with the design system
 * and avoid hardcoded pixel values.
 */

/** Tooltip shadow using color-mix for subtle elevation */
export const CHART_TOOLTIP_CONTENT_SHADOW =
  '0 4px 6px -1px color-mix(in oklch, var(--muted-foreground) 22%, transparent)'

/** Larger tooltip shadow for emphasis */
export const CHART_TOOLTIP_CONTENT_SHADOW_ALT =
  '0 10px 15px -3px color-mix(in oklch, var(--muted-foreground) 24%, transparent)'

/** Border radius using CSS variable for consistency with --radius-md */
export const CHART_BORDER_RADIUS = 'var(--radius-md, 0.5rem)'

/** Small border radius for inner elements */
export const CHART_BORDER_RADIUS_SM = 'var(--radius-sm, 0.25rem)'
