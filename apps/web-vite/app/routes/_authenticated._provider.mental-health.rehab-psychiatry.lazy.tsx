// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/mental-health/rehab-psychiatry",
)({
  component: () => (
    <PageSurface>
        <PageHeader title={"Rehab psychiatry"} description={"Mental health domain."} />
      </PageSurface>
  ),
});
