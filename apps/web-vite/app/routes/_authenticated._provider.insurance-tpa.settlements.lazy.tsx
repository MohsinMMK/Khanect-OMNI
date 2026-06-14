import { createLazyFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  InsuranceTPAWorklist,
  StatusPill,
  formatInsuranceAmount,
  formatInsuranceDate,
  type InsuranceTPAColumn,
} from "@/components/insurance-tpa/InsuranceTPAWorklist";
import {
  insuranceTPASettlementsQueryOptions,
  type InsuranceTPASettlement,
} from "@/lib/server-fns/insurance-tpa";

export const Route = createLazyFileRoute("/_authenticated/_provider/insurance-tpa/settlements")({
  component: SettlementsRoute,
});

function SettlementsRoute() {
  const query = useQuery(insuranceTPASettlementsQueryOptions());

  return (
    <InsuranceTPAWorklist
      title="Settlements"
      description="Compare billed, approved, payable, paid, and reconciliation status by settlement."
      rows={query.data?.data ?? []}
      columns={settlementColumns}
      isLoading={query.isLoading}
      error={query.error}
      emptyText="No TPA settlements found for this tenant."
    />
  );
}

const settlementColumns: InsuranceTPAColumn<InsuranceTPASettlement>[] = [
  {
    key: "settlement_number",
    label: "Settlement",
    render: (item) => <span className="font-medium">{item.settlement_number ?? item.id}</span>,
  },
  {
    key: "billed_amount",
    label: "Billed",
    align: "right",
    render: (item) => formatInsuranceAmount(item.billed_amount),
  },
  {
    key: "approved_amount",
    label: "Approved",
    align: "right",
    render: (item) => formatInsuranceAmount(item.approved_amount),
  },
  {
    key: "net_payable",
    label: "Net payable",
    align: "right",
    render: (item) => formatInsuranceAmount(item.net_payable),
  },
  {
    key: "paid_amount",
    label: "Paid",
    align: "right",
    render: (item) => formatInsuranceAmount(item.paid_amount),
  },
  { key: "payment_date", label: "Payment date", render: (item) => formatInsuranceDate(item.payment_date) },
  {
    key: "reconciliation_status",
    label: "Reconciliation",
    render: (item) => <StatusPill value={item.reconciliation_status} />,
  },
];
