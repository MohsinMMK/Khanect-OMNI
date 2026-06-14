// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/mortuary/audit")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Mortuary Audit"} description={"Compliance audits and inspections."} />
      </PageSurface>
  ),
});
