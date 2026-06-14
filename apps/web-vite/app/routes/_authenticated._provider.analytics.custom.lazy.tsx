// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/analytics/custom")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Custom Reports"} description={"User-defined report builder."} />
      </PageSurface>
  ),
});
