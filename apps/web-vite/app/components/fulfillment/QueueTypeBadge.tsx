import { Badge } from "@khanect/ui";
import type { FulfillmentQueueItem } from "@khanect/data-layer";

export function QueueTypeBadge({ type }: { type: FulfillmentQueueItem["source_type"] }) {
  if (type === "prescription") {
    return <Badge className="bg-primary/10 text-primary">Prescription</Badge>;
  }
  return <Badge variant="secondary">Requisition</Badge>;
}
