// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/medical-tourism/reports")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Reports"} description={"Medical tourism reports."} />
      </PageSurface>
  ),
});
