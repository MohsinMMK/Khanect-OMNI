// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/corporate-health/safety-audits",
)({
  component: () => (
    <PageSurface>
        <PageHeader title={"Safety Audits"} description={"Workplace safety audits and compliance."} />
      </PageSurface>
  ),
});
