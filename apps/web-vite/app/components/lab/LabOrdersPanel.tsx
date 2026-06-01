/**
 * Lab Orders Panel — displayed on fulfillment board for lab-specific queue.
 */

import { useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Button } from "@khanect/ui";

import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription } from "@khanect/ui";
import { Drop, Flask, ArrowRight, Plus } from "@/components/icons/hugeicons";
import { fulfillmentQueueQueryOptions } from "@/lib/server-fns/fulfillment";
import { OrderLabModal } from "./OrderLabModal";
import { LabResultsModal } from "./LabResultsModal";
import type { FulfillmentQueueItem, DataLayerRuntime } from "@khanect/data-layer";

function timeAgo(isoStr: string): string {
  const diff = Date.now() - new Date(isoStr).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function queuePriorityAccent(priority: FulfillmentQueueItem["priority"]): string {
  switch (priority) {
    case "stat":
      return "border-l-4 border-l-destructive";
    case "urgent":
      return "border-l-4 border-l-warning";
    default:
      return "border-l-4 border-l-border";
  }
}

function PriorityBadge({ priority }: { priority: FulfillmentQueueItem["priority"] }) {
  switch (priority) {
    case "stat":
      return (
        <Badge className="bg-destructive/10 text-destructive border border-destructive/20">
          STAT
        </Badge>
      );
    case "urgent":
      return <Badge className="bg-warning/10 text-warning border border-warning/20">Urgent</Badge>;
    default:
      return <Badge variant="secondary">Routine</Badge>;
  }
}

interface LabOrdersPanelProps {
  patientId?: string;
  patientName?: string;
  runtime: DataLayerRuntime;
}

export function LabOrdersPanel({ patientId, patientName, runtime }: LabOrdersPanelProps) {
  const { data: queueData } = useSuspenseQuery(fulfillmentQueueQueryOptions());
  const labItems =
    queueData?.items.filter((item) => item.type === "lab" || item.type === "diagnostic") || [];

  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [resultsModalOpen, setResultsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<FulfillmentQueueItem | null>(null);

  function openResults(item: FulfillmentQueueItem) {
    setSelectedItem(item);
    setResultsModalOpen(true);
  }

  return (
    <>
      <Card className="overflow-hidden">
        <CardHeader className="border-b border-border pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex size-7 items-center justify-center rounded-lg bg-warning/10 text-warning">
                <Flask className="size-4" />
              </div>
              <CardTitle className="text-sm font-semibold">Lab Orders</CardTitle>
            </div>
            <Badge variant="secondary">{labItems.length}</Badge>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-0 p-4">
          {labItems.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyMedia>
                  <Drop className="size-6 text-muted-foreground" />
                </EmptyMedia>
                <EmptyTitle>No lab orders</EmptyTitle>
                <EmptyDescription>
                  {patientName ? `No lab orders for ${patientName}` : "No lab orders in the queue"}
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <div className="flex flex-col gap-0.5">
              {labItems.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => openResults(item)}
                  onKeyDown={(e) => e.key === "Enter" && openResults(item)}
                  className={`flex cursor-pointer items-start gap-3 rounded-lg p-3 transition-colors hover:bg-muted/40 ${queuePriorityAccent(item.priority)}`}
                >
                  <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-warning/10 text-warning">
                    <Flask className="size-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{item.patient_name}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {(item as any).panel_name || item.description || "Lab order"}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <PriorityBadge priority={item.priority} />
                      <Badge variant="outline">
                        {item.type === "diagnostic" ? "Diagnostic" : "Lab"}
                      </Badge>
                      <span className="text-[11px] text-muted-foreground">
                        <time dateTime={item.created_at}>{timeAgo(item.created_at)}</time>
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
        <div className="border-t border-border px-4 py-3">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              size="sm"
              className="text-xs"
              onClick={() => setOrderModalOpen(true)}
            >
              <Plus className="mr-1" data-icon="inline-end" />
              New Order
            </Button>
            <a
              href="/queue"
              className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
            >
              View queue
              <ArrowRight className="size-3.5" />
            </a>
          </div>
        </div>
      </Card>

      {patientId && patientName && (
        <OrderLabModal
          open={orderModalOpen}
          onClose={() => setOrderModalOpen(false)}
          patientId={patientId}
          patientName={patientName}
          runtime={runtime}
        />
      )}

      {selectedItem && (
        <LabResultsModal
          open={resultsModalOpen}
          onClose={() => setResultsModalOpen(false)}
          fulfillmentItemId={selectedItem.id}
          patientId={(selectedItem as any).patient_id || patientId || ""}
          panelName={(selectedItem as any).panel_name || selectedItem.description || "Lab Order"}
          status={selectedItem.status}
          runtime={runtime}
        />
      )}
    </>
  );
}
