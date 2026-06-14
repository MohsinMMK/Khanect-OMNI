// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/quality/rca-capa")({
  component: () => (
    <PageSurface>
        <PageHeader title={"RCA & CAPA"} description={"Root cause analysis and corrective actions."} />
      </PageSurface>
  ),
});
