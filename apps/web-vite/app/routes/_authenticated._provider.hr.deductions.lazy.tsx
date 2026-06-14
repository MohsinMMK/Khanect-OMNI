// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/hr/deductions")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Payroll Deductions"} description={"Salary deductions and contributions."} />
      </PageSurface>
  ),
});
