// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/telemedicine/caregivers")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Caregiver Connect"} description={"Caregiver communication and coordination."} />
      </PageSurface>
  ),
});
