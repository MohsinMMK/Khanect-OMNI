"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Button } from "@khanect/ui";

import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription } from "@khanect/ui";
import { usePatientLabResultsQuery, type DataLayerRuntime } from "@khanect/data-layer";
import { ChevronDownIcon, FlaskConicalIcon } from "lucide-react";
import type { LabResult, LabResultsByOrder } from "@khanect/data-layer";

interface LabResultsTabProps {
  patientId: string;
  runtime: DataLayerRuntime;
  onCreateOrder?: () => void;
}

function FlagBadge({ flag }: { flag?: LabResult["flag"] }) {
  switch (flag) {
    case "low":
      return <Badge className="bg-muted text-muted-foreground text-xs">Low</Badge>;
    case "high":
      return <Badge className="bg-muted text-muted-foreground text-xs">High</Badge>;
    case "critical":
      return <Badge className="bg-destructive/10 text-destructive text-xs">Critical</Badge>;
    default:
      return (
        <Badge variant="outline" className="text-xs">
          Normal
        </Badge>
      );
  }
}

function OrderStatusBadge({ status }: { status: LabResultsByOrder["status"] }) {
  switch (status) {
    case "completed":
      return <Badge className="bg-primary/10 text-primary">Completed</Badge>;
    case "in_progress":
      return <Badge className="bg-primary/10 text-primary">In Progress</Badge>;
    case "cancelled":
      return <Badge variant="destructive">Cancelled</Badge>;
    default:
      return <Badge variant="outline">Pending</Badge>;
  }
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function OrderCard({ order }: { order: LabResultsByOrder }) {
  const [expanded, setExpanded] = useState(true);
  const hasResults = order.results.some((r) => r.value !== undefined && r.value !== null);

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CardTitle className="text-sm font-semibold">{order.panel_name}</CardTitle>
            <OrderStatusBadge status={order.status} />
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => setExpanded(!expanded)}
          >
            <ChevronDownIcon
              className={`size-4 transition-transform ${expanded ? "rotate-180" : ""}`}
              data-icon="inline-end"
            />
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">{formatDate(order.created_at)}</p>
      </CardHeader>
      {expanded && (
        <CardContent className="pt-0">
          {hasResults ? (
            <div className="rounded-2xl border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">
                      Test
                    </th>
                    <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">
                      Value
                    </th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">
                      Unit
                    </th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">
                      Ref Range
                    </th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">
                      Flag
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {order.results.map((result) => (
                    <tr key={result.id} className="border-b last:border-0">
                      <td className="px-3 py-2 font-medium">{result.test_name}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{result.value ?? "—"}</td>
                      <td className="px-3 py-2 text-muted-foreground">{result.unit ?? "—"}</td>
                      <td className="px-3 py-2 text-muted-foreground text-xs">
                        {result.reference_range ?? "—"}
                      </td>
                      <td className="px-3 py-2">
                        <FlagBadge flag={result.flag} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Results pending entry.</p>
          )}
        </CardContent>
      )}
    </Card>
  );
}

export function LabResultsTab({ patientId, runtime, onCreateOrder }: LabResultsTabProps) {
  const { data } = usePatientLabResultsQuery(runtime, patientId);
  const orders = data.orders;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button size="sm" onClick={onCreateOrder}>
          <FlaskConicalIcon className="mr-1.5" data-icon="inline-start" />
          New Lab Order
        </Button>
      </div>

      {orders.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia>
              <FlaskConicalIcon className="size-8 text-muted-foreground" />
            </EmptyMedia>
            <EmptyTitle>No lab results</EmptyTitle>
            <EmptyDescription>This patient has no lab orders or results yet.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="flex flex-col gap-3">
          {orders.map((order: LabResultsByOrder) => (
            <OrderCard key={order.fulfillment_item_id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}
