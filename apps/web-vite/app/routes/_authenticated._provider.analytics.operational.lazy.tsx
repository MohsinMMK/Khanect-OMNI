// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/analytics/operational")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Operational Efficiency"} description={"Resource utilization and efficiency metrics."} />
      </PageSurface>
  ),
});
