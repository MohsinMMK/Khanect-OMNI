// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/diagnostics/ultrasound-workflow",
)({
  component: () => (
    <PageSurface>
        <PageHeader title={"Ultrasound workflow"} description={"Diagnostics domain."} />
      </PageSurface>
  ),
});
