// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/feedback/forms")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Feedback Forms"} description={"Manage feedback forms and templates."} />
      </PageSurface>
  ),
});
