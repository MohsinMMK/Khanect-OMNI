// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/corporate-health/checkups")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Health Checkups"} description={"Annual health checkups and screenings."} />
      </PageSurface>
  ),
});
