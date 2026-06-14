// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/analytics/doctors")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Doctor Performance"} description={"Physician productivity and ratings."} />
      </PageSurface>
  ),
});
