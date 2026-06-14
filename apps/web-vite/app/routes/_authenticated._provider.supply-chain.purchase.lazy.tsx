import { createLazyFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  SupplyChainWorklist,
  StatusPill,
  formatSupplyAmount,
  formatSupplyDate,
  type SupplyChainColumn,
} from "@/components/supply-chain/SupplyChainWorklist";
import {
  purchaseRequisitionsQueryOptions,
  type PurchaseRequisition,
} from "@/lib/server-fns/supply-chain";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";

export const Route = createLazyFileRoute("/_authenticated/_provider/supply-chain/purchase")({
  component: PurchasePage,
  pendingComponent: ContentSkeleton,
});

function PurchasePage() {
  const query = useQuery(purchaseRequisitionsQueryOptions());

  return (
    <SupplyChainWorklist
      title="Purchase requisitions"
      description="Review department purchase requisitions, priority, required date, and approval state."
      rows={query.data?.data ?? []}
      columns={columns}
      isLoading={query.isLoading}
      error={query.error}
      emptyText="No purchase requisitions found for this tenant."
    />
  );
}

const columns: SupplyChainColumn<PurchaseRequisition>[] = [
  { key: "pr_number", label: "PR", render: (item) => <span className="font-medium">{item.pr_number}</span> },
  { key: "department", label: "Department", render: (item) => item.department ?? "-" },
  { key: "priority", label: "Priority", render: (item) => item.priority },
  { key: "total_amount", label: "Amount", align: "right", render: (item) => formatSupplyAmount(item.total_amount) },
  { key: "required_date", label: "Required", render: (item) => formatSupplyDate(item.required_date) },
  { key: "status", label: "Status", render: (item) => <StatusPill value={item.status} /> },
];
