/**
 * Official page kit — dashboard-01 / base-luma composition.
 *
 * Use these primitives on authenticated pages so surfaces stay consistent
 * with shadcn preset b23PPibQOI (Luma · taupe · radius small).
 *
 * @see https://ui.shadcn.com blocks/dashboard-01
 */
import type * as React from "react";
import {
  Badge,
  Card,
  CardAction,
  CardPanel,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  cn,
} from "@khanect/ui";
import { TrendingDownIcon, TrendingUpIcon } from "lucide-react";

/** Grow to fill the shell content area (parent must be a flex column). */
export const shellContentFillClass = "flex-1 min-h-0";

/** @deprecated Prefer shell fill from AppShell; kept for legacy routes. */
export const shellContentMinHeightClass = "min-h-[calc(100dvh-5.5rem)]";

/* -------------------------------------------------------------------------- */
/* Page surface + header                                                      */
/* -------------------------------------------------------------------------- */

interface PageSurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

/**
 * Main content column under the shell inset.
 * Official stack uses gap-4 / md:gap-6 between page sections.
 */
export function PageSurface({ children, className, ...props }: PageSurfaceProps) {
  return (
    <div
      data-slot="page-surface"
      className={cn("flex min-h-0 min-w-0 flex-col gap-4 md:gap-6", className)}
      {...props}
    >
      {children}
    </div>
  );
}

interface PageHeaderProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Optional subtle label above the title (avoid marketing-style tracking). */
  eyebrow?: React.ReactNode;
  actions?: React.ReactNode;
  /** dashboard-01 site title uses base/medium; page sections often use 2xl. */
  size?: "default" | "lg";
}

export function PageHeader({
  title,
  description,
  eyebrow,
  actions,
  size = "lg",
  className,
  ...props
}: PageHeaderProps) {
  return (
    <header
      data-slot="page-header"
      className={cn(
        "flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between",
        className,
      )}
      {...props}
    >
      <div className="min-w-0">
        {eyebrow ? (
          <p className="mb-1 text-sm text-muted-foreground">{eyebrow}</p>
        ) : null}
        <h1
          className={cn(
            "font-heading tracking-tight text-foreground",
            size === "lg" ? "text-2xl font-medium" : "text-base font-medium",
          )}
        >
          {title}
        </h1>
        {description ? (
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
      ) : null}
    </header>
  );
}

interface PageSectionProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  title?: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

