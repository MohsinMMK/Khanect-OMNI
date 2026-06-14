// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/ambulance/incidents")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Incidents"} description={"Incident reporting and tracking."} />
      </PageSurface>
  ),
});
