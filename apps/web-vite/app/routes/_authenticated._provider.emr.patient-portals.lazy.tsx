// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/emr/patient-portals")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Patient Portals"} description={"Manage patient portal access and preferences."} />
      </PageSurface>
  ),
});
