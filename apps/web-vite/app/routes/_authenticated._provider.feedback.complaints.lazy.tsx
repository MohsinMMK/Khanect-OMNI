// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/feedback/complaints")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Complaints"} description={"Manage patient complaints and resolutions."} />
      </PageSurface>
  ),
});
