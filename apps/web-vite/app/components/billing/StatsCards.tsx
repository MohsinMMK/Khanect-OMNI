import { StatCard, StatCardGrid } from "@/components/shell/page-kit";
import { cn } from "@khanect/ui";

interface StatsCardsProps {
  revenue: number;
  revenueChange: number;
  profit: number;
  profitChange: number;
  className?: string;
}

function formatCurrency(amount: number): string {
  return `₹${amount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatChange(change: number): string {
  const sign = change >= 0 ? "+" : "-";
  return `${sign}${formatCurrency(Math.abs(change))}`;
}

/**
 * Billing KPI row — official SectionCards (page-kit StatCard).
 */
export function StatsCards({
  revenue,
  revenueChange,
  profit,
  profitChange,
  className,
}: StatsCardsProps) {
  return (
    <StatCardGrid className={cn("lg:grid-cols-2 @5xl/main:grid-cols-2", className)}>
      <StatCard
        title="Revenue this month"
        value={formatCurrency(revenue)}
        trend={formatChange(revenueChange)}
        trendTone={revenueChange >= 0 ? "positive" : "negative"}
        footerPrimary={
          revenueChange >= 0 ? "Trending up this month" : "Down vs last period"
        }
        footerSecondary="Total collected revenue"
      />
      <StatCard
        title="Profit this month"
        value={formatCurrency(profit)}
        trend={formatChange(profitChange)}
        trendTone={profitChange >= 0 ? "positive" : "negative"}
        footerPrimary={
          profitChange >= 0 ? "Trending up this month" : "Down vs last period"
        }
        footerSecondary="Net profit after costs"
      />
    </StatCardGrid>
  );
}
