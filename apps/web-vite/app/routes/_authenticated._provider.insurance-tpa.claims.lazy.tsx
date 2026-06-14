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
  insuranceTPAClaimsQueryOptions,
  type InsuranceTPAClaim,
} from "@/lib/server-fns/insurance-tpa";

export const Route = createLazyFileRoute("/_authenticated/_provider/insurance-tpa/claims")({
  component: ClaimsRoute,
});

function ClaimsRoute() {
  const query = useQuery(insuranceTPAClaimsQueryOptions());

  return (
    <InsuranceTPAWorklist
      title="TPA claims"
      description="Track claim value, approval value, paid amount, and current claim state."
      rows={query.data?.data ?? []}
      columns={claimColumns}
      isLoading={query.isLoading}
      error={query.error}
      emptyText="No TPA claims found for this tenant."
    />
  );
}

const claimColumns: InsuranceTPAColumn<InsuranceTPAClaim>[] = [
  {
    key: "claim_number",
    label: "Claim",
    render: (item) => <span className="font-medium">{item.claim_number}</span>,
  },
  { key: "policy_number", label: "Policy", render: (item) => item.policy_number ?? "-" },
  { key: "claim_type", label: "Type", render: (item) => item.claim_type },
  {
    key: "claim_amount",
    label: "Claimed",
    align: "right",
    render: (item) => formatInsuranceAmount(item.claim_amount),
  },
  {
    key: "approved_amount",
    label: "Approved",
    align: "right",
    render: (item) => formatInsuranceAmount(item.approved_amount),
  },
  {
    key: "paid_amount",
    label: "Paid",
    align: "right",
    render: (item) => formatInsuranceAmount(item.paid_amount),
  },
  { key: "submitted_date", label: "Submitted", render: (item) => formatInsuranceDate(item.submitted_date) },
  { key: "claim_status", label: "Status", render: (item) => <StatusPill value={item.claim_status} /> },
];
