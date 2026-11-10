/**
 * Network Occupancy Chart — bed occupancy across hospitals, one coss Meter per hospital.
 */

import {
  Badge,
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardPanel,
  CardTitle,
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
} from "@khanect/ui";
import type { NetworkOccupancyResponse } from "@khanect/data-layer";

interface NetworkOccupancyChartProps {
  data: NetworkOccupancyResponse;
}

export function NetworkOccupancyChart({ data }: NetworkOccupancyChartProps) {
  const totals = [
    { label: "Network Total", value: data.network_total_beds },
    { label: "Occupied", value: data.network_occupied_beds },
    { label: "Available", value: data.network_total_beds - data.network_occupied_beds },
  ];

  return (
    <Card className="col-span-2">
      <CardHeader>
        <CardTitle className="text-sm font-semibold">Bed Occupancy by Hospital</CardTitle>
        <CardDescription>Network-wide utilization</CardDescription>
        <CardAction>
          <Badge variant="outline">{(data.network_occupancy_rate * 100).toFixed(1)}% avg</Badge>
        </CardAction>
      </CardHeader>
      <CardPanel>
        <div className="flex flex-col gap-4">
          {data.hospitals.map((h) => {
            const percent = h.occupancy_rate * 100;
            return (
              <Meter key={h.hospital_id} value={percent} className="gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <MeterLabel className="truncate">{h.hospital_name}</MeterLabel>
                  <MeterValue>{() => `${percent.toFixed(0)}%`}</MeterValue>
                </div>
                <MeterTrack>
                  <MeterIndicator />
                </MeterTrack>
                <p className="text-xs text-muted-foreground">
                  {h.occupied_beds}/{h.total_beds} beds
                </p>
              </Meter>
            );
          })}
        </div>
      </CardPanel>
      <CardFooter className="border-t">
        <dl className="grid w-full grid-cols-3 gap-2 text-center">
          {totals.map((total) => (
            <div key={total.label} className="flex flex-col gap-0.5">
              <dt className="text-xs text-muted-foreground">{total.label}</dt>
              <dd className="text-lg font-semibold tabular-nums">{total.value}</dd>
            </div>
          ))}
        </dl>
      </CardFooter>
    </Card>
  );
}
