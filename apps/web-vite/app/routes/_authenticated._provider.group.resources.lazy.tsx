// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/group/resources")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Shared Resources"} description={"Staff sharing, equipment, blood bank."} />
      </PageSurface>
  ),
});
