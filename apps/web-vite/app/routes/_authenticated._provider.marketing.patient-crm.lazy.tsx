// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/marketing/patient-crm")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Patient CRM"} description={"Manage patient relationships and lifecycle."} />
      </PageSurface>
  ),
});
