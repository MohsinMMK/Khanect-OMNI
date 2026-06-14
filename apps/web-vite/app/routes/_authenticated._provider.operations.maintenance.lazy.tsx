// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/operations/maintenance")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Equipment Maintenance"} description={"PM schedules and breakdown tracking."} />
      </PageSurface>
  ),
});
