// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/corporate-health/employee-records",
)({
  component: () => (
    <PageSurface>
        <PageHeader title={"Employee Health Records"} description={"Employee medical histories and profiles."} />
      </PageSurface>
  ),
});
