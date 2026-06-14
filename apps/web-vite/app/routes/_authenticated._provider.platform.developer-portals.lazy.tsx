// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/platform/developer-portals")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Developer Portals"} description={"Developer portal management."} />
      </PageSurface>
  ),
});
