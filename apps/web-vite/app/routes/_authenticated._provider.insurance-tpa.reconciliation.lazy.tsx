import { createLazyFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  InsuranceTPAWorklist,
  StatusPill,
  formatInsuranceAmount,
  type InsuranceTPAColumn,
} from "@/components/insurance-tpa/InsuranceTPAWorklist";
import {
  insuranceTPAReconciliationQueryOptions,
  type InsuranceTPAReconciliation,
} from "@/lib/server-fns/insurance-tpa";

export const Route = createLazyFileRoute("/_authenticated/_provider/insurance-tpa/reconciliation")({
  component: ReconciliationRoute,
});

function ReconciliationRoute() {
  const query = useQuery(insuranceTPAReconciliationQueryOptions());

  return (
    <InsuranceTPAWorklist
      title="Reconciliation"
      description="Review claim counts, billed-to-paid variance, and matched versus mismatched records."
      rows={query.data?.data ?? []}
      columns={reconciliationColumns}
      isLoading={query.isLoading}
      error={query.error}
      emptyText="No TPA reconciliation batches found for this tenant."
    />
  );
}

const reconciliationColumns: InsuranceTPAColumn<InsuranceTPAReconciliation>[] = [
  {
    key: "period",
    label: "Period",
    render: (item) => <span className="font-medium">{item.reconciliation_period ?? item.id}</span>,
  },
  { key: "total_claims", label: "Claims", align: "right", render: (item) => item.total_claims },
  {
    key: "total_billed",
    label: "Billed",
    align: "right",
    render: (item) => formatInsuranceAmount(item.total_billed),
  },
  {
    key: "total_paid",
    label: "Paid",
    align: "right",
    render: (item) => formatInsuranceAmount(item.total_paid),
  },
  {
    key: "difference_amount",
    label: "Variance",
    align: "right",
    render: (item) => formatInsuranceAmount(item.difference_amount),
  },
  { key: "matched_count", label: "Matched", align: "right", render: (item) => item.matched_count },
  { key: "mismatch_count", label: "Mismatched", align: "right", render: (item) => item.mismatch_count },
  { key: "status", label: "Status", render: (item) => <StatusPill value={item.status} /> },
];
