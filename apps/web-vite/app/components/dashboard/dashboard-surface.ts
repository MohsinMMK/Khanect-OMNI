/**
 * Dashboard-only surface utilities (not applied to global Card).
 *
 * Outer shell-canvas border lives on data-slot CSS in app/globals.css
 * (`dashboard-card` / `dashboard-kpi-card`) so official-ui audit stays clean
 * and border color can use color-mix against --background (shell canvas token).
 *
 * Outer + inset: stock base-luma Card radius (rounded-4xl).
 * Outer: 1px very-light muted-family shell hairline (see globals.css), no shadow.
 * Inset: light 1px semantic hairline (border-border/*), no shadow.
 */
export const dashboardOuterSurfaceClass = "shadow-none";

export const dashboardInsetSurfaceClass =
  "rounded-4xl border border-border/40 shadow-none dark:border-border/50";
