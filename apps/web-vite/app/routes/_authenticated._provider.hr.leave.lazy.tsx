// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/hr/leave")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Leave Requests"} description={"Leave applications and approvals."} />
      </PageSurface>
  ),
});
