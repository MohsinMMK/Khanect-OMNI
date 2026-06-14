// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/diagnostics/tat-monitoring")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Tat monitoring"} description={"Diagnostics domain."} />
      </PageSurface>
  ),
});
