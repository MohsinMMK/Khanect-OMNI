// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/waste-cssd/reports")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Waste Reports"} description={"Compliance and analytics reports."} />
      </PageSurface>
  ),
});
