/**
 * Revenue Leakage Panel — detected revenue anomalies.
 */

import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardPanel,
  CardTitle,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  Frame,
  FramePanel,
} from "@khanect/ui";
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

/** Severity as a stock coss Badge; only critical is red. */
function SeverityBadge({ severity }: { severity: string }) {
  switch (severity) {
    case "critical":
      return <Badge variant="destructive">Critical</Badge>;
    case "warning":
      return <Badge variant="secondary">Warning</Badge>;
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
        <CardTitle>Revenue Leakage</CardTitle>
        <CardDescription>Detected patterns in last 7 days</CardDescription>
        <CardAction>
          <Badge variant="secondary">{data.total_patterns} patterns</Badge>
        </CardAction>
      </CardHeader>
      <CardPanel className="flex flex-col gap-3">
        {data.total_at_risk > 0 && (
          // role="status": a summary shown on load, not a live interruption.
          <Alert variant="error" role="status">
            <AlertTitle className="text-xs font-normal text-muted-foreground">Total at Risk</AlertTitle>
            <AlertDescription className="text-xl font-semibold text-destructive">
              {formatCurrency(data.total_at_risk)}
            </AlertDescription>
          </Alert>
        )}

        {data.patterns.length === 0 ? (
          <Empty className="py-6 md:py-6">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <InfoIcon />
              </EmptyMedia>
              <EmptyDescription>No revenue leakage detected</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="flex flex-col gap-2">
            <Frame>
              {data.patterns.slice(0, 5).map((pattern) => (
                <FramePanel key={pattern.id} className="flex items-start gap-2 p-3">
                  <div className="mt-0.5">
                    <SeverityIcon severity={pattern.severity} />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium text-muted-foreground">{pattern.title}</p>
                      <SeverityBadge severity={pattern.severity} />
                    </div>
                    <p className="text-xs text-muted-foreground">{pattern.description}</p>
                    {pattern.patient_name && (
                      <p className="text-xs text-muted-foreground">Patient: {pattern.patient_name}</p>
                    )}
                    <div className="flex items-center gap-1 pt-0.5 text-xs font-medium">
                      <IndianRupeeIcon className="size-3" />
                      {formatCurrency(pattern.amount_at_risk)} at risk
                    </div>
                  </div>
                </FramePanel>
              ))}
            </Frame>
            {data.patterns.length > 5 && (
              <Button variant="ghost" size="sm">
                View all {data.patterns.length} patterns
                <ArrowRightIcon data-icon="inline-end" />
              </Button>
            )}
          </div>
        )}
      </CardPanel>
    </Card>
  );
}
