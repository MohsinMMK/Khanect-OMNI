/**
 * Page kit — thin compositions of coss ui parts for authenticated pages.
 *
 * coss ships no page-level blocks, so these follow coss's own Cal.com example app
 * (cosscom/ui apps/examples/calcom, MIT): its `AppHeader` page header, a `CardFrame`
 * around `Table variant="card"` for data tables, and the p-frame-1 `Frame` for settings
 * sections. They add layout classes only; every
 * surface, border and shadow comes from the coss components.
 *
 * Typography (Cal Sans guide): page titles are Bold 24px with no letter-spacing; body copy is
 * 14px at 150% line height. coss components keep their shipped sizes.
 */
import type * as React from "react";
import {
  Badge,
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardFrame,
  CardFrameAction,
  CardFrameDescription,
  CardFrameHeader,
  CardFrameTitle,
  CardHeader,
  CardPanel,
  CardTitle,
  Frame,
  FrameDescription,
  FrameHeader,
  FramePanel,
  FrameTitle,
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

/** Main content column under the shell inset; sections sit 24px apart (coss AppHeader `mb-6`). */
export function PageSurface({ children, className, ...props }: PageSurfaceProps) {
  return (
    <div data-slot="page-surface" className={cn("flex min-h-0 min-w-0 flex-col gap-6", className)} {...props}>
      {children}
    </div>
  );
}

interface PageHeaderProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Optional label above the title. */
  eyebrow?: React.ReactNode;
  actions?: React.ReactNode;
}

/** coss `AppHeader`: title + description on the left, actions on the right. */
export function PageHeader({ title, description, eyebrow, actions, className, ...props }: PageHeaderProps) {
  return (
    <header
      data-slot="page-header"
      className={cn("flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between", className)}
      {...props}
    >
      <div className="flex min-w-0 flex-col gap-1">
        {eyebrow ? <p className="text-sm/normal text-muted-foreground">{eyebrow}</p> : null}
        <h1 className="font-heading text-2xl font-bold leading-tight text-foreground">{title}</h1>
        {description ? <p className="text-sm/normal text-muted-foreground">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

interface PageSectionProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  title?: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

/** Optional titled block inside a page (filters, tables, charts). */
export function PageSection({ title, description, actions, children, className, ...props }: PageSectionProps) {
  return (
    <section data-slot="page-section" className={cn("flex min-h-0 min-w-0 flex-col gap-4", className)} {...props}>
      {(title || description || actions) && (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 flex-col gap-1">
            {title ? <h2 className="font-heading text-base font-bold text-foreground">{title}</h2> : null}
            {description ? <p className="text-sm/normal text-muted-foreground">{description}</p> : null}
          </div>
          {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
        </div>
      )}
      {children}
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Stat cards (coss has no KPI pattern: a plain Card)                          */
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
}

/** KPI: CardDescription label, large tabular value, outline trend Badge, CardFooter context. */
export function StatCard({
  title,
  value,
  trend,
  trendTone = "positive",
  footerPrimary,
  footerSecondary,
  className,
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
    <Card data-kind="stat-card" className={cn("@container/card h-full min-h-0", className)}>
      <CardHeader>
        <CardDescription>{title}</CardDescription>
        <CardTitle className="text-2xl font-bold tabular-nums">{value}</CardTitle>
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
              {trendTone !== "neutral" ? <TrendIcon className="size-4" aria-hidden="true" /> : null}
            </div>
          ) : null}
          {footerSecondary ? <div className="text-muted-foreground">{footerSecondary}</div> : null}
        </CardFooter>
      )}
    </Card>
  );
}

interface StatCardGridProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

/** Responsive KPI grid: 1 → 2 → 4 columns by the main column's container width. */
export function StatCardGrid({ children, className, ...props }: StatCardGridProps) {
  return (
    <div
      data-slot="stat-card-grid"
      className={cn("grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4", className)}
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
 * Page-kit cards identify themselves with `data-kind`, never `data-slot`: coss Card spaces
 * CardHeader / CardPanel / CardFooter through selectors keyed on `data-slot="card"`.
 */

interface ContentCardProps extends React.ComponentProps<typeof Card> {
  children: React.ReactNode;
}

/** Stock coss Card for charts and panels. */
export function ContentCard({ className, children, ...props }: ContentCardProps) {
  return (
    <Card data-kind="content-card" className={cn("@container/card", className)} {...props}>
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
  /** Classes for the Card panel body (`layout="panel"` only). */
  contentClassName?: string;
  /**
   * `panel` (default): the body sits in a Card panel inside the frame.
   * `table`: the child is a `<Table variant="card">`, placed directly in the frame (coss members page).
   */
  layout?: "panel" | "table";
}

/** coss CardFrame: frame header (title, description, action) above a Card body or a card table. */
export function DataCard({
  title,
  description,
  action,
  children,
  className,
  contentClassName,
  layout = "panel",
}: DataCardProps) {
  return (
    <CardFrame data-kind="data-card" className={className}>
      {(title || description || action) && (
        <CardFrameHeader>
          {title ? <CardFrameTitle>{title}</CardFrameTitle> : null}
          {description ? <CardFrameDescription>{description}</CardFrameDescription> : null}
          {action ? <CardFrameAction>{action}</CardFrameAction> : null}
        </CardFrameHeader>
      )}
      {layout === "table" ? (
        children
      ) : (
        // flex-1: when an equal-height grid stretches the frame, the Card grows with it
        // instead of leaving the frame's muted layer showing below it (as DashboardCardShell).
        <Card className="flex-1">
          <CardPanel className={contentClassName}>{children}</CardPanel>
        </Card>
      )}
    </CardFrame>
  );
}

/* -------------------------------------------------------------------------- */
/* Settings sections                                                          */
/* -------------------------------------------------------------------------- */

interface SettingsSectionProps {
  title: string;
  description?: React.ReactNode;
  /** Decorative icon before the title; pass it `aria-hidden` so the heading name stays the title. */
  icon?: React.ReactNode;
  /** Outline level of the title: 2 under the page `h1`, 3 inside a `PageSection`. */
  headingLevel?: 2 | 3;
  children: React.ReactNode;
  className?: string;
}

/** coss settings section (particle p-frame-1): a Frame header above one panel of stacked rows. */
export function SettingsSection({
  title,
  description,
  icon,
  headingLevel = 2,
  children,
  className,
}: SettingsSectionProps) {
  return (
    <Frame data-kind="settings-section" className={className}>
      <FrameHeader>
        {/* FrameTitle is a div: give it heading semantics for the page outline. */}
        <FrameTitle role="heading" aria-level={headingLevel} className="flex items-center gap-2">
          {icon}
          {title}
        </FrameTitle>
        {description ? <FrameDescription>{description}</FrameDescription> : null}
      </FrameHeader>
      <FramePanel className="flex flex-col gap-4">{children}</FramePanel>
    </Frame>
  );
}
