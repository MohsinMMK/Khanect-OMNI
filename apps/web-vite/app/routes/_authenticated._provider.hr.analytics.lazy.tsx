// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/hr/analytics")({
  component: () => (
    <PageSurface>
        <PageHeader title={"HR Analytics"} description={"Workforce metrics and insights."} />
      </PageSurface>
  ),
});
