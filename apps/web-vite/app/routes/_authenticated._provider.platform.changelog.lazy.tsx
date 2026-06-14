// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/platform/changelog")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Changelog"} description={"Platform changelog and releases."} />
      </PageSurface>
  ),
});
