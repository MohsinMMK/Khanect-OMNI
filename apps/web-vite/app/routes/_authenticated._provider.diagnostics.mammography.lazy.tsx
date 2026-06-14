// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/diagnostics/mammography")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Mammography"} description={"Diagnostics domain."} />
      </PageSurface>
  ),
});
