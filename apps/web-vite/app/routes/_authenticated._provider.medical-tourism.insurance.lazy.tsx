// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/medical-tourism/insurance")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Insurance"} description={"Medical tourism insurance."} />
      </PageSurface>
  ),
});
