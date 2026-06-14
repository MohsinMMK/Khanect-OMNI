// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/feedback/surveys")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Feedback Surveys"} description={"Manage patient feedback surveys."} />
      </PageSurface>
  ),
});
