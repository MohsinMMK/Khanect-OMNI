// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/waste-cssd/autoclave")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Autoclave Monitoring"} description={"Autoclave performance and maintenance."} />
      </PageSurface>
  ),
});
