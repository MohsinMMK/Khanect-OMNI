// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/compliance/dpdp")({
  component: () => (
    <PageSurface>
        <PageHeader title={"DPDP Compliance"} description={"Manage DPDP compliance and consent."} />
      </PageSurface>
  ),
});
