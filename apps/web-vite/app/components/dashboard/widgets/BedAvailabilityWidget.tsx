import { Card, CardContent, CardHeader, CardTitle } from "@khanect/ui";
import { Bed } from "@phosphor-icons/react";

const cardClassName =
  "border-transparent ring-0 bg-background/80 shadow-[0_0_16px_rgba(15,23,42,0.05)] backdrop-blur-sm h-full";

export interface BedAvailabilityWidgetProps {
  availability?: string;
}

export function BedAvailabilityWidget({ availability = "68 / 120" }: BedAvailabilityWidgetProps) {
  return (
    <Card className={cardClassName}>
      <CardHeader className="pb-1.5 flex flex-row items-center justify-between">
        <CardTitle className="text-sm font-medium">Bed Availability</CardTitle>
        <Bed className="size-4 text-muted-foreground" />
      </CardHeader>
      <CardContent className="pt-0">
        <p className="text-2xl font-bold">{availability}</p>
      </CardContent>
    </Card>
  );
}
