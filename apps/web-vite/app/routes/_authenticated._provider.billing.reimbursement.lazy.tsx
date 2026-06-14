// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/billing/reimbursement")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Reimbursement Claims"} description={"Patient pay + claim, document upload."} />
      </PageSurface>
  ),
});
