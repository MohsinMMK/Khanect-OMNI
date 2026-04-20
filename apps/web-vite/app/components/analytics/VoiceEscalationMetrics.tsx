/**
 * Voice Escalation Metrics — P0 escalation statistics.
 */

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import {
  Phone,
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle,
  AlertCircle,
} from "@/components/icons/phosphor";
import type { VoiceEscalationMetrics } from "@khanect/data-layer";

interface VoiceEscalationMetricsProps {
  data: VoiceEscalationMetrics;
}

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${Math.round(seconds)}s`;
  if (seconds < 3600) return `${Math.round(seconds / 60)}m`;
  return `${(seconds / 3600).toFixed(1)}h`;
}

export function VoiceEscalationMetricsPanel({ data }: VoiceEscalationMetricsProps) {
  const trendUp = data.trend_vs_last_period > 0;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Phone className="size-4" />
            </div>
            <div>
              <CardTitle className="text-sm font-semibold">Voice Escalations</CardTitle>
              <CardDescription>P0 case metrics</CardDescription>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {/* Primary metric */}
        <div className="rounded-lg bg-muted/50 p-3 text-center">
          <p className="text-xs text-muted-foreground">Avg Time to Escalation</p>
          <p className="text-2xl font-semibold">
            {formatDuration(data.avg_time_to_escalation_sec)}
          </p>
        </div>

        {/* Secondary stats */}
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-lg border p-2.5 text-center">
            <p className="text-xs text-muted-foreground">Total</p>
            <p className="text-lg font-semibold">{data.total_escalations}</p>
          </div>
          <div className="rounded-lg border p-2.5 text-center">
            <p className="text-xs text-muted-foreground">Rate</p>
            <p className="text-lg font-semibold">{(data.escalation_rate * 100).toFixed(1)}%</p>
          </div>
        </div>

        {/* Case status */}
        <div className="flex items-center justify-between rounded-lg border p-2.5">
          <div className="flex items-center gap-1.5">
            <CheckCircle className="size-3.5 text-success" />
            <span className="text-xs">Resolved: {data.p0_cases_resolved}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <AlertCircle className="size-3.5 text-warning" />
            <span className="text-xs">Open: {data.p0_cases_open}</span>
          </div>
        </div>

        {/* Trend */}
        <div className="flex items-center justify-center gap-1 rounded-lg border p-2">
          {trendUp ? (
            <>
              <TrendingUp className="size-4 text-destructive" />
              <span className="text-xs font-medium text-destructive">
                +{data.trend_vs_last_period.toFixed(1)}% vs last week
              </span>
            </>
          ) : (
            <>
              <TrendingDown className="size-4 text-success" />
              <span className="text-xs font-medium text-success">
                {data.trend_vs_last_period.toFixed(1)}% vs last week
              </span>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
