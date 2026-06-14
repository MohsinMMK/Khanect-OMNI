// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/corporate-health/camps")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Health Camps"} description={"On-site health camps and screenings."} />
      </PageSurface>
  ),
});
