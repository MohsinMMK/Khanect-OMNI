// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/insurance-tpa/cashless")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Cashless"} description={"Cashless workflow and approvals."} />
      </PageSurface>
  ),
});
