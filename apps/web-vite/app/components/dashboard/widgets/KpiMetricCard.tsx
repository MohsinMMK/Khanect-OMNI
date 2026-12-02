import {
  Card,
  CardFrame,
  CardFrameFooter,
  CardFrameHeader,
  CardFrameTitle,
  CardPanel,
  cn,
} from "@khanect/ui";
import { TrendingDownIcon, TrendingUpIcon } from "lucide-react";
import type { StatTrendTone } from "@/components/shell/page-kit";
import {
  dashboardFrameHeaderClass,
  dashboardFrameLayerClass,
  dashboardPrimaryLinkClass,
} from "../DashboardCardShell";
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
 * KPI on the coss CardFrame, in the same language as DashboardCardShell:
 * label in the CardFrameHeader → value + decorative mini bars in the inner Card
 * → CardFrameFooter with the direction icon (left) and trend + period (right).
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
    <CardFrame
      data-kind="dashboard-kpi-card"
      title={accessibleDetail}
      className="@container/card h-full min-h-0"
    >
      {navEnabled ? (
        <DashboardPrimaryLink
          href={href!}
          aria-label={`Open ${title}. ${accessibleDetail}`}
          className={dashboardPrimaryLinkClass}
        />
      ) : null}

      <CardFrameHeader className={dashboardFrameHeaderClass}>
        <CardFrameTitle className="min-w-0 truncate">{title}</CardFrameTitle>
      </CardFrameHeader>

      <Card className={cn(dashboardFrameLayerClass, "min-h-0 flex-1")}>
        <CardPanel className="flex min-h-0 items-center justify-between gap-2 px-4 py-3">
          <div
            data-slot="dashboard-kpi-value"
            className="min-w-0 truncate font-heading text-xl font-semibold leading-none tabular-nums text-foreground @[200px]/card:text-2xl"
          >
            {value}
          </div>
          <KpiMiniBars className="shrink-0 self-end" />
        </CardPanel>
      </Card>

      <CardFrameFooter
        className={cn(dashboardFrameLayerClass, "flex flex-none items-center justify-between gap-2 px-4 py-2")}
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

        <span className="sr-only">
          {trendTone === "negative" ? "Down" : trendTone === "positive" ? "Up" : "Change"}{" "}
          {accessibleDetail}
        </span>

        <div
          data-slot="dashboard-kpi-trend-meta"
          className={cn(
            "flex min-w-0 items-center justify-end gap-1 text-right text-xs tabular-nums",
            trendToneClass,
          )}
        >
          <span className="shrink-0 whitespace-nowrap font-medium">{trendLabel}</span>
          <span className="min-w-0 truncate whitespace-nowrap text-muted-foreground">{shortPeriod}</span>
        </div>
      </CardFrameFooter>
    </CardFrame>
  );
}
