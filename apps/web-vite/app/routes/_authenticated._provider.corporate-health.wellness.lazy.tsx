// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/corporate-health/wellness")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Wellness Programs"} description={"Employee wellness and fitness programs."} />
      </PageSurface>
  ),
});
