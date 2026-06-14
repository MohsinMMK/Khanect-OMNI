// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/hr/employees")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Employees"} description={"Staff directory and employee master."} />
      </PageSurface>
  ),
});
