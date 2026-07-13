import { KpiMetricCard } from "./KpiMetricCard";

export interface BedAvailabilityWidgetProps {
  occupied?: number;
  available?: number;
  total?: number;
}

export function BedAvailabilityWidget({
  occupied = 0,
  available = 0,
  total = 0,
  href,
}: BedAvailabilityWidgetProps & { href?: string }) {
  const occupancyRate = total > 0 ? Math.round((occupied / total) * 100) : 0;
  const availabilityRate = total > 0 ? Math.round((available / total) * 100) : 0;

  return (
    <KpiMetricCard
      href={href}
      title="Bed Availability"
      value={`${available.toLocaleString("en-IN")} / ${total.toLocaleString("en-IN")}`}
      trend={`${availabilityRate}%`}
      trendTone={availabilityRate >= 20 ? "positive" : "negative"}
      footerPrimary={
        availabilityRate >= 20
          ? `${availabilityRate}% beds free`
          : `Only ${availabilityRate}% beds free`
      }
      footerSecondary={`${occupancyRate}% occupancy · ${occupied.toLocaleString("en-IN")} occupied`}
    />
  );
}
