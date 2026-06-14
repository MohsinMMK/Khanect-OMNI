// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/insurance-tpa/reports")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Reports"} description={"TPA analytics and reports."} />
      </PageSurface>
  ),
});
