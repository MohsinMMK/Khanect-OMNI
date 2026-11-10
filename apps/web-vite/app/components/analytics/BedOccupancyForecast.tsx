/**
 * Bed Occupancy Forecast Chart — 7-day prediction with historical data.
 */

import {
  Badge,
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardPanel,
  CardTitle,
  Frame,
  FramePanel,
} from "@khanect/ui";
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
        <CardTitle className="flex items-center gap-2">
          <BrainIcon className="size-4 text-muted-foreground" />
          Bed Occupancy Forecast
        </CardTitle>
        <CardDescription>7-day prediction based on historical trends</CardDescription>
        <CardAction>
          <Badge variant="outline">Accuracy: {(data.accuracy_score * 100).toFixed(0)}%</Badge>
        </CardAction>
      </CardHeader>
      <CardPanel>
        {/* Simple bar chart representation */}
        <div className="flex flex-col gap-4">
          {/* Historical */}
          <div className="flex flex-col gap-2">
            <h4 className="text-xs font-medium text-muted-foreground">Last 7 Days (Actual)</h4>
            <div className="flex items-end gap-1">
              {data.historical.slice(-7).map((day) => (
                <div key={day.date} className="flex flex-1 flex-col items-center gap-1">
                  <div
                    className="w-full rounded-t bg-chart-1 transition-all"
                    style={{ height: `${day.occupancy_rate * 100}px` }}
                  />
                  <span className="text-xs text-muted-foreground">
                    {new Date(day.date).toLocaleDateString("en-US", { weekday: "narrow" })}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Forecast: the predicted bar sits inside its upper-bound band */}
          <div className="flex flex-col gap-2">
            <h4 className="text-xs font-medium text-muted-foreground">Next 7 Days (Predicted)</h4>
            <div className="flex items-end gap-1">
              {data.forecast.map((day) => (
                <div key={day.date} className="flex flex-1 flex-col items-center gap-1">
                  <div className="relative w-full">
                    <div
                      className="w-full rounded-t bg-muted transition-all"
                      style={{ height: `${day.upper_bound * 100}px` }}
                    />
                    <div
                      className="absolute bottom-0 w-full rounded-t bg-chart-2 transition-all"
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
          <Frame>
            <FramePanel className="grid grid-cols-3 gap-3 p-3 text-center">
              <div>
                <p className="text-xs text-muted-foreground">Current</p>
                <p className="text-lg font-semibold text-muted-foreground">
                  {latestHistorical ? formatPercent(latestHistorical.occupancy_rate) : "N/A"}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">7-Day Avg Forecast</p>
                <p className="text-lg font-semibold text-muted-foreground">{formatPercent(avgForecast)}</p>
              </div>
              <div>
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
            </FramePanel>
          </Frame>
        </div>
      </CardPanel>
    </Card>
  );
}
