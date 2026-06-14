// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/quality/indicators")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Quality Indicators"} description={"Track and monitor quality metrics."} />
      </PageSurface>
  ),
});
