// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/scale/monitoring")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Monitoring Metrics"} description={"View infrastructure monitoring metrics."} />
      </PageSurface>
  ),
});
