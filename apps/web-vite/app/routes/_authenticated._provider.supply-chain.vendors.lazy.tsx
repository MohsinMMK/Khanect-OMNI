import { createLazyFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  SupplyChainWorklist,
  StatusPill,
  type SupplyChainColumn,
} from "@/components/supply-chain/SupplyChainWorklist";
import { vendorContractsQueryOptions, type VendorContract } from "@/lib/server-fns/supply-chain";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";

export const Route = createLazyFileRoute("/_authenticated/_provider/supply-chain/vendors")({
  component: VendorsPage,
  pendingComponent: ContentSkeleton,
});

function VendorsPage() {
  const query = useQuery(vendorContractsQueryOptions());

  return (
    <SupplyChainWorklist
      title="Vendors"
      description="Review active vendor contracts, contacts, payment terms, and delivery terms."
      rows={query.data?.data ?? []}
      columns={columns}
      isLoading={query.isLoading}
      error={query.error}
      emptyText="No vendor contracts found for this tenant."
    />
  );
}

const columns: SupplyChainColumn<VendorContract>[] = [
  { key: "vendor_code", label: "Code", render: (item) => <span className="font-medium">{item.vendor_code}</span> },
  { key: "vendor_name", label: "Vendor", render: (item) => item.vendor_name },
  { key: "contact_person", label: "Contact", render: (item) => item.contact_person ?? "-" },
  { key: "email", label: "Email", render: (item) => item.email ?? "-" },
  { key: "phone", label: "Phone", render: (item) => item.phone ?? "-" },
  { key: "payment_terms", label: "Payment", render: (item) => item.payment_terms ?? "-" },
  { key: "status", label: "Status", render: (item) => <StatusPill value={item.status} /> },
];
