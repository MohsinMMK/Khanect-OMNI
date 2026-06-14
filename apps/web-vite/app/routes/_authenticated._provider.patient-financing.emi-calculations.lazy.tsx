// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/patient-financing/emi-calculations",
)({
  component: () => (
    <PageSurface>
        <PageHeader title={"EMI Calculations"} description={"EMI calculator and amortization."} />
      </PageSurface>
  ),
});