/** Optional titled block inside a page (filters, tables, charts). */
export function PageSection({
  title,
  description,
  actions,
  children,
  className,
  ...props
}: PageSectionProps) {
  return (
    <section
      data-slot="page-section"
      className={cn("flex min-h-0 min-w-0 flex-col gap-4", className)}
      {...props}
    >
      {(title || description || actions) && (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            {title ? (
              <h2 className="font-heading text-base font-medium text-foreground">{title}</h2>
            ) : null}
            {description ? (
              <p className="text-sm text-muted-foreground">{description}</p>
            ) : null}
          </div>
          {actions ? (
            <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
          ) : null}
        </div>
      )}
      {children}
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Stat cards (dashboard-01 SectionCards)                                     */
/* -------------------------------------------------------------------------- */

export type StatTrendTone = "positive" | "negative" | "neutral";

export interface StatCardProps {
  title: string;
  value: string;
  /** Trend badge text, e.g. "+12.5%" or "8%". */
  trend?: string;
  trendTone?: StatTrendTone;
  footerPrimary?: string;
  footerSecondary?: string;
  className?: string;
  /**
   * Surface treatment, exposed as `data-appearance`.
   * `outline` drops the coss Card shadow for flat dashboard widgets; `default` keeps the stock Card.
   */
  appearance?: "default" | "outline";
}

/**
 * Official SectionCards KPI:
 * CardDescription + large tabular CardTitle + outline Badge + CardFooter.
 */
export function StatCard({
  title,
  value,
  trend,
  trendTone = "positive",
  footerPrimary,
  footerSecondary,
  className,
  appearance = "default",
}: StatCardProps) {
  const TrendIcon = trendTone === "negative" ? TrendingDownIcon : TrendingUpIcon;
  const badgeTrend =
    trend == null
      ? null
      : trend.startsWith("+") || trend.startsWith("-")
        ? trend
        : trendTone === "negative"
          ? `-${trend.replace(/^[+-]/, "")}`
          : `+${trend.replace(/^[+-]/, "")}`;

  const resolvedFooterPrimary =
    footerPrimary ??
    (trendTone === "negative"
      ? `Down ${String(trend ?? "").replace(/^[+-]/, "")} this period`
      : trendTone === "neutral"
        ? (trend ?? "")
        : "Trending up this month");

  return (
    <Card
      data-kind="stat-card"
      data-appearance={appearance}
      className={cn(
        "@container/card h-full min-h-0",
        appearance === "outline" && "shadow-none",
        className,
      )}
    >
      <CardHeader>
        <CardDescription>{title}</CardDescription>
        <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
          {value}
        </CardTitle>
        {badgeTrend ? (
          <CardAction>
            <Badge variant="outline">
              {trendTone !== "neutral" ? <TrendIcon /> : null}
              {badgeTrend}
            </Badge>
          </CardAction>
        ) : null}
      </CardHeader>
      {(resolvedFooterPrimary || footerSecondary) && (
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          {resolvedFooterPrimary ? (
            <div className="line-clamp-1 flex items-center gap-2 font-medium">
              {resolvedFooterPrimary}
              {trendTone !== "neutral" ? (
                <TrendIcon className="size-4" aria-hidden="true" />
              ) : null}
            </div>
          ) : null}
          {footerSecondary ? (
            <div className="text-muted-foreground">{footerSecondary}</div>
          ) : null}
        </CardFooter>
      )}
    </Card>
  );
}

interface StatCardGridProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

/**
 * Official SectionCards grid surface modifiers:
 * light primary wash + shadow-xs on light; solid card in dark.
 */
export function StatCardGrid({ children, className, ...props }: StatCardGridProps) {
  return (
    <div
      data-slot="stat-card-grid"
      className={cn(
        "grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4",
        "*:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs",
        "dark:*:data-[slot=card]:bg-card",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Content / data cards                                                       */
/* -------------------------------------------------------------------------- */
/*
 * Page-kit cards identify themselves with `data-kind`, never `data-slot`:
 * coss Card spaces CardHeader / CardPanel / CardFooter through ancestor
 * selectors keyed on `data-slot="card"`, and StatCardGrid targets
 * `*:data-[slot=card]`. Overriding the slot would silently drop both.
 */

interface ContentCardProps extends React.ComponentProps<typeof Card> {
  children: React.ReactNode;
}

/** Stock Card for charts/panels — prefers shadow-xs on inset canvas. */
export function ContentCard({ className, children, ...props }: ContentCardProps) {
  return (
    <Card
      data-kind="content-card"
      className={cn("@container/card shadow-xs", className)}
      {...props}
    >
      {children}
    </Card>
  );
}

interface DataCardProps {
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
}

/** Card + header + body for tables/lists (dashboard-01 table-in-card feel). */
export function DataCard({
  title,
  description,
  action,
  children,
  className,
  contentClassName,
}: DataCardProps) {
  return (
    <Card data-kind="data-card" className={cn("shadow-xs", className)}>
      {(title || description || action) && (
        <CardHeader>
          {title ? <CardTitle>{title}</CardTitle> : null}
          {description ? <CardDescription>{description}</CardDescription> : null}
          {action ? <CardAction>{action}</CardAction> : null}
        </CardHeader>
      )}
      <CardPanel className={contentClassName}>{children}</CardPanel>
    </Card>
  );
}
