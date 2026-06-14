// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/feedback/satisfaction-reports")(
  {
    component: () => (
      <PageSurface>
        <PageHeader title={"Satisfaction Reports"} description={"Generate and view satisfaction reports."} />
      </PageSurface>
    ),
  },
);
