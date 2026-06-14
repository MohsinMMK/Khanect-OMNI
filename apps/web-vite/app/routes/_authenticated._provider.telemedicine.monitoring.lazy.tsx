// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/telemedicine/monitoring")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Remote Monitoring"} description={"Remote patient monitoring and alerts."} />
      </PageSurface>
  ),
});
