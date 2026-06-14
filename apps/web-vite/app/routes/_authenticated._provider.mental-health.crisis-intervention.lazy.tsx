// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/mental-health/crisis-intervention",
)({
  component: () => (
    <PageSurface>
        <PageHeader title={"Crisis intervention"} description={"Mental health domain."} />
      </PageSurface>
  ),
});
