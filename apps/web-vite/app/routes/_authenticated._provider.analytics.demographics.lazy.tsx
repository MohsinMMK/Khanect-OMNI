// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/analytics/demographics")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Patient Demographics"} description={"Age, gender, and geographic distribution."} />
      </PageSurface>
  ),
});
