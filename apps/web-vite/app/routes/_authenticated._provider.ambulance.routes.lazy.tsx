// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/ambulance/routes")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Routes"} description={"Route planning and optimization."} />
      </PageSurface>
  ),
});
