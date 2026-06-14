// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/patient-financing/repayments")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Repayments"} description={"EMI repayment tracking."} />
      </PageSurface>
  ),
});
