// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/clinical/decision-support")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Clinical Decision Support"} description={"Drug alerts, protocols, and contraindications."} />
      </PageSurface>
  ),
});
