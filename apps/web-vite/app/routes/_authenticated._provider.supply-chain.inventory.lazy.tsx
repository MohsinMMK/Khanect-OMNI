import { createLazyFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  SupplyChainWorklist,
  StatusPill,
  type SupplyChainColumn,
} from "@/components/supply-chain/SupplyChainWorklist";
import {
  supplyInventoryQueryOptions,
  type SupplyInventoryItem,
} from "@/lib/server-fns/supply-chain";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";

export const Route = createLazyFileRoute("/_authenticated/_provider/supply-chain/inventory")({
  component: InventoryPage,
  pendingComponent: ContentSkeleton,
});

function InventoryPage() {
  const query = useQuery(supplyInventoryQueryOptions());

  return (
    <SupplyChainWorklist
      title="Inventory master"
      description="Review stock on hand, reorder levels, reorder quantity, and storage location."
      rows={query.data?.data ?? []}
      columns={columns}
      isLoading={query.isLoading}
      error={query.error}
      emptyText="No supply-chain inventory items found for this tenant."
    />
  );
}

const columns: SupplyChainColumn<SupplyInventoryItem>[] = [
  { key: "item_code", label: "Code", render: (item) => <span className="font-medium">{item.item_code}</span> },
  { key: "item_name", label: "Item", render: (item) => item.item_name },
  { key: "category", label: "Category", render: (item) => item.category },
  { key: "current_stock", label: "Stock", align: "right", render: (item) => item.current_stock },
  { key: "reorder_level", label: "Reorder level", align: "right", render: (item) => item.reorder_level },
  { key: "unit_of_measure", label: "Unit", render: (item) => item.unit_of_measure },
  { key: "storage_location", label: "Location", render: (item) => item.storage_location ?? "-" },
  { key: "status", label: "Status", render: (item) => <StatusPill value={item.status} /> },
];
