// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/mental-health/suicide-risk-assessment",
)({
  component: () => (
    <PageSurface>
        <PageHeader title={"Suicide risk assessment"} description={"Mental health domain."} />
      </PageSurface>
  ),
});
