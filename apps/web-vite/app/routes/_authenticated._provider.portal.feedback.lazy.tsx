// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/portal/feedback")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Feedback & Ratings"} description={"Patient feedback and ratings."} />
      </PageSurface>
  ),
});
