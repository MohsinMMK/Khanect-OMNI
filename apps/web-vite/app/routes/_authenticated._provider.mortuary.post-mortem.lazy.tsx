// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/mortuary/post-mortem")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Post-mortem Scheduling"} description={"Autopsy scheduling and reports."} />
      </PageSurface>
  ),
});
