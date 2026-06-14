// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/ambulance/schedules")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Schedules"} description={"Shift schedules and rosters."} />
      </PageSurface>
  ),
});
