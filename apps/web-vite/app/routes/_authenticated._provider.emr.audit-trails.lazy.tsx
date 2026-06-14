// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/emr/audit-trails")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Audit Trails"} description={"View EMR audit trails and access logs."} />
      </PageSurface>
  ),
});
