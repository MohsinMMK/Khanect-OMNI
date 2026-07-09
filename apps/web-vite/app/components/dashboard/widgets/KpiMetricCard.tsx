import { StatCard, type StatTrendTone } from "@/components/shell/page-kit";

interface KpiMetricCardProps {
  title: string;
  value: string;
  trend: string;
  trendTone?: StatTrendTone;
  footerPrimary?: string;
  footerSecondary?: string;
  /** @deprecated Mini charts removed — official SectionCards use Badge + footer text. */
  chart?: string;
  chartValue?: number;
  series?: number[];
}

/**
 * Dashboard KPI adapter → official page-kit StatCard (SectionCards).
 */
export function KpiMetricCard({
  title,
  value,
  trend,
  trendTone = "positive",
  footerPrimary,
  footerSecondary = "vs last month",
}: KpiMetricCardProps) {
  return (
    <StatCard
      title={title}
      value={value}
      trend={trend}
      trendTone={trendTone}
      footerPrimary={footerPrimary}
      footerSecondary={footerSecondary}
    />
  );
}
