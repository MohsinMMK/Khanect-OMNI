/**
 * Network Occupancy Chart — bar chart comparing bed occupancy across hospitals.
 */

import { Card, CardPanel, CardHeader, CardTitle, CardDescription } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { BedIcon } from "lucide-react";
import type { NetworkOccupancyResponse } from "@khanect/data-layer";

interface NetworkOccupancyChartProps {
  data: NetworkOccupancyResponse;
}

export function NetworkOccupancyChart({ data }: NetworkOccupancyChartProps) {
  const maxRate = Math.max(...data.hospitals.map((h) => h.occupancy_rate), 0.01);

  return (
    <Card className="col-span-2">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <BedIcon className="size-4" />
            </div>
            <div>
              <CardTitle className="text-sm font-semibold">Bed Occupancy by Hospital</CardTitle>
              <CardDescription>Network-wide utilization</CardDescription>
            </div>
          </div>
          <Badge variant="outline" className="text-xs">
            {(data.network_occupancy_rate * 100).toFixed(1)}% avg
          </Badge>
        </div>
      </CardHeader>
      <CardPanel>
        <div className="flex flex-col gap-3">
          {data.hospitals.map((h) => (
            <div key={h.hospital_id} className="flex items-center gap-3">
              <div className="w-32 shrink-0">
                <p className="text-xs font-medium truncate text-muted-foreground">{h.hospital_name}</p>
                <p className="text-xs text-muted-foreground">
                  {h.occupied_beds}/{h.total_beds} beds
                </p>
              </div>
              <div className="flex-1">
                <div className="h-6 rounded-md bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-md bg-primary transition-all"
                    style={{
                      width: `${(h.occupancy_rate / maxRate) * 100}%`,
                      opacity: 0.4 + h.occupancy_rate * 0.6,
                    }}
                  />
                </div>
              </div>
              <div className="w-12 text-right">
                <span className="text-xs font-medium">{(h.occupancy_rate * 100).toFixed(0)}%</span>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 rounded-lg bg-muted/50 p-3">
          <div className="text-center">
            <p className="text-xs text-muted-foreground">Network Total</p>
            <p className="text-lg font-semibold text-muted-foreground">{data.network_total_beds}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground">Occupied</p>
            <p className="text-lg font-semibold text-muted-foreground">{data.network_occupied_beds}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground">Available</p>
            <p className="text-lg font-semibold text-muted-foreground">
              {data.network_total_beds - data.network_occupied_beds}
            </p>
          </div>
        </div>
      </CardPanel>
    </Card>
  );
}
