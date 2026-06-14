// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/diagnostics/radiologist-worklist",
)({
  component: () => (
    <PageSurface>
        <PageHeader title={"Radiologist worklist"} description={"Diagnostics domain."} />
      </PageSurface>
  ),
});
