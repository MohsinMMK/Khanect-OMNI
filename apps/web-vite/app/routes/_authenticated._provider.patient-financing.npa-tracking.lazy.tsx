// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/patient-financing/npa-tracking",
)({
  component: () => (
    <PageSurface>
        <PageHeader title={"NPA Tracking"} description={"Non-performing asset tracking."} />
      </PageSurface>
  ),
});
