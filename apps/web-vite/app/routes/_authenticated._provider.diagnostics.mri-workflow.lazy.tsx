// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/diagnostics/mri-workflow")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Mri workflow"} description={"Diagnostics domain."} />
      </PageSurface>
  ),
});
