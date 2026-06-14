// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/facilities/staff-schedules")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Staff Schedules"} description={"Description."} />
      </PageSurface>
  ),
});
