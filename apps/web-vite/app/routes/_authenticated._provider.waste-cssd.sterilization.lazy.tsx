// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/waste-cssd/sterilization")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Sterilization Tracking"} description={"Autoclave cycles and parameter tracking."} />
      </PageSurface>
  ),
});
