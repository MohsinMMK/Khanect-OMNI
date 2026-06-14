// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/mental-health/psychological-testing",
)({
  component: () => (
    <PageSurface>
        <PageHeader title={"Psychological testing"} description={"Mental health domain."} />
      </PageSurface>
  ),
});
