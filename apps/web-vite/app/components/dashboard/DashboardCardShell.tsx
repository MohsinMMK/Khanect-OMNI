/**
 * Dashboard-only card shell (preset Luma / Base — no global Card restyle).
 *
 * Layers: muted outer outline panel → compact mono header (title + optional info)
 * → inset solid content (filters live in an inset top toolbar, not the outer header)
 * → optional footer.
 * Primary navigation uses a stretched-link pattern; nested controls stay above the link.
 */
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  cn,
} from "@khanect/ui";
import { InformationCircle } from "@/components/icons/hugeicons";
import {
  dashboardInsetSurfaceClass,
  dashboardOuterSurfaceClass,
} from "./dashboard-surface";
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
  contentClassName?: string;
  headerClassName?: string;
  /** When false, omit header (KPI cards render their own label). */
  showHeader?: boolean;
}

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
  headerClassName,
  showHeader = true,
}: DashboardCardShellProps) {
  const { isEditing } = useDashboardMode();
  const navEnabled = Boolean(href) && !isEditing;
  const hasDescription = description != null && description !== false && description !== "";

  return (
    <Card
      appearance="outline"
      data-slot="dashboard-card"
      className={cn(
        // Dashboard-only outer: shell-canvas 1px hairline (globals.css), no shadow/lift.
        // Stock base-luma Card radius (official rounded-4xl); outline keeps border + shadow-none.
        "group/dashboard-card relative @container/card h-full min-h-0 gap-0 py-0",
        "rounded-4xl *:[img:first-child]:rounded-t-4xl *:[img:last-child]:rounded-b-4xl",
        dashboardOuterSurfaceClass,
        "bg-muted/30",
        "transition-colors hover:bg-muted/40",
        className,
      )}
    >
      {navEnabled ? (
        <DashboardPrimaryLink
          href={href!}
          aria-label={`Open ${title}`}
          className={cn(
            "absolute inset-0 z-[1] rounded-[inherit]",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          )}
        />
      ) : null}

      {showHeader ? (
        <CardHeader
          className={cn(
            // Fixed 36px outer header (title + optional info). Filters live in inset toolbar.
            // Height is identical with or without the info trigger.
            // Stock outer top corners (base-luma CardHeader rounded-t-4xl).
            // 14px horizontal inset both sides (px-3.5) — matches KPI footer content edges.
            "pointer-events-none relative z-[2] h-9 max-h-9 min-h-9 flex-none gap-1 overflow-hidden rounded-t-4xl px-3.5 py-0",
            // Base CardHeader is CSS grid with auto-rows-min + items-start: the track hugs
            // content and sits at the top of the 36px box. items-center alone only centers
            // within that short track. grid-rows-1 fills the fixed height; content-center +
            // items-center keep the title/info row on the header vertical midpoint.
            "grid-rows-1 content-center items-center",
            headerClassName,
          )}
        >
          <div className="flex h-full min-h-0 w-full min-w-0 items-center gap-1 self-center">
            <CardTitle
              className={cn(
                "min-w-0 truncate font-mono text-[10px] font-medium uppercase leading-none tracking-[0.06em] text-muted-foreground",
              )}
            >
              {title}
            </CardTitle>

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
                          <InformationCircle className="size-3.5" aria-hidden="true" />
                        </button>
                      }
                    />
                    <TooltipContent side="top" align="start" className="max-w-xs text-left">
                      {description}
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </>
            ) : null}
          </div>
        </CardHeader>
      ) : null}

      <CardContent
        className={cn(
          // Content is non-interactive by default; opt interactive regions back in.
          // Outer shell → inset gap: 2px (m-0.5). Stock Card radius + light hairline (no inset shadow).
          "pointer-events-none relative z-[2] mx-0.5 mb-0.5 flex min-h-0 flex-1 flex-col overflow-hidden bg-card",
          dashboardInsetSurfaceClass,
          !showHeader && "mt-0.5",
          contentClassName,
        )}
      >
        {children}
      </CardContent>

      {footer ? (
        <CardFooter
          className={cn(
            // No footer divider border — muted band only. Stock outer bottom clip (rounded-b-4xl).
            "pointer-events-none relative z-[2] shrink-0 gap-1.5 rounded-b-4xl bg-muted/20 px-2.5 py-1.5",
          )}
        >
          {footer}
        </CardFooter>
      ) : null}
    </Card>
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
