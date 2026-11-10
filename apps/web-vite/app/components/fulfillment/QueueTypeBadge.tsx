import { Badge } from "@khanect/ui";
import type { FulfillmentQueueItem } from "@khanect/data-layer";

/** Queue item source as a stock coss Badge: prescriptions in primary, requisitions secondary. */
export function QueueTypeBadge({ type }: { type: FulfillmentQueueItem["source_type"] }) {
  if (type === "prescription") {
    return <Badge>Prescription</Badge>;
  }
  return <Badge variant="secondary">Requisition</Badge>;
}
