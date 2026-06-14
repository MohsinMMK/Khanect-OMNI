// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/mental-health/medication-management",
)({
  component: () => (
    <PageSurface>
        <PageHeader title={"Medication management"} description={"Mental health domain."} />
      </PageSurface>
  ),
});
