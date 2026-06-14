// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/feedback/escalation-workflows")(
  {
    component: () => (
      <PageSurface>
        <PageHeader title={"Escalation Workflows"} description={"Configure feedback escalation workflows."} />
      </PageSurface>
    ),
  },
);
