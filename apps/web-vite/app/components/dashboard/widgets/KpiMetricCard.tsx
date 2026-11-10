import { Card, cn } from "@khanect/ui";
import { TrendingDownIcon, TrendingUpIcon } from "lucide-react";
import type { StatTrendTone } from "@/components/shell/page-kit";
import {
  dashboardInsetSurfaceClass,
  dashboardOuterSurfaceClass,
} from "../dashboard-surface";
import { useDashboardMode } from "../dashboard-mode-context";
import { DashboardPrimaryLink } from "../DashboardPrimaryLink";
import { KpiMiniBars } from "../KpiMiniBars";

interface KpiMetricCardProps {
  title: string;
  value: string;
  trend: string;
  trendTone?: StatTrendTone;
  footerPrimary?: string;
  footerSecondary?: string;
  href?: string;
  /** @deprecated Mini charts removed — decorative bars are presentational only. */
  chart?: string;
  chartValue?: number;
  series?: number[];
}

/**
 * Reference-fidelity KPI (Spark Pixel hybrid):
 * muted outer shell → inset solid metric panel → compact fixed 24px footer row.
 * Footer: muted circular direction icon (left) · trend + period (right).
 */
export function KpiMetricCard({
  title,
  value,
  trend,
  trendTone = "positive",
  footerPrimary,
  footerSecondary = "vs last month",
  href,
}: KpiMetricCardProps) {
  const { isEditing } = useDashboardMode();
  const navEnabled = Boolean(href) && !isEditing;
  const TrendIcon = trendTone === "negative" ? TrendingDownIcon : TrendingUpIcon;

  const trendLabel =
    trend.startsWith("+") || trend.startsWith("-")
      ? trend
      : trendTone === "negative"
        ? `-${trend.replace(/^[+-]/, "")}`
        : `+${trend.replace(/^[+-]/, "")}`;

  // Accessible long-form copy stays available without dominating the footer.
  const accessibleSummary =
    footerPrimary ??
    (trendTone === "negative"
      ? `Down ${String(trend).replace(/^[+-]/, "")} this period`
      : trendTone === "neutral"
        ? trend
        : "Trending up this month");

  // Reference footer is scan-first: trend value + short period (e.g. "last year").
  // Long descriptive secondary/primary prose stays in accessible metadata only.
  const looksLikePeriod = (s: string) =>
    s.length <= 18 &&
    /^(vs |last |this |from |today|yesterday)/i.test(s.trim());

  const shortPeriod = looksLikePeriod(footerSecondary ?? "")
    ? (footerSecondary as string)
    : "vs last month";

  const accessibleDetail = [accessibleSummary, footerSecondary].filter(Boolean).join(". ");

  const trendToneClass =
    trendTone === "negative"
      ? "text-destructive"
      : trendTone === "neutral"
        ? "text-muted-foreground"
        : "text-foreground";

  return (
    <Card
      appearance="outline"
      data-slot="dashboard-kpi-card"
      title={accessibleDetail}
      className={cn(
        // Kill inherited Card py-(--card-spacing)/gap-(--card-spacing) (default 24px):
        // zero the token + explicit pb-0 so the fixed 24px footer is not padded underneath.
        // Keep 2px top/left/right inset gap only.
        // Outer: shell-canvas 1px hairline (globals.css), no shadow/lift; hover tint only.
        // Stock base-luma Card radius (official rounded-4xl); outline keeps border + shadow-none.
        "group/kpi relative @container/card flex h-full min-h-0 flex-col gap-0 [--card-spacing:0px] px-0.5 pt-0.5 pb-0",
        "rounded-4xl *:[img:first-child]:rounded-t-4xl *:[img:last-child]:rounded-b-4xl",
        dashboardOuterSurfaceClass,
        "bg-muted/40 transition-colors hover:bg-muted/50",
      )}
    >
      {navEnabled ? (
        <DashboardPrimaryLink
          href={href!}
          aria-label={`Open ${title}. ${accessibleDetail}`}
          className={cn(
            "absolute inset-0 z-[1] rounded-[inherit]",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          )}
        />
      ) : null}

      {/* Inset solid metric surface — light 1px semantic hairline, no shadow */}
      <div
        className={cn(
          "pointer-events-none relative z-[2] flex min-h-0 flex-1 items-center justify-between gap-2",
          // Stock base-luma radius via dashboardInsetSurfaceClass (rounded-4xl).
          "bg-card px-2.5 py-2",
          dashboardInsetSurfaceClass,
        )}
      >
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-muted-foreground">
            {title}
          </p>
          <p className="mt-0.5 font-mono text-xl font-semibold leading-none tabular-nums tracking-tight text-foreground @[200px]/card:text-2xl">
            {value}
          </p>
        </div>
        <KpiMiniBars className="shrink-0 self-end" />
      </div>

      {/* Fixed 24px footer: circular direction (left) · trend + period (right). No divider. */}
      <div
        data-slot="dashboard-kpi-footer"
        className={cn(
          // 14px horizontal inset both sides (px-3.5) so icon/meta align to header content edges.
          "pointer-events-none relative z-[2] flex h-6 max-h-6 min-h-6 flex-none items-stretch justify-between gap-2 overflow-hidden px-3.5",
        )}
      >
        {/* Full-height left rail — icon center equals footer vertical center */}
        <div
          data-slot="dashboard-kpi-footer-start"
          className="flex h-full shrink-0 items-center justify-center"
        >
          <span
            data-slot="dashboard-kpi-trend-icon"
            className={cn(
              "flex size-4 shrink-0 items-center justify-center rounded-full bg-muted",
              trendTone === "negative" ? "text-destructive" : "text-muted-foreground",
            )}
            aria-hidden="true"
          >
            {trendTone !== "neutral" ? <TrendIcon className="size-2.5" /> : null}
          </span>
        </div>

        <span className="sr-only">
          {trendTone === "negative" ? "Down" : trendTone === "positive" ? "Up" : "Change"}{" "}
          {accessibleDetail}
        </span>

        {/* Full-height right rail — meta group center equals footer vertical center, flush-right */}
        <div
          data-slot="dashboard-kpi-footer-end"
          className="flex h-full min-w-0 flex-1 items-center justify-end"
        >
          <div
            data-slot="dashboard-kpi-trend-meta"
            className={cn(
              "flex min-w-0 max-w-full items-center justify-end gap-1 overflow-hidden text-right font-mono tabular-nums",
              "text-[11px] leading-4",
              trendToneClass,
            )}
          >
            <span className="shrink-0 whitespace-nowrap font-medium">{trendLabel}</span>
            <span className="min-w-0 truncate whitespace-nowrap font-normal text-muted-foreground">
              {shortPeriod}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}
