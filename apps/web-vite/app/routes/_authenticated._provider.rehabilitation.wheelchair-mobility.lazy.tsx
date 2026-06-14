// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/rehabilitation/wheelchair-mobility",
)({
  component: () => (
    <PageSurface>
        <PageHeader title={"Wheelchair mobility"} description={"Rehabilitation domain."} />
      </PageSurface>
  ),
});
