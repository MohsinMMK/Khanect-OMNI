"use client";

import { useState } from "react";
import {
  Badge,
  Button,
  Card,
  CardFrame,
  CardFrameAction,
  CardFrameDescription,
  CardFrameHeader,
  CardFrameTitle,
  CardPanel,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@khanect/ui";
import { usePatientLabResultsQuery, type DataLayerRuntime } from "@khanect/data-layer";
import { ChevronDownIcon, FlaskConicalIcon } from "lucide-react";
import type { LabResult, LabResultsByOrder } from "@khanect/data-layer";

interface LabResultsTabProps {
  patientId: string;
  runtime: DataLayerRuntime;
  onCreateOrder?: () => void;
}

/** Only critical results are red; low/high stay neutral, as before. */
function FlagBadge({ flag }: { flag?: LabResult["flag"] }) {
  switch (flag) {
    case "low":
      return <Badge variant="secondary">Low</Badge>;
    case "high":
      return <Badge variant="secondary">High</Badge>;
    case "critical":
      return <Badge variant="destructive">Critical</Badge>;
    default:
      return <Badge variant="outline">Normal</Badge>;
  }
}

function OrderStatusBadge({ status }: { status: LabResultsByOrder["status"] }) {
  switch (status) {
    case "completed":
      return <Badge>Completed</Badge>;
    case "in_progress":
      return <Badge>In Progress</Badge>;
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
    <CardFrame>
      <CardFrameHeader>
        <CardFrameTitle className="flex flex-wrap items-center gap-2">
          {order.panel_name}
          <OrderStatusBadge status={order.status} />
        </CardFrameTitle>
        <CardFrameDescription>{formatDate(order.created_at)}</CardFrameDescription>
        <CardFrameAction>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`${expanded ? "Collapse" : "Expand"} ${order.panel_name}`}
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            <ChevronDownIcon
              aria-hidden="true"
              className={expanded ? "rotate-180 transition-transform" : "transition-transform"}
            />
          </Button>
        </CardFrameAction>
      </CardFrameHeader>
      {expanded &&
        (hasResults ? (
          <Table variant="card">
            <TableHeader>
              <TableRow>
                <TableHead>Test</TableHead>
                <TableHead className="text-right">Value</TableHead>
                <TableHead>Unit</TableHead>
                <TableHead>Ref Range</TableHead>
                <TableHead>Flag</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {order.results.map((result) => (
                <TableRow key={result.id}>
                  <TableCell className="font-medium">{result.test_name}</TableCell>
                  <TableCell className="text-right tabular-nums">{result.value ?? "—"}</TableCell>
                  <TableCell className="text-muted-foreground">{result.unit ?? "—"}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {result.reference_range ?? "—"}
                  </TableCell>
                  <TableCell>
                    <FlagBadge flag={result.flag} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <Card>
            <CardPanel>
              <p className="text-sm text-muted-foreground">Results pending entry.</p>
            </CardPanel>
          </Card>
        ))}
    </CardFrame>
  );
}

export function LabResultsTab({ patientId, runtime, onCreateOrder }: LabResultsTabProps) {
  const { data } = usePatientLabResultsQuery(runtime, patientId);
  const orders = data.orders;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button size="sm" onClick={onCreateOrder}>
          <FlaskConicalIcon data-icon="inline-start" />
          New Lab Order
        </Button>
      </div>

      {orders.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FlaskConicalIcon />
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
