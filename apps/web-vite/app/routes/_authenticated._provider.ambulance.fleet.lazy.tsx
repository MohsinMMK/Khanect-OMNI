// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/ambulance/fleet")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Ambulance Fleet"} description={"Ambulance fleet management."} />
      </PageSurface>
  ),
});
