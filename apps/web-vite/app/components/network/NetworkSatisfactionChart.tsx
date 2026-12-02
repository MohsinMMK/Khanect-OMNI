/**
 * Network Satisfaction Chart — patient ratings across hospitals.
 */

import { Card, CardPanel, CardHeader, CardTitle, CardDescription } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { StarIcon } from "lucide-react";
import type { NetworkSatisfactionResponse } from "@khanect/data-layer";

interface NetworkSatisfactionChartProps {
  data: NetworkSatisfactionResponse;
}

export function NetworkSatisfactionChart({ data }: NetworkSatisfactionChartProps) {
  const maxRating = 5;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-sm font-semibold">Patient Satisfaction</CardTitle>
            <CardDescription>30-day ratings</CardDescription>
          </div>
          <Badge variant="outline" className="text-xs">
            <StarIcon className="mr-1 size-3 text-muted-foreground" />
            {data.network_avg_rating.toFixed(1)} avg
          </Badge>
        </div>
      </CardHeader>
      <CardPanel>
        <div className="flex flex-col gap-3">
          {data.hospitals.map((h) => (
            <div key={h.hospital_id} className="flex items-center gap-3">
              <div className="w-32 shrink-0">
                <p className="text-xs font-medium truncate text-muted-foreground">{h.hospital_name}</p>
                <p className="text-xs text-muted-foreground">{h.total_reviews} reviews</p>
              </div>
              <div className="flex-1">
                <div className="h-5 rounded-md bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-md bg-secondary transition-all"
                    style={{
                      width: `${(h.avg_rating / maxRating) * 100}%`,
                      opacity: 0.4 + (h.avg_rating / maxRating) * 0.6,
                    }}
                  />
                </div>
              </div>
              <div className="w-10 text-right">
                <span className="text-xs font-medium">{h.avg_rating.toFixed(1)}</span>
              </div>
            </div>
          ))}
        </div>
      </CardPanel>
    </Card>
  );
}
