// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/feedback/improvement-tracking")(
  {
    component: () => (
      <PageSurface>
        <PageHeader title={"Improvement Tracking"} description={"Track improvement initiatives from feedback."} />
      </PageSurface>
    ),
  },
);
