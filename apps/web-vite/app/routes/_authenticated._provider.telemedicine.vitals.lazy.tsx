// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/telemedicine/vitals")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Remote Vitals"} description={"Remote vital signs monitoring."} />
      </PageSurface>
  ),
});
