// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/feedback/response-management")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Response Management"} description={"Manage responses to patient feedback."} />
      </PageSurface>
  ),
});
