// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/billing/cost-centers")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Cost Center Accounting"} description={"Department-wise P&L, doctor payouts."} />
      </PageSurface>
  ),
});
