// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/home-care/incidents")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Home Incidents"} description={"Report and manage incidents during home care."} />
      </PageSurface>
  ),
});
