// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/telemedicine/recordings")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Consultation Recordings"} description={"Recorded telemedicine consultations."} />
      </PageSurface>
  ),
});
