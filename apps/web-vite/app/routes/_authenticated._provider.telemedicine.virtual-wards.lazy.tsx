// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/telemedicine/virtual-wards")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Virtual Wards"} description={"Virtual ward management and patient tracking."} />
      </PageSurface>
  ),
});
