import { Card, CardContent, CardHeader, CardTitle } from "@khanect/ui";
import { Bed } from "@phosphor-icons/react";

const cardClassName =
  "border-transparent ring-0 bg-background/80 shadow-[0_0_16px_rgba(15,23,42,0.05)] backdrop-blur-sm h-full";

export interface BedAvailabilityWidgetProps {
  occupied?: number;
  available?: number;
  total?: number;
}

export function BedAvailabilityWidget({
  occupied = 0,
  available = 0,
  total = 0,
}: BedAvailabilityWidgetProps) {
  const occupancyRate = total > 0 ? Math.round((occupied / total) * 100) : 0;

  return (
    <Card className={cardClassName}>
      <CardHeader className="pb-1.5 flex flex-row items-center justify-between">
        <CardTitle className="text-sm font-medium">Bed Availability</CardTitle>
        <Bed className="size-4 text-muted-foreground" />
      </CardHeader>
      <CardContent className="pt-0 space-y-2">
        <p className="text-2xl font-bold">
          {available} <span className="text-sm font-normal text-muted-foreground">/ {total}</span>
        </p>
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{occupancyRate}% occupied</span>
            <span>{occupied} beds</span>
          </div>
          <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-primary transition-all duration-500"
              style={{ width: `${occupancyRate}%` }}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
