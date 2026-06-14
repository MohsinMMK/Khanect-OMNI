// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/hr/payroll")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Payroll"} description={"Payroll runs and salary processing."} />
      </PageSurface>
  ),
});
