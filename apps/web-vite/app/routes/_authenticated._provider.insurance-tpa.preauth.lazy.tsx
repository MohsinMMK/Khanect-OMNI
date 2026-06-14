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
  insuranceTPAPreauthQueryOptions,
  type InsuranceTPAPreauth,
} from "@/lib/server-fns/insurance-tpa";

export const Route = createLazyFileRoute("/_authenticated/_provider/insurance-tpa/preauth")({
  component: PreauthRoute,
});

function PreauthRoute() {
  const query = useQuery(insuranceTPAPreauthQueryOptions());

  return (
    <InsuranceTPAWorklist
      title="Pre-auth requests"
      description="Review requested, approved, and rejected pre-authorizations from the TPA worklist."
      rows={query.data?.data ?? []}
      columns={preauthColumns}
      isLoading={query.isLoading}
      error={query.error}
      emptyText="No pre-auth requests found for this tenant."
    />
  );
}

const preauthColumns: InsuranceTPAColumn<InsuranceTPAPreauth>[] = [
  {
    key: "preauth_number",
    label: "Pre-auth",
    render: (item) => <span className="font-medium">{item.preauth_number}</span>,
  },
  { key: "policy_number", label: "Policy", render: (item) => item.policy_number ?? "-" },
  { key: "treatment_type", label: "Treatment", render: (item) => item.treatment_type ?? "-" },
  {
    key: "requested_amount",
    label: "Requested",
    align: "right",
    render: (item) => formatInsuranceAmount(item.requested_amount),
  },
  {
    key: "approved_amount",
    label: "Approved",
    align: "right",
    render: (item) => formatInsuranceAmount(item.approved_amount),
  },
  { key: "requested_date", label: "Requested date", render: (item) => formatInsuranceDate(item.requested_date) },
  { key: "preauth_status", label: "Status", render: (item) => <StatusPill value={item.preauth_status} /> },
];
