// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/ambulance/response-analytics")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Response Analytics"} description={"Response time analytics."} />
      </PageSurface>
  ),
});
