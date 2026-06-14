// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/emergency/patient-tracking")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Patient Tracking"} description={"Track emergency patients through the system."} />
      </PageSurface>
  ),
});
