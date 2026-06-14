// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/research/analytics")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Research Analytics"} description={"Study metrics and research analytics."} />
      </PageSurface>
  ),
});
