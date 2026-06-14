// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/ambulance/staff")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Staff"} description={"Ambulance crew management."} />
      </PageSurface>
  ),
});
