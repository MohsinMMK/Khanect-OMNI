// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/patient-financing/settlement-offers",
)({
  component: () => (
    <PageSurface>
        <PageHeader title={"Settlement Offers"} description={"Loan settlement and recovery."} />
      </PageSurface>
  ),
});
