/**
 * Dashboard card shell: a coss CardFrame (cosscom/ui `CardFrame` composition).
 *
 * Layers: muted frame → CardFrameHeader (CardFrameTitle + optional info tooltip)
 * → one inner Card whose CardPanel holds the content (filters live in an inset
 * toolbar inside it) → optional CardFrameFooter. Every surface, border and radius
 * comes from coss; this file adds layout and stacking classes only.
 *
 * Primary navigation uses a stretched-link pattern: the link covers the frame at
 * z-[1]; header, inner Card and footer sit at z-[2] with pointer-events-none so
 * clicks fall through to the link, and `dashboardControlClass` (z-[3]) opts
 * interactive controls back in. The inner Card needs its own z-index: CardFrame
 * clip-paths it, which makes it a stacking context.
 */
import {
  Card,
  CardFrame,
  CardFrameFooter,
  CardFrameHeader,
  CardFrameTitle,
  CardPanel,
  Tooltip,
  TooltipPopup,
  TooltipProvider,
  TooltipTrigger,
  cn,
} from "@khanect/ui";
import { InfoIcon } from "lucide-react";
import { useDashboardMode } from "./dashboard-mode-context";
import { DashboardPrimaryLink } from "./DashboardPrimaryLink";

export interface DashboardCardShellProps {
  title: string;
  description?: React.ReactNode;
  /** Existing app route for primary navigation. */
  href?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  /** Classes for the inner CardPanel (padding, gap). */
  contentClassName?: string;
}

/** Stretched primary link + focus ring shared by the shell and the KPI card. */
export const dashboardPrimaryLinkClass = cn(
  "absolute inset-0 z-[1] rounded-[inherit]",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
);

/** Frame parts above the stretched link that let pointer events fall through to it. */
export const dashboardFrameLayerClass = "pointer-events-none relative z-[2]";

/**
 * Compact frame header for dense grid rows (36px, room on the right for the grid item's
 * overflow menu). Padding only: CardFrameHeader keeps its coss surface and grid.
 */
export const dashboardFrameHeaderClass = cn(dashboardFrameLayerClass, "flex-none px-4 py-2");

function descriptionAriaLabel(title: string, description: React.ReactNode): string {
  if (typeof description === "string" && description.trim()) {
    return description.trim();
  }
  return `About ${title}`;
}

export function DashboardCardShell({
  title,
  description,
  href,
  footer,
  children,
  className,
  contentClassName,
}: DashboardCardShellProps) {
  const { isEditing } = useDashboardMode();
  const navEnabled = Boolean(href) && !isEditing;
  const hasDescription = description != null && description !== false && description !== "";

  return (
    <CardFrame
      data-kind="dashboard-card"
      className={cn("@container/card h-full min-h-0", className)}
    >
      {navEnabled ? (
        <DashboardPrimaryLink href={href!} aria-label={`Open ${title}`} className={dashboardPrimaryLinkClass} />
      ) : null}

      <CardFrameHeader className={cn(dashboardFrameHeaderClass, "pe-12")}>
        <div className="flex min-w-0 items-center gap-1">
          <CardFrameTitle className="min-w-0 truncate">{title}</CardFrameTitle>

          {hasDescription ? (
            <>
              {/* Accessible full description (exact copy); not a visible subtitle. */}
              <span className="sr-only">{description}</span>
              <TooltipProvider delay={200}>
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <button
                        type="button"
                        data-slot="dashboard-card-info"
                        aria-label={descriptionAriaLabel(title, description)}
                        className={cn(
                          dashboardControlClass,
                          "inline-flex size-5 shrink-0 items-center justify-center rounded-full text-muted-foreground",
                          "transition-colors hover:bg-muted hover:text-foreground",
                          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
                        )}
                      >
                        <InfoIcon className="size-3.5" aria-hidden="true" />
                      </button>
                    }
                  />
                  <TooltipPopup side="top" align="start" className="max-w-xs text-left">
                    {description}
                  </TooltipPopup>
                </Tooltip>
              </TooltipProvider>
            </>
          ) : null}
        </div>
      </CardFrameHeader>

      <Card className={cn(dashboardFrameLayerClass, "min-h-0 flex-1")}>
        <CardPanel className={cn("flex min-h-0 flex-1 flex-col overflow-hidden p-4", contentClassName)}>
          {children}
        </CardPanel>
      </Card>

      {footer ? (
        <CardFrameFooter className={cn(dashboardFrameLayerClass, "flex shrink-0 items-center gap-1.5 px-4 py-2")}>
          {footer}
        </CardFrameFooter>
      ) : null}
    </CardFrame>
  );
}

/**
 * Mark interactive controls / scroll regions so they sit above the primary link
 * and receive pointer + keyboard events.
 */
export const dashboardControlClass = "relative z-[3] pointer-events-auto";

/**
 * First toolbar row inside the inset content surface (Spark Pixel).
 * Right-aligns filters/selects; optional leading slot for summary/legend.
 * flex-none so chart/list body can claim remaining height.
 */
export function DashboardInsetToolbar({
  children,
  leading,
  className,
}: {
  children: React.ReactNode;
  /** Optional left-side summary / legend. */
  leading?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      data-slot="dashboard-inset-toolbar"
      className={cn(
        dashboardControlClass,
        "flex w-full min-w-0 flex-none flex-wrap items-center gap-1.5",
        leading ? "justify-between" : "justify-end",
        className,
      )}
    >
      {leading ? <div className="min-w-0 shrink">{leading}</div> : null}
      <div className="flex min-w-0 flex-wrap items-center justify-end gap-1.5">{children}</div>
    </div>
  );
}

/**
 * Chart / plot region: fill remaining inset height under toolbars.
 * Does not change RGL w/h — only internal flex fill.
 */
export const dashboardChartBodyClass = "relative min-h-0 w-full flex-1";

/** Scrollable list/feed region: fill remainder; only this region may scroll. */
export const dashboardListBodyClass = "min-h-0 flex-1 overflow-y-auto";
