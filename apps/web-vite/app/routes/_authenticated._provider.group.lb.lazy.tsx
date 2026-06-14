// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/group/lb")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Load Balancing"} description={"Traffic distribution, regional affinity."} />
      </PageSurface>
  ),
});
