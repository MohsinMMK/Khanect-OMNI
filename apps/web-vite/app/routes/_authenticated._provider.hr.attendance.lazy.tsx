// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/hr/attendance")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Attendance"} description={"Attendance tracking and leave management."} />
      </PageSurface>
  ),
});
