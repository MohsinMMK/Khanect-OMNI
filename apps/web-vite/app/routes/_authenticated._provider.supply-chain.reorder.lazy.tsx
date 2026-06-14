import { createLazyFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  SupplyChainWorklist,
  type SupplyChainColumn,
} from "@/components/supply-chain/SupplyChainWorklist";
import { reorderRulesQueryOptions, type ReorderRule } from "@/lib/server-fns/supply-chain";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";

export const Route = createLazyFileRoute("/_authenticated/_provider/supply-chain/reorder")({
  component: ReorderPage,
  pendingComponent: ContentSkeleton,
});

function ReorderPage() {
  const query = useQuery(reorderRulesQueryOptions());

  return (
    <SupplyChainWorklist
      title="Reorder rules"
      description="Review reorder points, min/max stock levels, lead time, and auto-reorder settings."
      rows={query.data?.data ?? []}
      columns={columns}
      isLoading={query.isLoading}
      error={query.error}
      emptyText="No reorder rules found for this tenant."
    />
  );
}

const columns: SupplyChainColumn<ReorderRule>[] = [
  { key: "inventory_item_id", label: "Inventory item", render: (item) => <span className="font-medium">{item.inventory_item_id}</span> },
  { key: "min_stock_level", label: "Min", align: "right", render: (item) => item.min_stock_level },
  { key: "max_stock_level", label: "Max", align: "right", render: (item) => item.max_stock_level },
  { key: "reorder_point", label: "Point", align: "right", render: (item) => item.reorder_point },
  { key: "reorder_quantity", label: "Qty", align: "right", render: (item) => item.reorder_quantity },
  { key: "lead_time_days", label: "Lead time", align: "right", render: (item) => `${item.lead_time_days} days` },
  { key: "auto_reorder", label: "Auto", render: (item) => (item.auto_reorder ? "Enabled" : "Manual") },
];
