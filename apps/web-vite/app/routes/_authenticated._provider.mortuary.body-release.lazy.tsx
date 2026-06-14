// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/mortuary/body-release")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Body Release"} description={"Release approvals and handover."} />
      </PageSurface>
  ),
});
