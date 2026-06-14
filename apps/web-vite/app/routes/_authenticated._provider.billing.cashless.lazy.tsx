// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/billing/cashless")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Cashless Claims"} description={"Real-time eligibility, claim submission."} />
      </PageSurface>
  ),
});
