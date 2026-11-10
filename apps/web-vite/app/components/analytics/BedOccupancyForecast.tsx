/**
 * Bed Occupancy Forecast Chart — 7-day prediction with historical data.
 */

import { Card, CardPanel, CardHeader, CardTitle, CardDescription } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { BrainIcon, TrendingDownIcon, TrendingUpIcon } from "lucide-react";
import type { BedOccupancyForecast } from "@khanect/data-layer";

interface BedOccupancyForecastProps {
  data: BedOccupancyForecast;
}

function formatPercent(rate: number): string {
  return `${(rate * 100).toFixed(1)}%`;
}

export function BedOccupancyForecastPanel({ data }: BedOccupancyForecastProps) {
  const latestHistorical = data.historical[data.historical.length - 1];
  const avgForecast =
    data.forecast.reduce((sum, d) => sum + d.predicted_rate, 0) / data.forecast.length;

  return (
    <Card className="col-span-2">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-3xl bg-primary/10 text-primary">
              <BrainIcon className="size-4" />
            </div>
            <div>
              <CardTitle className="text-sm font-semibold">Bed Occupancy Forecast</CardTitle>
              <CardDescription>7-day prediction based on historical trends</CardDescription>
            </div>
          </div>
          <Badge variant="outline" className="text-xs">
            Accuracy: {(data.accuracy_score * 100).toFixed(0)}%
          </Badge>
        </div>
      </CardHeader>
      <CardPanel>
        {/* Simple bar chart representation */}
        <div className="flex flex-col gap-4">
          {/* Historical */}
          <div>
            <h4 className="mb-2 text-xs font-medium text-muted-foreground">Last 7 Days (Actual)</h4>
            <div className="flex items-end gap-1">
              {data.historical.slice(-7).map((day) => (
                <div key={day.date} className="flex flex-1 flex-col items-center gap-1">
                  <div
                    className="w-full rounded-t bg-primary/60 transition-all"
                    style={{ height: `${day.occupancy_rate * 100}px` }}
                  />
                  <span className="text-xs text-muted-foreground">
                    {new Date(day.date).toLocaleDateString("en-US", { weekday: "narrow" })}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Forecast */}
          <div>
            <h4 className="mb-2 text-xs font-medium text-muted-foreground">
              Next 7 Days (Predicted)
            </h4>
            <div className="flex items-end gap-1">
              {data.forecast.map((day) => (
                <div key={day.date} className="flex flex-1 flex-col items-center gap-1">
                  <div className="relative w-full">
                    <div
                      className="w-full rounded-t bg-secondary/40 transition-all"
                      style={{ height: `${day.upper_bound * 100}px` }}
                    />
                    <div
                      className="absolute bottom-0 w-full rounded-t bg-secondary transition-all"
                      style={{ height: `${day.predicted_rate * 100}px` }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {new Date(day.date).toLocaleDateString("en-US", { weekday: "narrow" })}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 rounded-3xl bg-muted/50 p-3">
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Current</p>
              <p className="text-lg font-semibold text-muted-foreground">
                {latestHistorical ? formatPercent(latestHistorical.occupancy_rate) : "N/A"}
              </p>
            </div>
            <div className="text-center">
              <p className="text-xs text-muted-foreground">7-Day Avg Forecast</p>
              <p className="text-lg font-semibold text-muted-foreground">{formatPercent(avgForecast)}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Trend</p>
              <div className="flex items-center justify-center gap-1">
                {avgForecast > (latestHistorical?.occupancy_rate || 0) ? (
                  <>
                    <TrendingUpIcon className="size-4 text-muted-foreground" />
                    <span className="text-sm font-medium text-muted-foreground">Rising</span>
                  </>
                ) : (
                  <>
                    <TrendingDownIcon className="size-4 text-primary" />
                    <span className="text-sm font-medium text-primary">Falling</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </CardPanel>
    </Card>
  );
}
