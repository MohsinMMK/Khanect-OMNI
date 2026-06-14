// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/launch/support")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Support Escalation"} description={"L1/L2/L3 routing, war room."} />
      </PageSurface>
  ),
});
