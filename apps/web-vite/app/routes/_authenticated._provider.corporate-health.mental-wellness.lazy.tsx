// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/corporate-health/mental-wellness",
)({
  component: () => (
    <PageSurface>
        <PageHeader title={"Mental Wellness"} description={"EAP and mental wellness programs."} />
      </PageSurface>
  ),
});
