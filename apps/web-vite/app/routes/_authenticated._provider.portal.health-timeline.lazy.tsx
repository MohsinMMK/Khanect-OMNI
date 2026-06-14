// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/portal/health-timeline")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Health Timeline"} description={"Patient health event timeline."} />
      </PageSurface>
  ),
});
