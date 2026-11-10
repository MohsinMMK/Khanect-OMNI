/**
 * Revenue Leakage Panel — detected revenue anomalies.
 */

import { Card, CardPanel, CardHeader, CardTitle, CardDescription } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Button } from "@khanect/ui";
import {
  ArrowRightIcon,
  CircleAlertIcon,
  IndianRupeeIcon,
  InfoIcon,
  TriangleAlertIcon,
} from "lucide-react";
import type { RevenueLeakageReport } from "@khanect/data-layer";

interface RevenueLeakagePanelProps {
  data: RevenueLeakageReport;
}

function SeverityIcon({ severity }: { severity: string }) {
  switch (severity) {
    case "critical":
      return <TriangleAlertIcon className="size-4 text-destructive" />;
    case "warning":
      return <CircleAlertIcon className="size-4 text-muted-foreground" />;
    default:
      return <InfoIcon className="size-4 text-muted-foreground" />;
  }
}

function SeverityBadge({ severity }: { severity: string }) {
  switch (severity) {
    case "critical":
      return <Badge className="bg-destructive/10 text-destructive">Critical</Badge>;
    case "warning":
      return <Badge className="bg-muted text-muted-foreground">Warning</Badge>;
    default:
      return <Badge variant="outline">Info</Badge>;
  }
}

export function RevenueLeakagePanel({ data }: RevenueLeakagePanelProps) {
  const formatCurrency = (paisa: number) => {
    return `₹${(paisa / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-sm font-semibold">Revenue Leakage</CardTitle>
            <CardDescription>Detected patterns in last 7 days</CardDescription>
          </div>
          <Badge variant="secondary">{data.total_patterns} patterns</Badge>
        </div>
      </CardHeader>
      <CardPanel className="flex flex-col gap-3">
        {data.total_at_risk > 0 && (
          <div className="rounded-3xl bg-destructive/5 border border-destructive/10 p-3">
            <p className="text-xs text-muted-foreground">Total at Risk</p>
            <p className="text-xl font-semibold text-destructive">
              {formatCurrency(data.total_at_risk)}
            </p>
          </div>
        )}

        {data.patterns.length === 0 ? (
          <div className="rounded-3xl border border-dashed p-4 text-center">
            <InfoIcon className="mx-auto size-5 text-muted-foreground" />
            <p className="mt-2 text-sm text-muted-foreground">No revenue leakage detected</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {data.patterns.slice(0, 5).map((pattern) => (
              <div key={pattern.id} className="flex items-start gap-2 rounded-3xl border p-2.5">
                <div className="mt-0.5">
                  <SeverityIcon severity={pattern.severity} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-muted-foreground">{pattern.title}</p>
                    <SeverityBadge severity={pattern.severity} />
                  </div>
                  <p className="text-xs text-muted-foreground">{pattern.description}</p>
                  {pattern.patient_name && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Patient: {pattern.patient_name}
                    </p>
                  )}
                  <div className="mt-1 flex items-center gap-1 text-xs font-medium">
                    <IndianRupeeIcon className="size-3" />
                    {formatCurrency(pattern.amount_at_risk)} at risk
                  </div>
                </div>
              </div>
            ))}
            {data.patterns.length > 5 && (
              <Button variant="ghost" size="sm" className="text-xs">
                View all {data.patterns.length} patterns
                <ArrowRightIcon className="ml-1" data-icon="inline-end" />
              </Button>
            )}
          </div>
        )}
      </CardPanel>
    </Card>
  );
}
