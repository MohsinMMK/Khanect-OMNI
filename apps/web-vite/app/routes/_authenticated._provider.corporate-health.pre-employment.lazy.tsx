// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/corporate-health/pre-employment",
)({
  component: () => (
    <PageSurface>
        <PageHeader title={"Pre-Employment Screening"} description={"Candidate medical fitness screening."} />
      </PageSurface>
  ),
});
