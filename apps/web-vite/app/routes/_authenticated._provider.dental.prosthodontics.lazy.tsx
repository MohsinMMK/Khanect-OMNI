// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/dental/prosthodontics")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Prosthodontics"} description={"Manage crowns, bridges, and dentures."} />
      </PageSurface>
  ),
});
