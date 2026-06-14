// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/analytics/executive")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Executive Dashboard"} description={"High-level hospital KPIs and metrics."} />
      </PageSurface>
  ),
});
