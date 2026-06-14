// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/ambulance/patient-handoff")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Patient Handoff"} description={"Patient handoff workflows."} />
      </PageSurface>
  ),
});
