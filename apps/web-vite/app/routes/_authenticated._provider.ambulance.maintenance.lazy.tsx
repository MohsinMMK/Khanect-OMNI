// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/ambulance/maintenance")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Maintenance"} description={"Vehicle maintenance logs."} />
      </PageSurface>
  ),
});
