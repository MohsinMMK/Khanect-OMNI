// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/diagnostics/ct-workflow")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Ct workflow"} description={"Diagnostics domain."} />
      </PageSurface>
  ),
});
